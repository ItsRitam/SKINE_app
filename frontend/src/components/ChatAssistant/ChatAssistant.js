import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, MicOff, Bot } from 'lucide-react';
import ApiService from '../../services/ApiService';
import toast from 'react-hot-toast';
import './ChatAssistant.css';

const ChatAssistant = () => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      message: "Hello! I'm SKin-E, your AI skin health assistant. How can I help you today?",
      timestamp: new Date().toISOString(),
      is_user: false
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const messagesEndRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (messageText = inputMessage) => {
    if (!messageText.trim() || isLoading) return;

    const userMessage = {
      id: Date.now(),
      message: messageText,
      timestamp: new Date().toISOString(),
      is_user: true,
    };

    // Add user message and an empty placeholder for the AI response
    const aiMessageId = Date.now() + 1;
    const aiMessagePlaceholder = {
      id: aiMessageId,
      message: '', // Start with an empty message
      timestamp: new Date().toISOString(),
      is_user: false,
    };

    setMessages((prev) => [...prev, userMessage, aiMessagePlaceholder]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const onChunk = (chunk) => {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === aiMessageId
              ? { ...msg, message: msg.message + chunk }
              : msg
          )
        );
      };

      await ApiService.streamChatMessage(messageText, messages, onChunk);

    } catch (error) {
      console.error('Chat error:', error);
      toast.error(error.message || 'Failed to send message');

      // Update the placeholder with an error message
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === aiMessageId
            ? { ...msg, message: "I'm sorry, I'm having trouble responding right now. Please try again." }
            : msg
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        await processVoiceInput(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      toast.success('Recording started...');
    } catch (error) {
      console.error('Recording error:', error);
      toast.error('Failed to start recording');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      toast.success('Recording stopped, processing...');
    }
  };

  const processVoiceInput = async (audioBlob) => {
    try {
      setIsLoading(true);
      
      // Convert blob to base64
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64Audio = reader.result.split(',')[1];
        
        try {
          const response = await ApiService.voiceChat(base64Audio, messages);
          
          if (response.success) {
            // Add user's transcribed message
            const userMessage = {
              id: Date.now(),
              message: response.transcription,
              timestamp: new Date().toISOString(),
              is_user: true
            };
            
            // Add AI response
            const aiMessage = {
              id: Date.now() + 1,
              message: response.response, // Backend now sends a string directly
              timestamp: new Date().toISOString(),
              is_user: false
            };
            
            setMessages(prev => [...prev, userMessage, aiMessage]);
            toast.success('Voice message processed!');
          } else {
            toast.error('Failed to process voice message');
          }
        } catch (error) {
          console.error('Voice processing error:', error);
          toast.error(error.message || 'Failed to process voice message');
        } finally {
          setIsLoading(false);
        }
      };
      
      reader.readAsDataURL(audioBlob);
    } catch (error) {
      console.error('Voice processing error:', error);
      toast.error('Failed to process voice input');
      setIsLoading(false);
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <div className="chat-container">
      <div className="chat-header">
        <div className="assistant-info">
          <Bot className="assistant-icon" size={24} />
          <div>
            <h3>SKin-E Assistant</h3>
            <p>Ask me anything about skin health</p>
          </div>
        </div>
      </div>

      <div className="chat-messages">
        {messages.map((message) => (
          <div key={message.id} className={`message ${message.is_user ? 'user' : 'ai'}`}>
            <div className="message-avatar">
              {message.is_user ? 'U' : <Bot size={16} />}
            </div>
            <div className="message-content">
              <p>{message.message}</p>
              <span className="message-time">{formatTime(message.timestamp)}</span>
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="message ai">
            <div className="message-avatar">
              <Bot size={16} />
            </div>
            <div className="message-content loading">
              <div className="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input">
        <div className="input-container">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask SKin-E a question..."
            disabled={isLoading}
          />
          <button
            onClick={() => handleSendMessage()}
            disabled={!inputMessage.trim() || isLoading}
            className="send-btn"
          >
            <Send size={16} />
          </button>
        </div>
        
        <div className="voice-controls">
          <button
            onClick={isRecording ? stopRecording : startRecording}
            className={`voice-btn ${isRecording ? 'recording' : ''}`}
            disabled={isLoading}
          >
            {isRecording ? <MicOff size={16} /> : <Mic size={16} />}
            {isRecording ? 'Stop Recording' : 'Voice Chat'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatAssistant;
