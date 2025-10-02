import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api';
import SurveyResponseDetail from '../components/SurveyResponseDetail';
import './UserSurveys.css';

const UserSurveys = () => {
  const [surveyResponses, setSurveyResponses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedResponse, setSelectedResponse] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchUserSurveys();
  }, []);

  const fetchUserSurveys = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      API.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      const response = await API.get('/surveys/responses/user', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('User survey responses:', response.data);
      setSurveyResponses(response.data || []);
    } catch (error) {
      console.error('Error fetching user surveys:', error);
      if (error.response?.status === 401) {
        navigate('/login');
      } else {
        setError('Failed to load your survey responses. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString();
  };

  const getCompletionPercentage = (response) => {
    if (!response.Responses || !response.Questions) return 0;
    const totalQuestions = Object.keys(response.Questions).length;
    const answeredQuestions = Object.keys(response.Responses).length;
    return totalQuestions > 0 ? Math.round((answeredQuestions / totalQuestions) * 100) : 0;
  };

  const handleViewDetails = (response) => {
    setSelectedResponse(response);
  };

  const handleCloseDetails = () => {
    setSelectedResponse(null);
  };

  if (loading) {
    return (
      <div className="user-surveys-container">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading your surveys...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="user-surveys-container">
        <div className="error-state">
          <h2>Error Loading Surveys</h2>
          <p>{error}</p>
          <button onClick={fetchUserSurveys} className="retry-btn">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="user-surveys-container">
      <div className="user-surveys-header">
        <h1>Your Surveys</h1>
        <p className="surveys-subtitle">
          View all the surveys you've completed and track your responses
        </p>
      </div>

      {selectedResponse ? (
        <div className="survey-detail-view">
          <button 
            className="back-btn"
            onClick={handleCloseDetails}
          >
            ← Back to Your Surveys
          </button>
          <SurveyResponseDetail 
            response={selectedResponse} 
            onClose={handleCloseDetails}
            isInline={true}
          />
        </div>
      ) : (
        <div className="surveys-content">
          {surveyResponses.length === 0 ? (
            <div className="no-surveys">
              <div className="no-surveys-icon">📋</div>
              <h3>No Surveys Yet</h3>
              <p>
                You haven't completed any surveys yet. Start by taking a survey for one of our products!
              </p>
              <button 
                className="take-survey-btn"
                onClick={() => navigate('/products')}
              >
                Browse Products & Take Survey
              </button>
            </div>
          ) : (
            <div className="surveys-grid">
              {surveyResponses.map((response, index) => {
                const completionPercentage = getCompletionPercentage(response);
                
                return (
                  <div key={response.Id || index} className="survey-response-card">
                    <div className="survey-card-header">
                      <h3 className="survey-title">{response.SurveyTitle}</h3>
                      <div className="completion-badge">
                        <span className={`completion-status ${response.IsCompleted ? 'completed' : 'incomplete'}`}>
                          {response.IsCompleted ? '✓ Completed' : '⏳ In Progress'}
                        </span>
                      </div>
                    </div>

                    <div className="survey-meta">
                      {response.ProductName && (
                        <div className="meta-item">
                          <span className="meta-label">Product:</span>
                          <span className="meta-value">{response.ProductName}</span>
                        </div>
                      )}
                      <div className="meta-item">
                        <span className="meta-label">Started:</span>
                        <span className="meta-value">{formatDateTime(response.StartedAt)}</span>
                      </div>
                      {response.CompletedAt && (
                        <div className="meta-item">
                          <span className="meta-label">Completed:</span>
                          <span className="meta-value">{formatDateTime(response.CompletedAt)}</span>
                        </div>
                      )}
                    </div>

                    <div className="survey-actions">
                      <button 
                        className="view-details-btn"
                        onClick={() => handleViewDetails(response)}
                      >
                        View Complete Responses
                      </button>
                      {!response.IsCompleted && (
                        <button 
                          className="continue-btn"
                          onClick={() => navigate('/survey')}
                        >
                          Continue Survey
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default UserSurveys;