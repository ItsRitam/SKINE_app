from flask import Blueprint, request, jsonify
import speech_recognition as sr
from services.gemini_service import GeminiService
import io
import base64
from pydub import AudioSegment
import tempfile
import os

voice_bp = Blueprint('voice', __name__)
gemini_service = GeminiService()

@voice_bp.route('/transcribe', methods=['POST'])
def transcribe_audio():
    """Transcribe audio to text"""
    try:
        data = request.get_json()
        
        if not data or 'audio' not in data:
            return jsonify({"error": "No audio data provided"}), 400
        
        # Decode base64 audio
        audio_data = base64.b64decode(data['audio'])
        
        # Create temporary file
        with tempfile.NamedTemporaryFile(delete=False, suffix='.wav') as temp_file:
            temp_file.write(audio_data)
            temp_file_path = temp_file.name
        
        try:
            # Initialize recognizer
            recognizer = sr.Recognizer()
            
            # Load audio file
            with sr.AudioFile(temp_file_path) as source:
                audio = recognizer.record(source)
            
            # Transcribe using Google Speech Recognition
            text = recognizer.recognize_google(audio)
            
            return jsonify({
                "success": True,
                "transcription": text
            }), 200
            
        finally:
            # Clean up temporary file
            if os.path.exists(temp_file_path):
                os.unlink(temp_file_path)
        
    except sr.UnknownValueError:
        return jsonify({
            "success": False,
            "error": "Could not understand audio"
        }), 400
    except sr.RequestError as e:
        return jsonify({
            "success": False,
            "error": f"Speech recognition service error: {str(e)}"
        }), 500
    except Exception as e:
        print(f"Error in voice transcription: {str(e)}")
        return jsonify({
            "success": False,
            "error": "Failed to transcribe audio"
        }), 500

@voice_bp.route('/chat', methods=['POST'])
def voice_chat():
    """Handle voice chat - transcribe and respond"""
    try:
        data = request.get_json()
        
        if not data or 'audio' not in data:
            return jsonify({"error": "No audio data provided"}), 400
        
        # First transcribe the audio
        audio_data = base64.b64decode(data['audio'])
        
        with tempfile.NamedTemporaryFile(delete=False, suffix='.wav') as temp_file:
            temp_file.write(audio_data)
            temp_file_path = temp_file.name
        
        try:
            recognizer = sr.Recognizer()
            
            with sr.AudioFile(temp_file_path) as source:
                audio = recognizer.record(source)
            
            # Transcribe
            user_message = recognizer.recognize_google(audio)
            
            # Get chat history if provided
            chat_history = data.get('chat_history', [])
            
            # Generate AI response
            ai_response = gemini_service.chat_response(user_message, chat_history)
            
            return jsonify({
                "success": True,
                "transcription": user_message,
                "response": ai_response
            }), 200
            
        finally:
            if os.path.exists(temp_file_path):
                os.unlink(temp_file_path)
        
    except sr.UnknownValueError:
        return jsonify({
            "success": False,
            "error": "Could not understand audio"
        }), 400
    except Exception as e:
        print(f"Error in voice chat: {str(e)}")
        return jsonify({
            "success": False,
            "error": "Failed to process voice chat"
        }), 500

@voice_bp.route('/health', methods=['GET'])
def health_check():
    """Health check for voice service"""
    return jsonify({
        "status": "healthy",
        "service": "voice_controller"
    }), 200
