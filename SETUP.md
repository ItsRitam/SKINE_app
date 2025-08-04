# SKIN-E Setup Guide

## Prerequisites

- Python 3.8 or higher
- Node.js 16 or higher
- npm or yarn package manager
- Firebase account
- Google Gemini API key

## Backend Setup

### 1. Navigate to Backend Directory
```bash
cd backend
```

### 2. Create Virtual Environment
```bash
python -m venv venv
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate
```

### 3. Install Dependencies
```bash
pip install -r requirements.txt
```

### 4. Environment Configuration
1. Copy `.env.example` to `.env`:
   ```bash
   copy .env.example .env
   ```

2. Edit `.env` file and add your API keys:
   ```
   GEMINI_API_KEY=your_actual_gemini_api_key_here
   FIREBASE_SERVICE_ACCOUNT_KEY=path_to_your_firebase_service_account_key.json
   FLASK_ENV=development
   FLASK_DEBUG=True
   PORT=5000
   ```

### 5. Get Gemini API Key
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Copy the key to your `.env` file

### 6. Firebase Admin Setup
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select existing
3. Go to Project Settings > Service Accounts
4. Generate new private key (downloads JSON file)
5. Place the JSON file in your backend directory
6. Update the path in `.env` file

### 7. Run Backend Server
```bash
python app.py
```

Backend will run on `http://localhost:5000`

## Frontend Setup

### 1. Navigate to Frontend Directory
```bash
cd frontend
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration
1. Copy `.env.example` to `.env`:
   ```bash
   copy .env.example .env
   ```

2. Edit `.env` file with your Firebase config:
   ```
   REACT_APP_API_URL=http://localhost:5000/api
   REACT_APP_FIREBASE_API_KEY=your-firebase-api-key
   REACT_APP_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
   REACT_APP_FIREBASE_PROJECT_ID=your-project-id
   REACT_APP_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
   REACT_APP_FIREBASE_MESSAGING_SENDER_ID=123456789012
   REACT_APP_FIREBASE_APP_ID=1:123456789012:web:abcdef123456789012345678
   ```

### 4. Firebase Web App Setup
1. In Firebase Console, go to Project Settings
2. Scroll down to "Your apps" section
3. Click "Add app" and select Web (</>) 
4. Register your app with name "SKIN-E"
5. Copy the config object values to your `.env` file
6. Enable Authentication:
   - Go to Authentication > Sign-in method
   - Enable "Email/Password" provider

### 5. Update Firebase Config
Edit `src/controllers/AuthController.js` and replace the firebaseConfig object with your actual values:

```javascript
const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_FIREBASE_APP_ID
};
```

### 6. Run Frontend Development Server
```bash
npm start
```

Frontend will run on `http://localhost:3000`

## Running Both Servers

### Option 1: Manual (Recommended for Development)
1. Open two terminal windows
2. In first terminal: Start backend server
3. In second terminal: Start frontend server

### Option 2: Using Package Scripts
You can add these scripts to frontend `package.json`:

```json
{
  "scripts": {
    "dev": "concurrently \"npm run server\" \"npm start\"",
    "server": "cd ../backend && python app.py"
  }
}
```

Then install concurrently: `npm install --save-dev concurrently`
And run: `npm run dev`

## Testing the Application

1. **Backend Health Check**: Visit `http://localhost:5000` - should show "SKIN-E Backend API is running"

2. **Frontend**: Visit `http://localhost:3000` - should show the SKIN-E dashboard

3. **Test Features**:
   - Register a new account
   - Login with your account
   - Upload/capture an image for analysis
   - Chat with SKin-E assistant
   - Take the health quiz
   - Test voice chat feature

## Troubleshooting

### Common Issues

1. **CORS Errors**: Make sure backend is running on port 5000 and frontend on 3000

2. **Firebase Auth Errors**: 
   - Check if Email/Password is enabled in Firebase Console
   - Verify Firebase config values are correct

3. **Gemini API Errors**:
   - Verify API key is correct
   - Check if Gemini API is enabled for your project

4. **Image Upload Issues**:
   - Check file size limits
   - Verify image formats are supported

5. **Voice Chat Not Working**:
   - Ensure microphone permissions are granted
   - Check if HTTPS is required for microphone access

### Environment Variables Check

Create a simple test script to verify your environment:

**Backend Test** (`test_env.py`):
```python
import os
from dotenv import load_dotenv

load_dotenv()

print("GEMINI_API_KEY:", "✓" if os.getenv('GEMINI_API_KEY') else "✗")
print("FIREBASE_SERVICE_ACCOUNT_KEY:", "✓" if os.getenv('FIREBASE_SERVICE_ACCOUNT_KEY') else "✗")
```

**Frontend Test**: Check browser console for any environment variable errors.

## Production Deployment

### Backend (Heroku/Railway/DigitalOcean)
1. Set environment variables in your hosting platform
2. Update CORS settings for production domain
3. Use production Firebase service account

### Frontend (Netlify/Vercel/Firebase Hosting)
1. Build the project: `npm run build`
2. Set environment variables in hosting platform
3. Update API URL to production backend URL

## Support

If you encounter any issues:
1. Check the browser console for errors
2. Check backend terminal for error logs
3. Verify all environment variables are set correctly
4. Ensure all services (Firebase, Gemini API) are properly configured

## Security Notes

- Never commit `.env` files to version control
- Use environment variables for all sensitive data
- Implement proper rate limiting in production
- Use HTTPS in production
- Regularly rotate API keys
