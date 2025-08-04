from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import os

from controllers.image_controller import image_bp
from controllers.chat_controller import chat_bp
from controllers.auth_controller_simple import auth_bp
from controllers.voice_controller_simple import voice_bp
from controllers.quiz_controller import quiz_bp

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app)

# Register blueprints with their respective URL prefixes
app.register_blueprint(image_bp, url_prefix='/api/image')
app.register_blueprint(chat_bp, url_prefix='/api/chat')
app.register_blueprint(auth_bp, url_prefix='/api/auth')
app.register_blueprint(voice_bp, url_prefix='/api/voice')
# Register quiz blueprint - it handles its own routes
app.register_blueprint(quiz_bp)

# Add CORS headers to all responses
@app.after_request
def add_cors_headers(response):
    response.headers.add('Access-Control-Allow-Origin', '*')
    response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
    response.headers.add('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS')
    return response

@app.route('/')
def health_check():
    return jsonify({
        "status": "healthy", 
        "message": "SKIN-E Backend API is running",
        "gemini_api_configured": bool(os.getenv('GEMINI_API_KEY'))
    })

@app.errorhandler(404)
def not_found(error):
    return jsonify({"error": "Endpoint not found"}), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({"error": "Internal server error"}), 500

if __name__ == '__main__':
    port = int(os.getenv('PORT', 5000))
    debug = os.getenv('FLASK_DEBUG', 'True').lower() == 'true'
    print(f"Starting SKIN-E Backend on port {port}")
    print(f"Gemini API Key configured: {bool(os.getenv('GEMINI_API_KEY'))}")
    app.run(host='0.0.0.0', port=port, debug=debug)
