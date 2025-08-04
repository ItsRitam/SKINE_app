from flask import Blueprint, request, jsonify

voice_bp = Blueprint('voice', __name__)

@voice_bp.route('/transcribe', methods=['POST'])
def transcribe_audio():
    """Mock voice transcription endpoint"""
    try:
        data = request.get_json()
        
        if not data or 'audio' not in data:
            return jsonify({"error": "No audio data provided"}), 400
        
        # Mock transcription
        return jsonify({
            "success": True,
            "transcription": "Hello, I have a question about my skin condition."
        }), 200
        
    except Exception as e:
        print(f"Error in voice transcription: {str(e)}")
        return jsonify({
            "success": False,
            "error": "Failed to transcribe audio"
        }), 500

@voice_bp.route('/chat', methods=['POST'])
def voice_chat():
    """Mock voice chat endpoint"""
    try:
        data = request.get_json()
        
        if not data or 'audio' not in data:
            return jsonify({"error": "No audio data provided"}), 400
        
        # Mock voice chat response
        return jsonify({
            "success": True,
            "transcription": "What should I do about dry skin?",
            "response": "For dry skin, I recommend using a gentle moisturizer twice daily and avoiding harsh soaps. Look for products with ceramides or hyaluronic acid."
        }), 200
        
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
