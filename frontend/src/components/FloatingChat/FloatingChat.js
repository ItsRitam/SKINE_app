import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, MicOff, Bot, MessageCircle, X, Minimize2 } from 'lucide-react';
import ApiService from '../../services/ApiService';
import toast from 'react-hot-toast';
import './FloatingChat.css';

const FloatingChat = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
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
    if (isOpen && !isMinimized) {
      scrollToBottom();
    }
  }, [messages, isOpen, isMinimized]);

  const handleSendMessage = async (messageText = inputMessage) => {
    if (!messageText.trim() || isLoading) return;

    const userMessage = {
      id: Date.now(),
      message: messageText,
      timestamp: new Date().toISOString(),
      is_user: true
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await ApiService.sendChatMessage(messageText, messages);
      
      if (response.success) {
        const aiMessage = {
          id: Date.now() + 1,
          message: response.response,
          timestamp: new Date().toISOString(),
          is_user: false
        };
        setMessages(prev => [...prev, aiMessage]);
      } else {
        toast.error('Failed to get response from SKin-E');
      }
    } catch (error) {
      console.error('Chat error:', error);
      toast.error('Failed to send message');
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

  const toggleChat = () => {
    setIsOpen(!isOpen);
    setIsMinimized(false);
  };

  const minimizeChat = () => {
    setIsMinimized(!isMinimized);
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="floating-chat">
      {/* Chat Toggle Button */}
      {!isOpen && (
        <button className="chat-toggle-btn" onClick={toggleChat}>
          <MessageCircle size={24} />
          <span className="chat-badge">Ask SKin-E</span>
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className={`chat-window ${isMinimized ? 'minimized' : ''}`}>
          {/* Chat Header */}
          <div className="chat-header">
            <div className="chat-header-content">
              <div className="assistant-info">
                <div className="assistant-icon">
                  <Bot size={20} />
                </div>
                <div>
                  <h3>Ask SKin-E</h3>
                  <p>AI Skin Health Assistant</p>
                </div>
              </div>
              <div className="chat-controls">
                <button className="control-btn" onClick={minimizeChat}>
                  <Minimize2 size={16} />
                </button>
                <button className="control-btn close-btn" onClick={toggleChat}>
                  <X size={16} />
                </button>
              </div>
            </div>
          </div>

          {/* Chat Messages */}
          {!isMinimized && (
            <>
              <div className="chat-messages">
                {messages.map((msg) => (
                  <div key={msg.id} className={`message ${msg.is_user ? 'user' : 'ai'}`}>
                    <div className="message-avatar">
                      {msg.is_user ? 'U' : <Bot size={16} />}
                    </div>
                    <div className="message-content">
                      <p>{msg.message}</p>
                      <span className="message-time">{formatTime(msg.timestamp)}</span>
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

              {/* Chat Input */}
              <div className="chat-input">
                <div className="input-container">
                  <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Ask about skin health..."
                    disabled={isLoading}
                  />
                  <button 
                    className="send-btn" 
                    onClick={() => handleSendMessage()}
                    disabled={isLoading || !inputMessage.trim()}
                  >
                    <Send size={16} />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default FloatingChat;
