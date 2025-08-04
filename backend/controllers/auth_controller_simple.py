from flask import Blueprint, request, jsonify
from models.disease_model import User
from datetime import datetime
from services.firebase_service import firebase_service
from werkzeug.utils import secure_filename
import os

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/upload-photo', methods=['POST'])
def upload_photo():
    """Upload a new profile photo"""
    try:
        if 'file' not in request.files:
            return jsonify({"error": "No file part"}), 400
        
        file = request.files['file']
        user_id = request.form.get('userId')

        if not user_id:
            return jsonify({"error": "User ID is required"}), 400

        if file.filename == '':
            return jsonify({"error": "No selected file"}), 400

        if file:
            filename = secure_filename(file.filename)
            public_url, error = firebase_service.upload_file_to_storage(file.stream, filename, user_id)
            if error:
                raise Exception(error)
            
            return jsonify({"success": True, "photo_url": public_url}), 200

    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

@auth_bp.route('/verify-token', methods=['POST'])
def verify_token():
    """Mock auth verification for testing"""
    try:
        data = request.get_json()
        
        if not data or 'token' not in data:
            return jsonify({"error": "No token provided"}), 400
        
        # Mock user for testing
        user = User(
            uid="mock_user_123",
            email="test@example.com",
            display_name="Test User",
            last_login=datetime.now().isoformat()
        )
        
        return jsonify({
            "success": True,
            "user": user.to_dict()
        }), 200
        
    except Exception as e:
        print(f"Error verifying token: {str(e)}")
        return jsonify({
            "success": False,
            "error": "Invalid token"
        }), 401

@auth_bp.route('/user/<uid>', methods=['GET'])
def get_user(uid):
    """Mock get user information"""
    try:
        user = User(
            uid=uid,
            email="test@example.com",
            display_name="Test User"
        )
        
        return jsonify({
            "success": True,
            "user": user.to_dict()
        }), 200
        
    except Exception as e:
        print(f"Error getting user: {str(e)}")
        return jsonify({
            "success": False,
            "error": "User not found"
        }), 404

@auth_bp.route('/update-profile', methods=['POST'])
def update_profile():
    """Mock update user profile"""
    try:
        data = request.get_json()
        
        if not data or 'uid' not in data:
            return jsonify({"error": "User ID required"}), 400
        
        return jsonify({
            "success": True,
            "message": "Profile updated successfully"
        }), 200
        
    except Exception as e:
        print(f"Error updating profile: {str(e)}")
        return jsonify({
            "success": False,
            "error": "Failed to update profile"
        }), 500

@auth_bp.route('/health', methods=['GET'])
def health_check():
    """Health check for auth service"""
    return jsonify({
        "status": "healthy",
        "service": "auth_controller"
    }), 200
