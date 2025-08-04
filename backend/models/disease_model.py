from dataclasses import dataclass, field
from typing import List, Optional
from datetime import datetime
import uuid

@dataclass
class DiseaseAnalysis:
    """Model for disease analysis results"""
    disease_name: str
    confidence: float
    cause: str
    symptoms: List[str]
    treatments: List[str]
    care_instructions: List[str]
    severity: str
    when_to_see_doctor: str
    prevention_tips: List[str]
    error: Optional[str] = None
    
    def to_dict(self):
        return {
            "disease_name": self.disease_name,
            "confidence": self.confidence,
            "cause": self.cause,
            "symptoms": self.symptoms,
            "treatments": self.treatments,
            "care_instructions": self.care_instructions,
            "severity": self.severity,
            "when_to_see_doctor": self.when_to_see_doctor,
            "prevention_tips": self.prevention_tips,
            "error": self.error
        }

@dataclass
class ChatMessage:
    """Model for chat messages"""
    message: str
    timestamp: str
    is_user: bool
    message_id: Optional[str] = None
    
    def to_dict(self):
        return {
            "message": self.message,
            "timestamp": self.timestamp,
            "is_user": self.is_user,
            "message_id": self.message_id
        }

@dataclass
class User:
    """Model for user data"""
    uid: str
    email: str
    display_name: Optional[str] = None
    photo_url: Optional[str] = None
    quiz_score: int = 0
    last_login: Optional[str] = None
    
    def to_dict(self):
        return {
            "uid": self.uid,
            "email": self.email,
            "display_name": self.display_name,
            "photo_url": self.photo_url,
            "quiz_score": self.quiz_score,
            "last_login": self.last_login
        }

@dataclass
class AnalysisRecord:
    """Model for a single analysis history record."""
    user_id: str
    analysis_result: dict # This will store the dict from DiseaseAnalysis.to_dict()
    image_base64: str # Store the image data
    timestamp: str = field(default_factory=lambda: datetime.utcnow().isoformat())
    record_id: str = field(default_factory=lambda: str(uuid.uuid4()))

    def to_dict(self):
        return {
            "record_id": self.record_id,
            "user_id": self.user_id,
            "timestamp": self.timestamp,
            "image_base64": self.image_base64,
            "analysis_result": self.analysis_result
        }
