import React, { useState, useEffect } from 'react';
import ApiService from '../../services/ApiService';
import { toast } from 'react-hot-toast';
import { ChevronDown, ChevronUp, Loader } from 'lucide-react';
import './History.css';

const HistoryItem = ({ item }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const { analysis_result, image_base64, timestamp } = item;

  return (
    <div className="history-item">
      <div className="history-item-header" onClick={() => setIsExpanded(!isExpanded)}>
        <img src={image_base64} alt="Analyzed" className="history-item-thumbnail" />
        <div className="history-item-summary">
          <span className="history-item-disease">{analysis_result.disease_name}</span>
          <span className="history-item-date">{new Date(timestamp).toLocaleString()}</span>
        </div>
        <div className="history-item-toggle">
          {isExpanded ? <ChevronUp /> : <ChevronDown />}
        </div>
      </div>
      {isExpanded && (
        <div className="history-item-details">
          <h4>Analysis Details</h4>
          <p><strong>Confidence:</strong> {(analysis_result.confidence * 100).toFixed(2)}%</p>
          <p><strong>Severity:</strong> {analysis_result.severity}</p>
          <p><strong>Cause:</strong> {analysis_result.cause}</p>
          <p><strong>Symptoms:</strong></p>
          <ul>
            {analysis_result.symptoms.map((s, i) => <li key={i}>{s}</li>)}
          </ul>
          <p><strong>Treatments:</strong></p>
          <ul>
            {analysis_result.treatments.map((t, i) => <li key={i}>{t}</li>)}
          </ul>
        </div>
      )}
    </div>
  );
};

const History = () => {
  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setIsLoading(true);
        const response = await ApiService.getAnalysisHistory();
        if (response.success) {
          setHistory(response.history);
        } else {
          throw new Error(response.error || 'Failed to fetch history.');
        }
      } catch (err) {
        setError(err.message);
        toast.error(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchHistory();
  }, []);

  if (isLoading) {
    return (
      <div className="history-container loading-state">
        <Loader className="spinner" size={48} />
        <p>Loading history...</p>
      </div>
    );
  }

  if (error) {
    return <div className="history-container error-state"><p>Error: {error}</p></div>;
  }

  return (
    <div className="history-container">
      <div className="history-card">
        <h1>Analysis History</h1>
        {history.length > 0 ? (
          <div className="history-list">
            {history.map(item => (
              <HistoryItem key={item.record_id} item={item} />
            ))}
          </div>
        ) : (
          <p className="empty-history-message">You have no analysis history yet.</p>
        )}
      </div>
    </div>
  );
};

export default History;
