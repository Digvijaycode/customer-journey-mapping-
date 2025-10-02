import React, { useState, useEffect } from 'react';
import API from '../api';
import SurveyResponseDetail from '../components/SurveyResponseDetail';
import SatisfactionChart from '../components/SatisfactionChart';
import './SurveyDashboard.css';

const SurveyDashboard = () => {
  const [surveys, setSurveys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedResponse, setSelectedResponse] = useState(null);
  const [responses, setResponses] = useState([]);
  const [view, setView] = useState('overview'); // 'overview' or 'responses'

  useEffect(() => {
    fetchSurveys();
  }, []);

  const fetchSurveys = async () => {
    try {
      setLoading(true);
      const response = await API.get('/surveys/responses');
      const data = response.data;
      setResponses(data);
      setSurveys(groupResponsesBySurvey(data));
    } catch (error) {
      console.error('Error fetching surveys:', error);
      setError('Failed to load surveys');
    } finally {
      setLoading(false);
    }
  };

  const deleteSurveyResponse = async (responseId) => {
    if (!window.confirm('Are you sure you want to delete this survey response? This action cannot be undone.')) {
      return;
    }

    try {
      await API.delete(`/surveys/responses/${responseId}`);
      // Refresh the data after successful deletion
      await fetchSurveys();
      alert('Survey response deleted successfully');
    } catch (error) {
      console.error('Error deleting survey response:', error);
      alert('Failed to delete survey response. Please try again.');
    }
  };

  const groupResponsesBySurvey = (responses) => {
    return responses.reduce((acc, response) => {
      if (!acc[response.surveyTitle]) {
        acc[response.surveyTitle] = {
          title: response.surveyTitle,
          responses: [],
          users: new Set(),
          isActive: true, // You might want to get this from the actual survey data
        };
      }
      acc[response.surveyTitle].responses.push(response);
      if (response.userName) {
        acc[response.surveyTitle].users.add(response.userName);
      }
      return acc;
    }, {});
  };

  const calculateMetrics = (surveyData) => {
    const responses = surveyData.responses;
    const totalResponses = responses.length;
    const completedResponses = responses.filter(r => r.isCompleted).length;

    return {
      totalResponses,
      completionRate: ((completedResponses / totalResponses) * 100).toFixed(1),
      uniqueUsers: surveyData.users.size
    };
  };

  const handleUserClick = async (response) => {
    // Try to fetch full response details from the backend (may contain questionResponses)
    try {
      setLoading(true);
      
      // Try different endpoint patterns based on backend controller structure
      let full = null;
      const endpoints = [
        `/surveys/responses/${response.id}`,      // The correct endpoint
        `/api/surveys/responses/${response.id}`,  // With extra /api (fallback)
        `/api/Surveys/responses/${response.id}`,  // Capital S (ASP.NET pattern fallback)
        `/Surveys/responses/${response.id}`,      // Capital S without /api (fallback)
        `/Surveys/${response.id}`,                // Different structure (fallback)
        `/surveys/${response.id}`                 // Different structure lowercase (fallback)
      ];
      
      for (const endpoint of endpoints) {
        try {
          const res = await API.get(endpoint);
          full = res.data;
          console.log(`Success with endpoint: ${endpoint}`, full);
          break; // Success, stop trying
        } catch (endpointErr) {
          console.log(`Endpoint ${endpoint} failed:`, endpointErr.response?.status);
          continue; // Try next endpoint
        }
      }
      
      setSelectedResponse(full || response);
    } catch (err) {
      // fallback to the provided response object
      console.warn('Could not load full response details, falling back to summary:', err);
      setSelectedResponse(response);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="dashboard-loading">Loading surveys...</div>;
  if (error) return <div className="dashboard-error">{error}</div>;

  return (
    <div className="survey-dashboard-container">
      <div className="survey-dashboard-content">
        <h1>Survey Dashboard</h1>
      
      <div className="view-toggle">
        <button 
          className={view === 'overview' ? 'active' : ''}
          onClick={() => setView('overview')}
        >
          Overview
        </button>
        <button 
          className={view === 'responses' ? 'active' : ''}
          onClick={() => setView('responses')}
        >
          All Responses
        </button>
      </div>

      {view === 'overview' ? (
        <div className="surveys-grid">
          {Object.values(surveys).map(surveyData => {
            const metrics = calculateMetrics(surveyData);
            
            return (
              <div key={surveyData.title} className="survey-card">
                <h2>{surveyData.title}</h2>
                
                <div className="metrics">
                  <div className="metric">
                    <span className="label">Total Responses</span>
                    <span className="value">{metrics.totalResponses}</span>
                  </div>
                  <div className="metric">
                    <span className="label">Unique Users</span>
                    <span className="value">{metrics.uniqueUsers}</span>
                  </div>
                  <div className="metric">
                    <span className="label">Completion Rate</span>
                    <span className="value">{metrics.completionRate}%</span>
                  </div>
                  {/* Avg. Time removed per request */}
                </div>

                <div className="status">
                  <span className={`status-indicator ${surveyData.isActive ? 'active' : 'inactive'}`}>
                    {surveyData.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <>
          <div className="responses-list">
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Survey</th>
                  <th>Completed At</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {responses.map(response => (
                  <tr key={response.id}>
                    <td>{response.userName}</td>
                    <td>{response.surveyTitle}</td>
                    <td>{new Date(response.completedAt).toLocaleDateString()}</td>
                    <td>
                      <span className={`status-badge ${response.isCompleted ? 'completed' : 'incomplete'}`}>
                        {response.isCompleted ? 'Completed' : 'Incomplete'}
                      </span>
                    </td>
                    <td>
                      <button 
                        className="view-details-btn"
                        onClick={() => handleUserClick(response)}
                      >
                        View Details
                      </button>
                      <button 
                        className="delete-btn"
                        onClick={() => deleteSurveyResponse(response.id)}
                        style={{
                          marginLeft: '10px',
                          backgroundColor: '#e74c3c',
                          color: 'white',
                          border: 'none',
                          padding: '6px 12px',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '0.9em'
                        }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {selectedResponse && (
            <div className="survey-detail-card">
              <SurveyResponseDetail 
                response={selectedResponse} 
                onClose={() => setSelectedResponse(null)} 
                isInline={true}
              />
            </div>
          )}
        </>
      )}

      {view === 'overview' && selectedResponse && (
        <SurveyResponseDetail 
          response={selectedResponse} 
          onClose={() => setSelectedResponse(null)} 
          isInline={false}
        />
      )}
      </div>
    </div>
  );
};

export default SurveyDashboard;
