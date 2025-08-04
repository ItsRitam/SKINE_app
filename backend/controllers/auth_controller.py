from flask import Blueprint, request, jsonify
import firebase_admin
from firebase_admin import credentials, auth
import os
from models.disease_model import User
from datetime import datetime

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/verify-token', methods=['POST'])
def verify_token():
    """Verify Firebase ID token"""
    try:
        data = request.get_json()
        
        if not data or 'token' not in data:
            return jsonify({"error": "No token provided"}), 400
        
        id_token = data['token']
        
        # Verify the token
        decoded_token = auth.verify_id_token(id_token)
        uid = decoded_token['uid']
        
        # Get user info
        user_record = auth.get_user(uid)
        
        user = User(
            uid=uid,
            email=user_record.email,
            display_name=user_record.display_name,
            photo_url=user_record.photo_url,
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
    """Get user information"""
    try:
        user_record = auth.get_user(uid)
        
        user = User(
            uid=uid,
            email=user_record.email,
            display_name=user_record.display_name,
            photo_url=user_record.photo_url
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
    """Update user profile"""
    try:
        data = request.get_json()
        
        if not data or 'uid' not in data:
            return jsonify({"error": "User ID required"}), 400
        
        uid = data['uid']
        updates = {}
        
        if 'display_name' in data:
            updates['display_name'] = data['display_name']
        
        if 'photo_url' in data:
            updates['photo_url'] = data['photo_url']
        
        # Update user in Firebase
        auth.update_user(uid, **updates)
        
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
