from flask import Blueprint, request, jsonify, Response
from services.gemini_service import GeminiService
from models.disease_model import ChatMessage
from datetime import datetime

chat_bp = Blueprint('chat', __name__)
gemini_service = GeminiService()

@chat_bp.route('/message', methods=['POST'])
def send_message():
    """Handle chat message from user"""
    try:
        data = request.get_json()
        
        if not data or 'message' not in data:
            return jsonify({"error": "No message provided"}), 400
        
        user_message = data['message']
        chat_history = data.get('chat_history', [])
        
        # Generate response using Gemini
        ai_response = gemini_service.chat_response(user_message, chat_history)
        
        # Create response message
        response_message = ChatMessage(
            message=ai_response,
            timestamp=datetime.now().isoformat(),
            is_user=False,
            message_id=f"ai_{datetime.now().timestamp()}"
        )
        
        return jsonify({
            "success": True,
            "response": ai_response  # Send the raw string response
        }), 200
        
    except Exception as e:
        print(f"Error in chat: {str(e)}")
        return jsonify({
            "success": False,
            "error": "Failed to generate response"
        }), 500

@chat_bp.route('/message-stream', methods=['POST'])
def send_message_stream():
    """Handle chat message from user with a streaming response"""
    try:
        data = request.get_json()
        if not data or 'message' not in data:
            return jsonify({"error": "No message provided"}), 400
        
        user_message = data['message']
        chat_history = data.get('chat_history', [])
        
        # Use the streaming service
        response_generator = gemini_service.chat_response_stream(user_message, chat_history)
        
        return Response(response_generator, mimetype='text/plain')
        
    except Exception as e:
        print(f"Error in streaming chat: {str(e)}")
        return jsonify({
            "success": False,
            "error": "Failed to generate streaming response"
        }), 500

@chat_bp.route('/health', methods=['GET'])
def health_check():
    """Health check for chat service"""
    return jsonify({
        "status": "healthy",
        "service": "chat_controller"
    }), 200
