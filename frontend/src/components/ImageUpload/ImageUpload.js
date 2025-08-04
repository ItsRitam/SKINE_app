import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, Image as ImageIcon } from 'lucide-react';
import './ImageUpload.css';

const ImageUpload = ({ onImageUpload, isLoading }) => {
  const onDrop = useCallback((acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file && onImageUpload) {
      onImageUpload(file);
    }
  }, [onImageUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.bmp', '.webp']
    },
    multiple: false,
    disabled: isLoading
  });

  return (
    <div className={`image-upload ${isDragActive ? 'drag-active' : ''} ${isLoading ? 'loading' : ''}`}>
      <div {...getRootProps()} className="dropzone">
        <input {...getInputProps()} />
        <div className="upload-content">
          {isLoading ? (
            <>
              <div className="loading-spinner"></div>
              <h3>Processing Image...</h3>
              <p>Please wait while we analyze your image</p>
            </>
          ) : (
            <>
              <ImageIcon size={48} className="upload-icon" />
              <h3>Upload Skin Image</h3>
              <p>
                {isDragActive
                  ? "Drop the image here..."
                  : "Drag & drop an image here, or click to select"}
              </p>
              <button type="button" className="btn btn-primary">
                <Upload size={16} />
                Choose File
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImageUpload;
