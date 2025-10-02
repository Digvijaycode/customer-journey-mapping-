import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import JourneyAnalysisTable from '../components/JourneyAnalysisTable';
import SatisfactionChart from '../components/SatisfactionChart';
import API from '../api';
import './MyJourney.css';

const MyJourney = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [myReviews, setMyReviews] = useState([]);
  const [journeyAnalytics, setJourneyAnalytics] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMyJourney = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        if (!token) {
          navigate('/login');
          return;
        }

        API.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        
        const response = await API.get('/Reviews/my-reviews', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        if (response.data && response.data.length > 0) {
          setMyReviews(response.data);
        }

        // Fetch server-side journey analytics (aggregated from survey questionresponses)
        try {
          const analyticsResp = await API.get('/surveys/analytics/user-journey', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (analyticsResp.data && analyticsResp.data.analytics) {
            setJourneyAnalytics(analyticsResp.data.analytics);
          } else if (analyticsResp.data && analyticsResp.data.Analytics) {
            setJourneyAnalytics(analyticsResp.data.Analytics);
          }
        } catch (aerr) {
          console.warn('Could not fetch journey analytics:', aerr?.message || aerr);
        }
      } catch (err) {
        console.error('Error fetching journey data:', err);
        if (err.response?.status === 401) {
          localStorage.removeItem('token');
          navigate('/login');
        } else {
          setError(err.message || 'Failed to fetch journey data');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchMyJourney();
  }, [navigate]);

  if (loading) {
    return (
      <div className="my-journey-container">
        <div className="loading-spinner">Loading your journey analysis...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="my-journey-container">
        <div className="error-message">
          Error loading your journey: {error}
        </div>
      </div>
    );
  }

  return (
    <div className="my-journey-container">
      {/* Only show the Satisfaction chart on this page per request */}
      <div style={{ maxWidth: 960, margin: '0 auto', padding: '24px' }}>
        <SatisfactionChart
          reviews={myReviews}
          precomputed={typeof journeyAnalytics !== 'undefined' ? journeyAnalytics : null}
          stageKeys={[
            { key: 'Awareness', field: 'Awareness' },
            { key: 'Consideration', field: 'Consideration' },
            { key: 'Purchase', field: 'PurchaseDecision' },
            { key: 'Post Purchase', field: 'PostPurchase' },
            { key: 'Support', field: 'Support' },
            { key: 'Overall', field: 'Overall' },
          ]}
        />
      </div>
    </div>
  );
};

export default MyJourney;
