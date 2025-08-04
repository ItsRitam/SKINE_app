import React from 'react';
import { AlertCircle, CheckCircle, Info, Heart, Shield, Lightbulb } from 'lucide-react';
import './AnalysisResults.css';

const AnalysisResults = ({ result }) => {
  if (!result) return null;

  if (result.error) {
    return (
      <div className="analysis-results error-card">
        <h3>Analysis Error</h3>
        <p><strong>Details:</strong> {result.error}</p>
        <p>This could be due to an invalid API key, network issues, or a problem with the image format. Please check your setup and try again.</p>
      </div>
    );
  }

  const getConfidenceBadge = (confidence) => {
    if (confidence >= 0.8) return { class: 'confidence-high', text: 'High Confidence' };
    if (confidence >= 0.6) return { class: 'confidence-medium', text: 'Medium Confidence' };
    return { class: 'confidence-low', text: 'Low Confidence' };
  };

  const getSeverityIcon = (severity) => {
    switch (severity?.toLowerCase()) {
      case 'severe':
        return <AlertCircle className="severity-icon severe" size={20} />;
      case 'moderate':
        return <Info className="severity-icon moderate" size={20} />;
      case 'mild':
        return <CheckCircle className="severity-icon mild" size={20} />;
      default:
        return <Info className="severity-icon" size={20} />;
    }
  };

  const confidenceBadge = getConfidenceBadge(result.confidence);

  return (
    <div className="analysis-results fade-in">
      <div className="results-header">
        <h3>Analysis Results</h3>
        <span className={`confidence-badge ${confidenceBadge.class}`}>
          {confidenceBadge.text} ({Math.round(result.confidence * 100)}%)
        </span>
      </div>

      <div className="disease-info">
        <div className="info-card primary">
          <div className="card-header">
            {getSeverityIcon(result.severity)}
            <h4>Detected Condition</h4>
          </div>
          <h5 className="disease-name">{result.disease_name}</h5>
          <p className="severity">Severity: <span className={`severity-text ${result.severity?.toLowerCase()}`}>{result.severity}</span></p>
        </div>

        <div className="info-card">
          <div className="card-header">
            <Info size={16} />
            <h4>Cause</h4>
          </div>
          <p>{result.cause}</p>
        </div>

        {result.symptoms && result.symptoms.length > 0 && (
          <div className="info-card">
            <div className="card-header">
              <AlertCircle size={16} />
              <h4>Symptoms</h4>
            </div>
            <ul>
              {result.symptoms.map((symptom, index) => (
                <li key={index}>{symptom}</li>
              ))}
            </ul>
          </div>
        )}

        {result.treatments && result.treatments.length > 0 && (
          <div className="info-card">
            <div className="card-header">
              <Heart size={16} />
              <h4>Treatments</h4>
            </div>
            <ul>
              {result.treatments.map((treatment, index) => (
                <li key={index}>{treatment}</li>
              ))}
            </ul>
          </div>
        )}

        {result.care_instructions && result.care_instructions.length > 0 && (
          <div className="info-card">
            <div className="card-header">
              <Shield size={16} />
              <h4>Care Instructions</h4>
            </div>
            <ul>
              {result.care_instructions.map((instruction, index) => (
                <li key={index}>{instruction}</li>
              ))}
            </ul>
          </div>
        )}

        {result.prevention_tips && result.prevention_tips.length > 0 && (
          <div className="info-card">
            <div className="card-header">
              <Lightbulb size={16} />
              <h4>Prevention Tips</h4>
            </div>
            <ul>
              {result.prevention_tips.map((tip, index) => (
                <li key={index}>{tip}</li>
              ))}
            </ul>
          </div>
        )}

        {result.when_to_see_doctor && (
          <div className="info-card warning">
            <div className="card-header">
              <AlertCircle size={16} />
              <h4>When to See a Doctor</h4>
            </div>
            <p>{result.when_to_see_doctor}</p>
          </div>
        )}
      </div>

      <div className="disclaimer">
        <p>
          <strong>Disclaimer:</strong> This analysis is for informational purposes only and should not replace professional medical advice. 
          Please consult with a qualified healthcare provider for proper diagnosis and treatment.
        </p>
      </div>
    </div>
  );
};

export default AnalysisResults;
