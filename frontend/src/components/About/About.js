import React from 'react';
import { Brain, Heart, Shield, Users, Zap, Award } from 'lucide-react';
import './About.css';

const About = () => {
  const features = [
    {
      icon: <Brain size={32} />,
      title: "AI-Powered Analysis",
      description: "Advanced machine learning algorithms analyze skin conditions with high accuracy using Google's Gemini AI technology."
    },
    {
      icon: <Heart size={32} />,
      title: "Personalized Care",
      description: "Get customized treatment recommendations and care instructions tailored to your specific skin condition."
    },
    {
      icon: <Shield size={32} />,
      title: "Privacy First",
      description: "Your health data is encrypted and secure. We prioritize your privacy and never share personal information."
    },
    {
      icon: <Users size={32} />,
      title: "Expert Guidance",
      description: "Our AI assistant provides professional-grade advice while always recommending consultation with healthcare providers."
    },
    {
      icon: <Zap size={32} />,
      title: "Instant Results",
      description: "Get immediate analysis results and detailed information about detected skin conditions in seconds."
    },
    {
      icon: <Award size={32} />,
      title: "Educational Content",
      description: "Learn about skin health through our interactive quiz system and comprehensive educational resources."
    }
  ];

  const team = [
    {
      name: "Rajarshi Chakraborty",
      role: "Full stack developer, Data integration expert",
      description: "RC"
    },
    {
      name: "Ankan Ghosh",
      role: "Backend developer",
      description: "AG"
    },
    {
      name: "Aitri Basak",
      role: "Data engineer",
      description: "AB"
    },
    {
      name: "Soumyadeep Banerjee",
      role: "SKIN-E assistant designer and data engineer",
      description: "SB"
    }
  ];

  return (
    <div className="about-container">
      <div className="about-hero">
        <div className="hero-content">
          <h1>About SKIN-E</h1>
          <p className="hero-subtitle">
            Revolutionizing skin health with AI-powered diagnosis and personalized care recommendations
          </p>
          <div className="hero-stats">
            <div className="stat">
              <span className="stat-number">95%</span>
              <span className="stat-label">Accuracy Rate</span>
            </div>
            <div className="stat">
              <span className="stat-number">10K+</span>
              <span className="stat-label">Users Helped</span>
            </div>
            <div className="stat">
              <span className="stat-number">50+</span>
              <span className="stat-label">Conditions Detected</span>
            </div>
          </div>
        </div>
      </div>

      <div className="about-content">
        <section className="mission-section">
          <div className="container">
            <h2>Our Mission</h2>
            <p className="mission-text">
              At SKIN-E, we believe everyone deserves access to quality skin health information. 
              Our mission is to democratize dermatological knowledge through cutting-edge AI technology, 
              making preliminary skin condition assessment accessible, accurate, and educational for everyone.
            </p>
          </div>
        </section>

        <section className="features-section">
          <div className="container">
            <h2>Why Choose SKIN-E?</h2>
            <div className="features-grid">
              {features.map((feature, index) => (
                <div key={index} className="feature-card">
                  <div className="feature-icon">{feature.icon}</div>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="how-it-works">
          <div className="container">
            <h2>How It Works</h2>
            <div className="steps-container">
              <div className="step">
                <div className="step-number">1</div>
                <h3>Upload or Capture</h3>
                <p>Take a photo of your skin condition or upload an existing image from your device.</p>
              </div>
              <div className="step">
                <div className="step-number">2</div>
                <h3>AI Analysis</h3>
                <p>Our advanced AI analyzes your image using trained dermatological models.</p>
              </div>
              <div className="step">
                <div className="step-number">3</div>
                <h3>Get Results</h3>
                <p>Receive detailed information about potential conditions, treatments, and care instructions.</p>
              </div>
              <div className="step">
                <div className="step-number">4</div>
                <h3>Chat with SKin-E</h3>
                <p>Ask our AI assistant any questions about skin health and get personalized advice.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="team-section">
          <div className="container">
            <h2>Meet Our Team</h2>
            <div className="team-grid">
              {team.map((member, index) => (
                <div key={index} className="team-card">
                  <div className="team-avatar">
                    {member.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <h3>{member.name}</h3>
                  <p className="team-role">{member.role}</p>
                  <p className="team-description">{member.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="disclaimer-section">
          <div className="container">
            <div className="disclaimer-card">
              <h2>Important Disclaimer</h2>
              <p>
                SKIN-E is designed to provide educational information and preliminary assessments only. 
                Our AI analysis should never replace professional medical advice, diagnosis, or treatment. 
                Always consult with qualified healthcare providers for proper medical care and diagnosis.
              </p>
              <p>
                If you have serious skin concerns, persistent symptoms, or emergency conditions, 
                please seek immediate medical attention from a licensed dermatologist or healthcare professional.
              </p>
            </div>
          </div>
        </section>

        <section className="cta-section">
          <div className="container">
            <div className="cta-content">
              <h2>Ready to Start Your Skin Health Journey?</h2>
              <p>Join thousands of users who trust SKIN-E for their skin health insights.</p>
              <div className="cta-buttons">
                <a href="/" className="btn btn-primary">
                  Try SKIN-E Now
                </a>
                <a href="/register" className="btn btn-secondary">
                  Create Account
                </a>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default About;
