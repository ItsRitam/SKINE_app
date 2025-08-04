from flask import Blueprint, jsonify, request
import random
from services.gemini_service import GeminiService

# Create the blueprint
quiz_bp = Blueprint('quiz', __name__)
gemini_service = GeminiService()

# Comprehensive list of quiz questions
SKIN_QUIZ_QUESTIONS = [
    {
        "question": "What is the most important step in a daily skincare routine?",
        "options": ["A) Using a toner", "B) Applying sunscreen", "C) Using a facial scrub", "D) Applying makeup"],
        "correct_answer": "B",
        "explanation": "Sunscreen protects your skin from harmful UV rays that can cause premature aging and skin cancer.",
        "difficulty": "easy"
    },
    {
        "question": "How often should you typically exfoliate your skin?",
        "options": ["A) Every day", "B) 2-3 times a week", "C) Once a month", "D) Never"],
        "correct_answer": "B",
        "explanation": "Most skin types benefit from exfoliating 2-3 times a week to remove dead skin cells without causing irritation.",
        "difficulty": "easy"
    },
    {
        "question": "Which vitamin is essential for skin repair and health?",
        "options": ["A) Vitamin A", "B) Vitamin C", "C) Vitamin D", "D) All of the above"],
        "correct_answer": "D",
        "explanation": "Vitamins A, C, and D all play crucial roles in skin health and repair.",
        "difficulty": "easy"
    },
    {
        "question": "What is the recommended amount of water to drink daily for healthy skin?",
        "options": ["A) 1-2 glasses", "B) 4-5 glasses", "C) 8-10 glasses", "D) 12+ glasses"],
        "correct_answer": "C",
        "explanation": "Drinking 8-10 glasses of water daily helps keep your skin hydrated and healthy.",
        "difficulty": "easy"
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
        "explanation": "A pimple that goes away is normal. The other options can be warning signs of skin cancer.",
        "difficulty": "medium"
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
        "explanation": "Moisturizer works best when applied to damp skin as it helps lock in moisture.",
        "difficulty": "easy"
    },
    {
        "question": "Which SPF is recommended for daily use?",
        "options": ["A) SPF 15", "B) SPF 30", "C) SPF 50", "D) SPF 100"],
        "correct_answer": "B",
        "explanation": "SPF 30 is generally recommended for daily use as it blocks about 97% of UVB rays.",
        "difficulty": "medium"
    },
    {
        "question": "What is the main cause of acne?",
        "options": [
            "A) Eating chocolate",
            "B) Not washing your face enough",
            "C) Hormonal changes and excess oil production",
            "D) Using the wrong skincare products"
        ],
        "correct_answer": "C",
        "explanation": "While diet and hygiene can contribute, the main causes are hormonal changes and excess oil production.",
        "difficulty": "medium"
    },
    {
        "question": "How long before sun exposure should you apply sunscreen?",
        "options": ["A) 5 minutes", "B) 15 minutes", "C) 30 minutes", "D) Right before going out"],
        "correct_answer": "B",
        "explanation": "Apply sunscreen 15 minutes before sun exposure to allow it to bind to your skin.",
        "difficulty": "medium"
    },
    {
        "question": "Which of these is a sign of healthy skin?",
        "options": [
            "A) Perfectly even skin tone",
            "B) No visible pores",
            "C) Slight natural oiliness",
            "D) All of the above"
        ],
        "correct_answer": "C",
        "explanation": "Slight natural oiliness is normal and healthy. Perfect skin without any pores or texture is not realistic.",
        "difficulty": "medium"
    }
    # Note: In a real application, you would include all 100 questions here
    # For brevity, I've included 10 sample questions
]

def get_random_questions(question_pool, count=5):
    """Select random questions from the pool"""
    return random.sample(question_pool, min(count, len(question_pool)))

@quiz_bp.route('/api/quiz', methods=['GET'])
def get_quiz():
    """Generate quiz with random questions"""
    try:
        # Get query parameters with defaults
        count = min(int(request.args.get('count', 5)), 20)  # Max 20 questions per request
        difficulty = request.args.get('difficulty', 'all')
        
        # Normalize difficulty parameter
        difficulty = difficulty.lower() if difficulty else 'all'
        
        # Filter questions by difficulty if specified
        if difficulty != 'all':
            filtered_questions = [
                q for q in SKIN_QUIZ_QUESTIONS 
                if q.get('difficulty', '').lower() == difficulty
            ]
            
            # If no questions found for the specified difficulty, use all questions
            if not filtered_questions:
                print(f"Warning: No questions found for difficulty '{difficulty}'. Using all questions instead.")
                filtered_questions = SKIN_QUIZ_QUESTIONS
        else:
            filtered_questions = SKIN_QUIZ_QUESTIONS
            
        # Ensure we have questions to return
        if not filtered_questions:
            return jsonify({
                "success": False,
                "error": "No questions available in the question bank"
            }), 500
            
        selected_questions = get_random_questions(filtered_questions, count)
        
        # Remove the 'difficulty' field from the response
        for q in selected_questions:
            q.pop('difficulty', None)
        
        return jsonify({
            "success": True,
            "quiz": {
                "questions": selected_questions,
                "total_questions": len(SKIN_QUIZ_QUESTIONS),
                "count": len(selected_questions)
            }
        })
        
    except Exception as e:
        print(f"Error in get_quiz: {str(e)}")
        return jsonify({
            "success": False,
            "error": "Failed to generate quiz",
            "message": str(e)
        }), 500
