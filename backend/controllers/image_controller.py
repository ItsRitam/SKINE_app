from flask import Blueprint, request, jsonify
from services.gemini_service import GeminiService
from models.disease_model import AnalysisRecord
from services.firebase_service import firebase_service
from firebase_admin import auth
from functools import wraps
import base64
from werkzeug.utils import secure_filename
import os

image_bp = Blueprint('image', __name__)
gemini_service = GeminiService()

# Decorator to get user from token
def token_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        token = None
        if 'Authorization' in request.headers:
            token = request.headers['Authorization'].split(' ')[1]
        
        if not token:
            return jsonify({'message': 'Token is missing!'}), 401
        
        try:
            decoded_token = auth.verify_id_token(token)
            current_user = decoded_token
        except Exception as e:
            return jsonify({'message': 'Token is invalid!', 'error': str(e)}), 401
        
        return f(current_user, *args, **kwargs)
    return decorated_function

@image_bp.route('/analyze', methods=['POST'])
@token_required
def analyze_image(current_user):
    """Analyze uploaded skin image and save to history"""
    try:
        data = request.get_json()
        
        if not data or 'image' not in data:
            return jsonify({"error": "No image data provided"}), 400
        
        image_data = data['image']
        
        # Analyze image using Gemini
        analysis = gemini_service.analyze_skin_image(image_data)
        analysis_dict = analysis.to_dict()

        # Save to history
        user_id = current_user['uid']
        record = AnalysisRecord(
            user_id=user_id,
            analysis_result=analysis_dict,
            image_base64=image_data
        )
        
        success, error = firebase_service.save_analysis_record(user_id, record.to_dict())
        if not success:
            # Log the error but don't block the user from seeing results
            print(f"Failed to save history for user {user_id}: {error}")

        return jsonify({
            "success": True,
            "analysis": analysis_dict
        }), 200
        
    except Exception as e:
        print(f"Error in image analysis: {str(e)}")
        return jsonify({
            "success": False,
            "error": "Failed to analyze image"
        }), 500

@image_bp.route('/upload', methods=['POST'])
def upload_image():
    """Handle file upload"""
    try:
        if 'file' not in request.files:
            return jsonify({"error": "No file provided"}), 400
        
        file = request.files['file']
        
        if file.filename == '':
            return jsonify({"error": "No file selected"}), 400
        
        if file and allowed_file(file.filename):
            # Convert to base64 for processing
            file_data = file.read()
            base64_data = base64.b64encode(file_data).decode('utf-8')
            
            # Analyze the uploaded image
            analysis = gemini_service.analyze_skin_image(base64_data)
            
            return jsonify({
                "success": True,
                "analysis": analysis.to_dict(),
                "image_data": f"data:image/jpeg;base64,{base64_data}"
            }), 200
        
        return jsonify({"error": "Invalid file type"}), 400
        
    except Exception as e:
        print(f"Error in file upload: {str(e)}")
        return jsonify({
            "success": False,
            "error": "Failed to upload and analyze image"
        }), 500

@image_bp.route('/history', methods=['GET'])
@token_required
def get_history(current_user):
    """Get user's analysis history"""
    try:
        user_id = current_user['uid']
        user_history, error = firebase_service.get_analysis_history(user_id)
        
        if error:
            raise Exception(f"Failed to fetch history: {error}")

        return jsonify({
            "success": True,
            "history": user_history
        }), 200
    except Exception as e:
        print(f"Error fetching history: {str(e)}")
        return jsonify({
            "success": False,
            "error": "Failed to fetch analysis history"
        }), 500

def allowed_file(filename):
    """Check if file extension is allowed"""
    ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'bmp', 'webp'}
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS
