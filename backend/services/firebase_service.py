import firebase_admin
from firebase_admin import credentials, firestore, storage
import os

class FirebaseService:
    def __init__(self):
        if not firebase_admin._apps:
            try:
                service_account_path = os.getenv('FIREBASE_SERVICE_ACCOUNT_KEY')
                if service_account_path and os.path.exists(service_account_path):
                    cred = credentials.Certificate(service_account_path)
                    firebase_admin.initialize_app(cred, {
                        'storageBucket': f"{os.getenv('FIREBASE_PROJECT_ID', 'skindoctor-96591')}.appspot.com"
                    })
                    print("Firebase initialized successfully.")
                else:
                    print("Firebase service account key path not found or does not exist.")
            except Exception as e:
                print(f"Firebase initialization error: {str(e)}")
        self.db = firestore.client()
        self.bucket = storage.bucket()

    def save_analysis_record(self, user_id, record_data):
        try:
            user_history_ref = self.db.collection('users').document(user_id).collection('analysis_history')
            record_data['user_id'] = user_id
            user_history_ref.add(record_data)
            return True, None
        except Exception as e:
            return False, str(e)

    def get_analysis_history(self, user_id):
        try:
            user_history_ref = self.db.collection('users').document(user_id).collection('analysis_history')
            history_query = user_history_ref.order_by('timestamp', direction=firestore.Query.DESCENDING).stream()
            
            history = []
            for doc in history_query:
                record = doc.to_dict()
                record['record_id'] = doc.id
                history.append(record)
            
            return history, None
        except Exception as e:
            return None, str(e)

    def upload_file_to_storage(self, file_stream, file_name, user_id):
        try:
            blob = self.bucket.blob(f'profile_pictures/{user_id}/{file_name}')
            blob.upload_from_file(file_stream, content_type='image/jpeg')
            blob.make_public()
            return blob.public_url, None
        except Exception as e:
            return None, str(e)

firebase_service = FirebaseService()
