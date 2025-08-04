import React, { useState, useRef, useCallback } from 'react';
import { useAuth } from '../../controllers/AuthController';
import FloatingChat from '../FloatingChat/FloatingChat';
import AnalysisResults from '../AnalysisResults/AnalysisResults';
import NearbyServices from '../NearbyServices/NearbyServices';
import ApiService from '../../services/ApiService';
import { Camera, Upload, Scan } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import Webcam from 'react-webcam';
import toast from 'react-hot-toast';

const Dashboard = ({ currentView, setCurrentView }) => {

  const [analysisResult, setAnalysisResult] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  const [capturedImage, setCapturedImage] = useState(null);
  const [showCamera, setShowCamera] = useState(false);
  const webcamRef = useRef(null);

  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file) {
      await handleImageUpload(file);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.bmp', '.webp']
    },
    multiple: false
  });

  const handleImageUpload = async (file) => {
    try {
      setIsAnalyzing(true);
      setAnalysisResult(null);
      
      // Create image preview from uploaded file
      const reader = new FileReader();
      reader.onloadend = () => {
        setCapturedImage(reader.result); // This will be a data URL for preview
      };
      reader.readAsDataURL(file);
      
      const result = await ApiService.uploadImage(file);
      
      if (result.success) {
        setAnalysisResult(result.analysis);
        toast.success('Image analyzed successfully!');
      } else {
        toast.error('Failed to analyze image');
      }
    } catch (error) {
      console.error('Upload error:', error);
      toast.error(error.message || 'Failed to upload image');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleImageAnalysis = async (imageData) => {
    try {
      setIsAnalyzing(true);
      setAnalysisResult(null);
      
      const result = await ApiService.analyzeImage(imageData);
      
      if (result.success) {
        setAnalysisResult(result.analysis);
        toast.success('Image analyzed successfully!');
      } else {
        toast.error('Failed to analyze image');
      }
    } catch (error) {
      console.error('Analysis error:', error);
      toast.error(error.message || 'Failed to analyze image');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const capturePhoto = useCallback(() => {
    const imageSrc = webcamRef.current.getScreenshot();
    if (imageSrc) {
      setCapturedImage(imageSrc);
      setShowCamera(false);
      handleImageAnalysis(imageSrc);
    }
  }, [webcamRef]);

  const retakePhoto = () => {
    setCapturedImage(null);
    setShowCamera(true);
    setAnalysisResult(null);
  };

  return (
    <div className="dashboard">
      <div className="left-panel">
        <div className="panel-header">
          <h2>Skin Disease AI Diagnosis</h2>
          <p>Upload or capture an image for AI-powered skin condition analysis</p>
        </div>

        {/* Image Upload Section */}
        <div className="upload-section" {...getRootProps()}>
          <input {...getInputProps()} />
          <div className="upload-content">
            <Upload className="upload-icon" size={48} />
            <h3>Upload Skin Image</h3>
            <p>
              {isDragActive
                ? "Drop the image here..."
                : "Drag & drop an image here, or click to select"}
            </p>
            <div className="upload-buttons">
              <button className="btn btn-primary">
                <Upload size={16} />
                Choose File
              </button>
              <button 
                className="btn btn-secondary"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowCamera(true);
                }}
              >
                <Camera size={16} />
                Take Photo
              </button>
            </div>
          </div>
        </div>

        {/* Camera Section */}
        {showCamera && (
          <div className="camera-section">
            <h3>Capture Photo</h3>
            <div className="camera-preview">
              <Webcam
                audio={false}
                ref={webcamRef}
                screenshotFormat="image/jpeg"
                width="100%"
                videoConstraints={{
                  width: 640,
                  height: 480,
                  facingMode: "user"
                }}
              />
            </div>
            <div className="camera-controls">
              <button className="btn btn-primary" onClick={capturePhoto}>
                <Camera size={16} />
                Capture
              </button>
              <button 
                className="btn btn-secondary" 
                onClick={() => setShowCamera(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Captured Image Preview */}
        {capturedImage && !showCamera && (
          <div className="image-preview">
            <h3>Captured Image</h3>
            <img src={capturedImage} alt="Captured" style={{ maxWidth: '200px', maxHeight: '200px', width: 'auto', height: 'auto', borderRadius: '8px' }} />
            <div className="image-controls">
              <button className="btn btn-secondary" onClick={retakePhoto}>
                <Camera size={16} />
                Retake
              </button>
            </div>
          </div>
        )}

        {/* Loading State */}
        {isAnalyzing && (
          <div className="analysis-loading">
            <div className="loading">
              <Scan className="pulse" size={48} />
            </div>
            <h3>Analyzing Image...</h3>
            <p>Our AI is examining your image for skin conditions</p>
          </div>
        )}

        {/* Analysis Results moved to right panel */}
      </div>

      <div className="right-panel">
  {currentView === 'analysis' ? (
    <>
      <div className="panel-header">
        <div className="panel-header-content">
          <h2>Analysis Results</h2>
          <p>AI-powered skin condition analysis and recommendations</p>
        </div>
      </div>
      <div className="results-scrollable">
        {analysisResult && !isAnalyzing && (
          <div className="results-container animated">
            <AnalysisResults result={analysisResult} />
          </div>
        )}
        {!analysisResult && !isAnalyzing && (
          <div className="no-results">
            <Scan size={64} className="no-results-icon" />
            <h3>No Analysis Yet</h3>
            <p>Upload or capture an image to see AI analysis results here</p>
          </div>
        )}
      </div>
    </>
  ) : (
    <NearbyServices onBack={() => setCurrentView('analysis')} />
  )}
</div>
      
      {/* Floating Chat Assistant */}
      <FloatingChat />
    </div>
  );
};

export default Dashboard;
