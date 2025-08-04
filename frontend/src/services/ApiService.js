import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

class ApiService {
  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor for auth token
    this.api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('authToken');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor for error handling
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        console.error('API Error:', error.response?.data || error.message);
        return Promise.reject(error);
      }
    );
  }

  // Image Analysis
  async analyzeImage(imageData) {
    try {
      const response = await this.api.post('/image/analyze', {
        image: imageData
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to analyze image');
    }
  }

  async uploadProfilePhoto(file, userId) {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('userId', userId);

      const response = await this.api.post('/auth/upload-photo', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to upload profile photo');
    }
  }

  async uploadImage(file) {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await this.api.post('/image/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to upload image');
    }
  }

  // Chat
  async sendChatMessage(message, chatHistory = []) {
    try {
      const response = await this.api.post('/chat/message', {
        message,
        chat_history: chatHistory
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to send message');
    }
  }

  async streamChatMessage(message, chatHistory, onChunk) {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${API_BASE_URL}/chat/message-stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : '',
        },
        body: JSON.stringify({
          message,
          chat_history: chatHistory,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          break;
        }
        const chunk = decoder.decode(value);
        onChunk(chunk);
      }
    } catch (error) {
      console.error('Streaming chat error:', error);
      throw new Error(error.message || 'Failed to stream chat message');
    }
  }

  async getQuiz(difficulty = 'medium', count = 5) {
    try {
      const response = await this.api.get(`/quiz?difficulty=${difficulty}&count=${count}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to get quiz');
    }
  }

  // Voice
  async transcribeAudio(audioData) {
    try {
      const response = await this.api.post('/voice/transcribe', {
        audio: audioData
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to transcribe audio');
    }
  }

  async voiceChat(audioData, chatHistory = []) {
    try {
      const response = await this.api.post('/voice/chat', {
        audio: audioData,
        chat_history: chatHistory
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to process voice chat');
    }
  }

  // Auth
  async verifyToken(token) {
    try {
      const response = await this.api.post('/auth/verify-token', {
        token
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to verify token');
    }
  }

  async getUser(uid) {
    try {
      const response = await this.api.get(`/auth/user/${uid}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to get user');
    }
  }

  async updateProfile(uid, updates) {
    try {
      const response = await this.api.post('/auth/update-profile', {
        uid,
        ...updates
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to update profile');
    }
  }

  async getAnalysisHistory() {
    try {
      const response = await this.api.get('/image/history');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to fetch analysis history');
    }
  }

  // Location Services
  async findNearbyPlaces(lat, lon) {
    try {
      const radius = 5000; // 5km radius
      const hospitalQuery = `[out:json];node(around:${radius},${lat},${lon})[amenity=hospital];out;`;
      const pharmacyQuery = `[out:json];node(around:${radius},${lat},${lon})[amenity=pharmacy];out;`;

      const [hospitalRes, pharmacyRes] = await Promise.all([
        axios.get(`https://overpass-api.de/api/interpreter?data=${encodeURIComponent(hospitalQuery)}`),
        axios.get(`https://overpass-api.de/api/interpreter?data=${encodeURIComponent(pharmacyQuery)}`)
      ]);

      const hospitals = hospitalRes.data.elements.map(el => ({ 
        place_id: el.id, 
        lat: el.lat, 
        lon: el.lon, 
        display_name: el.tags.name || 'Hospital' 
      }));
      const pharmacies = pharmacyRes.data.elements.map(el => ({ 
        place_id: el.id, 
        lat: el.lat, 
        lon: el.lon, 
        display_name: el.tags.name || 'Pharmacy' 
      }));

      return { hospitals, pharmacies };
    } catch (error) {
      console.error('Failed to fetch nearby places:', error);
      throw new Error('Could not fetch nearby locations from the map service.');
    }
  }
}

const apiService = new ApiService();
export default apiService;
