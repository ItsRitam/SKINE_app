# SKIN-E: AI-Powered Skin Disease Detection App

## Overview
SKIN-E is a comprehensive skin disease detection application that uses AI to analyze skin conditions and provide detailed information about diseases, treatments, and care recommendations.

## Features
- 🔍 **AI Image Analysis**: Upload or capture images for skin disease detection using Gemini AI
- 💬 **SKin-E Chat Assistant**: Interactive AI chat for health-related questions
- 🔐 **Authentication**: Secure login/register with Firebase
- 🎮 **Gamified Quiz**: Health-related quiz system
- 🎤 **Voice Chat**: Live voice interaction with AI assistant
- 📱 **Responsive Design**: Modern, mobile-friendly UI

## Tech Stack
- **Frontend**: React.js with MVC architecture
- **Backend**: Python with Flask/FastAPI
- **AI**: Google Gemini API
- **Authentication**: Firebase
- **Styling**: Modern CSS with responsive design

## Project Structure
```
SKINE_app/
├── frontend/          # React frontend
│   ├── src/
│   │   ├── components/    # View components
│   │   ├── controllers/   # Business logic
│   │   ├── models/        # Data models
│   │   ├── services/      # API services
│   │   └── utils/         # Utilities
├── backend/           # Python backend
│   ├── controllers/       # Route handlers
│   ├── models/           # Data models
│   ├── services/         # Business logic
│   └── utils/            # Utilities
└── docs/             # Documentation
```

## Getting Started

### Backend Setup
1. Navigate to backend directory
2. Install dependencies: `pip install -r requirements.txt`
3. Set up environment variables (Gemini API key)
4. Run: `python app.py`

### Frontend Setup
1. Navigate to frontend directory
2. Install dependencies: `npm install`
3. Set up Firebase configuration
4. Run: `npm start`

## Environment Variables
- `GEMINI_API_KEY`: Your Google Gemini API key
- `FIREBASE_CONFIG`: Firebase configuration object

## Contributing
Please read our contributing guidelines before submitting pull requests.

## License
MIT License
