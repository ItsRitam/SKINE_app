import React, { useState, useEffect } from 'react';
import ApiService from '../../services/ApiService';
import toast from 'react-hot-toast';
import { MapPin, Building, Pill, ArrowLeft } from 'lucide-react';
import './NearbyServices.css';

const NearbyServices = ({ onBack }) => {
  const [locations, setLocations] = useState({ hospitals: [], pharmacies: [] });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchNearbyPlaces = () => {
      if (!navigator.geolocation) {
        setError('Geolocation is not supported by your browser.');
        setIsLoading(false);
        toast.error('Geolocation is not supported.');
        return;
      }

      toast.loading('Getting your location...');
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            toast.dismiss();
            toast.loading('Finding nearby places...');
            const { latitude, longitude } = position.coords;
            const results = await ApiService.findNearbyPlaces(latitude, longitude);
            setLocations(results);
            toast.dismiss();
            toast.success('Found nearby places!');
          } catch (err) {
            toast.dismiss();
            setError('Could not fetch nearby locations.');
            toast.error('Could not fetch nearby locations.');
          } finally {
            setIsLoading(false);
          }
        },
        (geoError) => {
          console.error('Geolocation Error:', geoError);
          let message = 'Unable to retrieve your location. Please enable location services.';
          switch (geoError.code) {
            case geoError.PERMISSION_DENIED:
              message = 'Location permission denied. Please enable it in your browser settings.';
              break;
            case geoError.POSITION_UNAVAILABLE:
              message = 'Location information is unavailable. Please check your network connection.';
              break;
            case geoError.TIMEOUT:
              message = 'The request to get user location timed out.';
              break;
          }
          setError(message);
          toast.error(message);
          setIsLoading(false);
        }
      );
    };

    fetchNearbyPlaces();
  }, []);

  const renderLocation = (loc, type) => (
    <div key={loc.place_id} className="location-item">
      <div className="location-icon">
        {type === 'hospital' ? <Building size={24} /> : <Pill size={24} />}
      </div>
      <div className="location-details">
        <h5>{loc.display_name.split(',')[0]}</h5>
        <p>{loc.display_name}</p>
        <a
          href={`https://www.google.com/maps?q=${loc.lat},${loc.lon}`}
          target="_blank"
          rel="noopener noreferrer"
          className="map-link"
        >
          View on Map
        </a>
      </div>
    </div>
  );

  return (
    <div className="nearby-services-container">
      <div className="nearby-header">
        <button onClick={onBack} className="btn-back">
          <ArrowLeft size={16} /> Back
        </button>
        <h4>Nearby Hospitals & Pharmacies</h4>
      </div>

      {isLoading && <div className="loading-services"><p>Loading...</p></div>}
      {error && <div className="error-message"><p>{error}</p></div>}

      {!isLoading && !error && (
        <div className="locations-list">
          <h5>Hospitals</h5>
          {locations.hospitals?.length > 0 ? (
            locations.hospitals.map(loc => renderLocation(loc, 'hospital'))
          ) : (
            <p>No hospitals found nearby.</p>
          )}
          <hr />
          <h5>Pharmacies</h5>
          {locations.pharmacies?.length > 0 ? (
            locations.pharmacies.map(loc => renderLocation(loc, 'pharmacy'))
          ) : (
            <p>No pharmacies found nearby.</p>
          )}
        </div>
      )}
    </div>
  );
};

export default NearbyServices;
