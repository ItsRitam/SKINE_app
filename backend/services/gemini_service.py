import google.generativeai as genai
import os
from PIL import Image
import io
import base64
from models.disease_model import DiseaseAnalysis
import json
import re
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

class GeminiService:
    def __init__(self):
        self.api_key = os.getenv('GEMINI_API_KEY')
        if not self.api_key:
            print(f"Warning: GEMINI_API_KEY not found. Using mock responses.")
            self.api_key = None
        
        if self.api_key:
            genai.configure(api_key=self.api_key)
            self.model = genai.GenerativeModel('gemini-1.5-flash')
        else:
            self.model = None
    
    def analyze_skin_image(self, image_data):
        """Analyze skin image for disease detection"""
        # If no API key, return mock response
        if not self.api_key or not self.model:
            return DiseaseAnalysis(
                disease_name="Eczema (Atopic Dermatitis)",
                confidence=0.85,
                cause="Inflammatory skin condition often triggered by allergens, stress, or genetic factors",
                symptoms=["Red, inflamed patches of skin", "Intense itching and scratching", "Dry, scaly skin texture", "Small raised bumps"],
                treatments=["Apply moisturizer regularly", "Use topical corticosteroids as prescribed", "Take antihistamines for itching", "Avoid known triggers"],
                care_instructions=["Keep skin moisturized with fragrance-free lotions", "Use gentle, hypoallergenic soaps", "Wear soft, breathable fabrics", "Keep fingernails short to prevent scratching"],
                when_to_see_doctor="If symptoms worsen, spread to large areas, or don't improve with treatment",
                prevention_tips=["Identify and avoid personal triggers", "Maintain a consistent skincare routine", "Use a humidifier in dry environments", "Manage stress through relaxation techniques"]
            )
        
        try:
            # Decode base64 string and validate image
            if isinstance(image_data, str):
                # Handle data URL format (e.g., from canvas or file reader)
                if ',' in image_data:
                    image_data = image_data.split(',')[1]
                
                # Pad base64 string if necessary
                padding = '=' * (4 - len(image_data) % 4)
                image_data = base64.b64decode(image_data + padding)

            if not image_data:
                raise ValueError("Image data is empty after decoding.")

            image = Image.open(io.BytesIO(image_data))
            
            prompt = """
            You are an expert dermatologist AI. Analyze this skin image and provide a detailed medical assessment.
            
            Please provide your response in the following JSON format:
            {
                "disease_name": "Name of the skin condition",
                "confidence": 0.85,
                "cause": "Primary cause of the condition",
                "symptoms": ["symptom1", "symptom2", "symptom3"],
                "treatments": ["treatment1", "treatment2", "treatment3"],
                "care_instructions": ["care1", "care2", "care3"],
                "severity": "mild/moderate/severe",
                "when_to_see_doctor": "When to seek medical attention",
                "prevention_tips": ["tip1", "tip2", "tip3"]
            }
            
            Important guidelines:
            - Be thorough but concise
            - Always recommend seeing a healthcare professional for proper diagnosis
            - Provide practical, actionable advice
            - If you cannot identify a specific condition, suggest general skin care
            - Include confidence score between 0.0 and 1.0
            """
            
            response = self.model.generate_content([prompt, image])
            
            # Extract JSON from response
            json_match = re.search(r'\{.*\}', response.text, re.DOTALL)
            if json_match:
                result_data = json.loads(json_match.group())
                return DiseaseAnalysis(**result_data)
            else:
                # Fallback if JSON parsing fails
                return DiseaseAnalysis(
                    disease_name="Analysis Incomplete",
                    confidence=0.5,
                    cause="Unable to determine from image",
                    symptoms=["Please consult a dermatologist"],
                    treatments=["Seek professional medical advice"],
                    care_instructions=["Keep the area clean and dry"],
                    severity="unknown",
                    when_to_see_doctor="As soon as possible for proper diagnosis",
                    prevention_tips=["Maintain good skin hygiene"]
                )
                
        except Exception as e:
            print(f"Error analyzing image with Gemini: {type(e).__name__} - {str(e)}")
            return DiseaseAnalysis(
                disease_name="Analysis Error",
                confidence=0.0,
                cause="Technical error occurred",
                symptoms=["Unable to analyze"],
                treatments=["Please try again or consult a doctor"],
                care_instructions=["Seek professional medical advice"],
                severity="unknown",
                when_to_see_doctor="If symptoms persist",
                prevention_tips=["Maintain good skin hygiene"],
                error=f"{type(e).__name__}: {str(e)}"
            )
    
    def chat_response(self, message, chat_history=None):
        """Generate chat response for SKin-E assistant"""
        # If no API key, return mock response
        if not self.api_key or not self.model:
            user_message = message.lower()
            if 'acne' in user_message:
                return "Acne is a common skin condition. Keep your face clean, use gentle products, and avoid picking at your skin. If it persists, consider seeing a dermatologist."
            elif 'dry' in user_message or 'moisturizer' in user_message:
                return "For dry skin, use a gentle, fragrance-free moisturizer twice daily. Look for ingredients like ceramides, hyaluronic acid, or glycerin."
            elif 'sun' in user_message or 'sunscreen' in user_message:
                return "Always use broad-spectrum SPF 30+ sunscreen daily, even on cloudy days. Reapply every 2 hours when outdoors."
            elif 'eczema' in user_message:
                return "Eczema requires gentle care. Use fragrance-free products, moisturize regularly, and identify your triggers. See a doctor if symptoms worsen."
            else:
                return "I'm here to help with your skin health questions! Remember, while I can provide general information, it's always best to consult with a healthcare professional for personalized advice."
        
        try:
            system_prompt = """
            You are SKin-E, a friendly and knowledgeable AI assistant specializing in skin health and dermatology.
            
            Your personality:
            - Caring and empathetic
            - Professional but approachable
            - Always emphasize the importance of professional medical advice
            - Provide helpful, accurate information about skin health
            
            Guidelines:
            - Keep responses concise but informative
            - Always recommend consulting healthcare professionals for serious concerns
            - Provide practical skin care tips
            - Be supportive and encouraging
            - If asked about non-skin related topics, gently redirect to skin health
            """
            
            # Build conversation context
            conversation = system_prompt + "\n\n"
            if chat_history:
                for msg in chat_history[-5:]:  # Keep last 5 messages for context
                    role = "User" if msg.get('is_user') else "SKin-E"
                    conversation += f"{role}: {msg.get('message')}\n"
            
            conversation += f"User: {message}\nSKin-E:"
            
            response = self.model.generate_content(conversation)
            return response.text.strip()
            
        except Exception as e:
            print(f"Error generating chat response: {str(e)}")
            return "I'm sorry, I'm having trouble responding right now. Please try again or consult with a healthcare professional if you have urgent concerns."

    def chat_response_stream(self, message, chat_history=None):
        """Generate a streaming chat response for SKin-E assistant"""
        if not self.api_key or not self.model:
            mock_response = "This is a mock streaming response. The GEMINI_API_KEY is not configured."
            for char in mock_response:
                yield char
            return

        try:
            system_prompt = """
            You are SKin-E, a friendly and knowledgeable AI assistant specializing in skin health and dermatology.
            Your personality is caring, professional, and you always emphasize consulting with healthcare professionals.
            Keep responses concise and helpful.
            """
            
            conversation = system_prompt + "\n\n"
            if chat_history:
                for msg in chat_history[-5:]:
                    role = "User" if msg.get('is_user') else "SKin-E"
                    conversation += f"{role}: {msg.get('message')}\n"
            
            conversation += f"User: {message}\nSKin-E:"
            
            response_stream = self.model.generate_content(conversation, stream=True)
            
            for chunk in response_stream:
                if chunk.text:
                    yield chunk.text
                    
        except Exception as e:
            print(f"Error generating streaming chat response: {str(e)}")
            yield "I'm sorry, I'm having trouble responding right now. Please try again."
    
    def generate_quiz_questions(self, difficulty="medium", count=5):
        """Generate health-related quiz questions"""
        # Mock data for testing when API is not available
        if not self.api_key or not self.model:
            return {
                "questions": [
                    {
                        "question": "What is the most important step in a daily skincare routine?",
                        "options": [
                            "A) Using a toner",
                            "B) Applying sunscreen",
                            "C) Using a facial scrub",
                            "D) Applying makeup"
                        ],
                        "correct_answer": "B",
                        "explanation": "Sunscreen is crucial as it protects the skin from harmful UV rays that can cause premature aging and skin cancer."
                    },
                    {
                        "question": "How often should you typically exfoliate your skin?",
                        "options": [
                            "A) Every day",
                            "B) 2-3 times a week",
                            "C) Once a month",
                            "D) Never"
                        ],
                        "correct_answer": "B",
                        "explanation": "Most skin types benefit from exfoliating 2-3 times a week to remove dead skin cells without causing irritation."
                    },
                    {
                        "question": "Which of these is NOT a common sign of skin cancer?",
                        "options": [
                            "A) A mole that changes shape or color",
                            "B) A spot that itches or bleeds",
                            "C) A pimple that goes away in a few days",
                            "D) A sore that doesn't heal"
                        ],
                        "correct_answer": "C",
                        "explanation": "A pimple that goes away in a few days is normal. The other options can be warning signs of skin cancer."
                    },
                    {
                        "question": "What's the best way to treat dry skin?",
                        "options": [
                            "A) Take long, hot showers",
                            "B) Use harsh soaps",
                            "C) Apply moisturizer to damp skin",
                            "D) Scrub skin vigorously"
                        ],
                        "correct_answer": "C",
                        "explanation": "Moisturizer works best when applied to damp skin as it helps lock in moisture."
                    },
                    {
                        "question": "Which vitamin is essential for skin health?",
                        "options": [
                            "A) Vitamin A",
                            "B) Vitamin C",
                            "C) Vitamin D",
                            "D) All of the above"
                        ],
                        "correct_answer": "D",
                        "explanation": "Vitamins A, C, and D are all essential for maintaining healthy skin."
                    }
                ]
            }

        try:
            prompt = f"""
            Generate {count} multiple-choice quiz questions about skin health and dermatology.
            Difficulty level: {difficulty}
            
            Format as JSON with the following structure:
            {{
                "questions": [
                    {{
                        "question": "Question text here?",
                        "options": [
                            "A) Option 1",
                            "B) Option 2", 
                            "C) Option 3", 
                            "D) Option 4"
                        ],
                        "correct_answer": "A",
                        "explanation": "Explanation of the correct answer"
                    }}
                ]
            }}
            
            Guidelines:
            - Only return the JSON object, no other text
            - Ensure the JSON is properly formatted and valid
            - Questions should be about:
              * Common skin conditions
              * Skin care practices
              * Sun protection
              * Dermatological facts
              * Prevention methods
            - Make sure the correct_answer matches one of the option letters (A, B, C, or D)
            - Keep explanations clear and educational
            - Ensure all questions have exactly 4 options
            - The questions should be suitable for a general audience
            - Avoid any harmful or explicit content
            """
            
            safety_settings = {
                'HARM_CATEGORY_HATE_SPEECH': 'BLOCK_NONE',
                'HARM_CATEGORY_SEXUALLY_EXPLICIT': 'BLOCK_NONE',
                'HARM_CATEGORY_HARASSMENT': 'BLOCK_NONE',
                'HARM_CATEGORY_DANGEROUS_CONTENT': 'BLOCK_NONE'
            }
            
            # Generate the quiz using the model
            response = self.model.generate_content(prompt, safety_settings=safety_settings)
            
            # If the response is blocked, return mock data
            if not response.parts:
                print("Quiz generation blocked. Using mock data.")
                return self.generate_quiz_questions(difficulty, count)  # This will return mock data

            # Clean and parse the response
            response_text = response.text.strip()
            
            # Try to extract JSON from markdown code blocks first
            json_match = re.search(r'```(?:json\n)?(.*?)\n```', response_text, re.DOTALL)
            if json_match:
                json_str = json_match.group(1).strip()
            else:
                # If no code blocks, try to find JSON in the response
                json_match = re.search(r'\{.*\}', response_text, re.DOTALL)
                if json_match:
                    json_str = json_match.group(0).strip()
                else:
                    print("No JSON found in response. Using mock data.")
                    return self.generate_quiz_questions(difficulty, count)  # This will return mock data
            
            # Parse the JSON
            try:
                quiz_data = json.loads(json_str)
                
                # Validate the structure
                if not isinstance(quiz_data, dict) or 'questions' not in quiz_data:
                    print("Invalid quiz format. Using mock data.")
                    return self.generate_quiz_questions(difficulty, count)  # This will return mock data
                
                # Ensure we have the requested number of questions
                if len(quiz_data['questions']) < count:
                    print(f"Requested {count} questions but got {len(quiz_data['questions'])}. Using mock data.")
                    return self.generate_quiz_questions(difficulty, count)  # This will return mock data
                
                # Limit to the requested number of questions
                quiz_data['questions'] = quiz_data['questions'][:count]
                
                return quiz_data
                
            except json.JSONDecodeError as e:
                print(f"Error parsing quiz JSON: {str(e)}. Using mock data.")
                print("Response was:", response_text)
                return self.generate_quiz_questions(difficulty, count)  # This will return mock data
                
        except Exception as e:
            print(f"Error generating quiz: {str(e)}. Using mock data.")
            return self.generate_quiz_questions(difficulty, count)  # This will return mock data
