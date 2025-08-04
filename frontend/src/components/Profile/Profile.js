import React, { useState, useEffect } from 'react';
import { useAuth } from '../../controllers/AuthController';
import ApiService from '../../services/ApiService';
import { toast } from 'react-hot-toast';
import { Camera } from 'lucide-react';
import './Profile.css';

const Profile = () => {
  const { user, setUser } = useAuth(); // Assuming setUser updates the auth context
  const [displayName, setDisplayName] = useState('');
  const [photoURL, setPhotoURL] = useState('');
  const [newPhotoFile, setNewPhotoFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName || '');
      setPhotoURL(user.photoURL || '');
    }
  }, [user]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setNewPhotoFile(file);
      setPhotoURL(URL.createObjectURL(file)); // Show preview
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    if (!user) return;

    setIsLoading(true);
    try {
      let updatedPhotoURL = user.photoURL;

      if (newPhotoFile) {
        // This assumes uploadImage is a generic uploader.
        // In a real app, this might be a separate 'uploadProfileImage' service.
        const uploadResponse = await ApiService.uploadProfilePhoto(newPhotoFile, user.uid);
        if (uploadResponse.success) {
          updatedPhotoURL = uploadResponse.photo_url;
        } else {
          throw new Error('Failed to upload new profile picture.');
        }
      }

      const updates = {};
      if (displayName !== user.displayName) {
        updates.displayName = displayName;
      }
      if (updatedPhotoURL !== user.photoURL) {
        updates.photoURL = updatedPhotoURL;
      }

      if (Object.keys(updates).length > 0) {
        await ApiService.updateProfile(user.uid, updates);
        setUser(prevUser => ({ ...prevUser, ...updates })); // Update local auth state
        toast.success('Profile updated successfully!');
      } else {
        toast('No changes to save.');
      }
    } catch (error) {
      console.error('Profile update error:', error);
      toast.error(error.message || 'Failed to update profile.');
      // Revert preview if upload failed
      setPhotoURL(user.photoURL || '');
    } finally {
      setIsLoading(false);
      setNewPhotoFile(null);
    }
  };

  if (!user) {
    return <div className="profile-container"><p>Loading profile...</p></div>;
  }

  return (
    <div className="profile-container">
      <div className="profile-card">
        <form onSubmit={handleProfileUpdate}>
          <div className="profile-header">
            <div className="profile-avatar-wrapper">
              <img 
                src={photoURL || 'https://via.placeholder.com/150'} 
                alt="Profile" 
                className="profile-avatar" 
              />
              <label htmlFor="photo-upload" className="avatar-edit-button">
                <Camera size={20} />
                <input 
                  id="photo-upload" 
                  type="file" 
                  accept="image/*" 
                  onChange={handleFileChange} 
                  disabled={isLoading}
                />
              </label>
            </div>
            <h2>{user.displayName || 'Set Your Name'}</h2>
            <p className="profile-email">{user.email}</p>
          </div>

          <div className="profile-body">
            <div className="form-group">
              <label htmlFor="displayName">Display Name</label>
              <input
                id="displayName"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Enter your display name"
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="profile-footer">
            <button type="submit" className="btn btn-primary" disabled={isLoading}>
              {isLoading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Profile;
