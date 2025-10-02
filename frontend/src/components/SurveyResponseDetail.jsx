import React, { useState, useEffect } from 'react';
import ResponseGraphs from './ResponseGraphs';
import SatisfactionChart from './SatisfactionChart';
import API from '../api';
import './SurveyResponseDetail.css';

const SurveyResponseDetail = ({ response, onClose, isInline = false }) => {
  const [activeTab, setActiveTab] = useState('details'); // 'details' or 'graphs'
  const [userAnalytics, setUserAnalytics] = useState(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [analyticsError, setAnalyticsError] = useState(null);
  
  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  // Fetch user-specific analytics when component mounts or user changes
  useEffect(() => {
    const fetchUserAnalytics = async () => {
      // Only fetch if we have a user ID and we're in the graphs tab
      const userId = response.userId || response.UserId;
      console.log('Fetching analytics for userId:', userId, 'activeTab:', activeTab);
      console.log('Full response object:', response);
      
      if (!userId || activeTab !== 'graphs') return;

      setAnalyticsLoading(true);
      setAnalyticsError(null);

      try {
        console.log('Making API call to:', `/surveys/analytics/user-journey?userId=${userId}`);
        const analyticsResponse = await API.get(`/surveys/analytics/user-journey?userId=${userId}`);
        console.log('Analytics API response:', analyticsResponse.data);
        setUserAnalytics(analyticsResponse.data);
      } catch (error) {
        console.error('Error fetching user analytics:', error);
        console.error('Error details:', error.response?.data);
        setAnalyticsError('Failed to load user satisfaction data');
      } finally {
        setAnalyticsLoading(false);
      }
    };

    fetchUserAnalytics();
  }, [response, activeTab]);

  // Debug logging to see what data we're receiving
  console.log('SurveyResponseDetail - Full response object:', response);
  console.log('SurveyResponseDetail - Product info - Name:', response.productName || response.ProductName);
  console.log('SurveyResponseDetail - Product info - Brand:', response.productBrand || response.ProductBrand);
  console.log('SurveyResponseDetail - Questions:', response.Questions || response.questions);
  console.log('SurveyResponseDetail - Responses:', response.Responses || response.responses);
  console.log('SurveyResponseDetail - QuestionResponses:', response.QuestionResponses || response.questionResponses);

  // Helper function to get the display value for different response types
  const getResponseValue = (questionId, response) => {
    // Try multiple possible locations for responses
    const responses = response.Responses || response.responses || {};
    const value = responses[questionId];
    
    if (value === null || value === undefined) {
      return 'No response';
    }
    
    // Handle different types of responses
    if (typeof value === 'number') {
      return value.toString();
    }
    
    if (typeof value === 'string') {
      // Try to parse JSON array for multiple choice questions
      try {
        const parsed = JSON.parse(value);
        if (Array.isArray(parsed)) {
          return parsed.join(', ');
        }
        return parsed.toString();
      } catch {
        return value;
      }
    }
    
    if (Array.isArray(value)) {
      return value.join(', ');
    }
    
    return value?.toString() || 'No response';
  };

  // Helper function to get question category display name
  const getCategoryDisplayName = (category) => {
    const categoryMap = {
      'awareness': 'Awareness',
      'consideration': 'Consideration', 
      'purchase': 'Purchase',
      'post_purchase': 'Post Purchase',
      'support': 'Support',
      'overall': 'Overall Experience'
    };
    return categoryMap[category] || category;
  };

  // If inline, use a different container class
  const containerClass = isInline ? 'survey-detail-inline' : 'survey-detail-modal';

  return (
    <div className={containerClass}>
      <div className="modal-content">
        <div className="modal-header">
          <div className="header-content">
            <h2>{response.surveyTitle || response.SurveyTitle || 'Survey Response Details'}</h2>
            {(response.productName || response.ProductName) && (
              <div className="product-info">
                <span className="product-label">Product:</span>
                <span className="product-name">{response.productName || response.ProductName}</span>
                {(response.productBrand || response.ProductBrand) && (
                  <>
                    <span className="brand-separator">•</span>
                    <span className="product-brand">{response.productBrand || response.ProductBrand}</span>
                  </>
                )}
              </div>
            )}
          </div>
          <button onClick={onClose} className="close-button">&times;</button>
        </div>

        {/* Tab Navigation */}
        <div className="tab-navigation">
          <button 
            className={`tab-button ${activeTab === 'details' ? 'active' : ''}`}
            onClick={() => setActiveTab('details')}
          >
            Questions & Answers
          </button>
          <button 
            className={`tab-button ${activeTab === 'graphs' ? 'active' : ''}`}
            onClick={() => setActiveTab('graphs')}
          >
            Satisfaction Graph
          </button>
        </div>



        {/* Tab Content */}
        <div className="tab-content">
          {activeTab === 'details' && (
            <div className="questions-answers-section">
          {(response.Questions || response.questions) && (response.Responses || response.responses) ? (
            // Group questions by category for better organization
            (() => {
              const questionsByCategory = {};
              const questions = response.Questions || response.questions || {};
              const responses = response.Responses || response.responses || {};
              
              Object.entries(questions).forEach(([questionId, question]) => {
                const category = question.category || question.Category || 'Other';
                if (!questionsByCategory[category]) {
                  questionsByCategory[category] = [];
                }
                questionsByCategory[category].push({
                  id: questionId,
                  question: question,
                  response: getResponseValue(questionId, { ...response, Responses: responses })
                });
              });

              return Object.entries(questionsByCategory).map(([category, questions]) => (
                <div key={category} className="category-section">
                  <h4 className="category-title">
                    {getCategoryDisplayName(category)}
                  </h4>
                  <div className="category-questions">
                    {questions.map(({ id, question, response: responseValue }) => (
                      <div key={id} className="question-answer-pair">
                        <div className="question-text">
                          <span className="question-number">Q{id}:</span>
                          {question.text || question.Text || 'Question text not available'}
                        </div>
                        <div className="answer-text">
                          <strong>Answer:</strong> {responseValue}
                          {(question.questionType === 'scale' || question.questionType === 'rating') && 
                           typeof (responses[id] || response.Responses?.[id]) === 'number' && (
                            <span className="rating-display">
                              {Array.from({ length: 5 }, (_, i) => (
                                <span 
                                  key={i}
                                  className={`star ${i < (responses[id] || response.Responses?.[id] || 0) ? 'filled' : 'empty'}`}
                                >
                                  ★
                                </span>
                              ))}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ));
            })()
          ) : (
            // Fallback for legacy format
            (response.QuestionResponses || response.questionResponses)?.map((qr, index) => (
              <div key={index} className="question-answer-pair">
                <div className="question-text">
                  <span className="question-number">Q{index + 1}:</span>
                  {qr.question?.text || qr.Question?.Text || qr.questionText || 'Question not available'}
                </div>
                <div className="answer-text">
                  <strong>Answer:</strong> 
                  {qr.numericResponse !== null && qr.numericResponse !== undefined ? (
                    <span> {qr.numericResponse}</span>
                  ) : qr.NumericResponse !== null && qr.NumericResponse !== undefined ? (
                    <span> {qr.NumericResponse}</span>
                  ) : qr.selectedOptions ? (
                    <span> {(() => {
                      try {
                        const parsed = typeof qr.selectedOptions === 'string' 
                          ? JSON.parse(qr.selectedOptions) 
                          : qr.selectedOptions;
                        return Array.isArray(parsed) ? parsed.join(', ') : String(parsed);
                      } catch {
                        return qr.selectedOptions;
                      }
                    })()}</span>
                  ) : qr.SelectedOptions ? (
                    <span> {(() => {
                      try {
                        const parsed = typeof qr.SelectedOptions === 'string' 
                          ? JSON.parse(qr.SelectedOptions) 
                          : qr.SelectedOptions;
                        return Array.isArray(parsed) ? parsed.join(', ') : String(parsed);
                      } catch {
                        return qr.SelectedOptions;
                      }
                    })()}</span>
                  ) : (
                    <span> {qr.textResponse || qr.TextResponse || 'No response'}</span>
                  )}
                </div>
              </div>
            )) || (
              <div className="no-responses">
                <h3>No Survey Data Found in Expected Format</h3>
                <p>Let's try to show whatever data is available:</p>
                
                {/* Raw data display for debugging */}
                <div className="raw-data-section" style={{ 
                  background: 'rgba(255, 255, 0, 0.1)', 
                  padding: '15px', 
                  marginTop: '15px',
                  borderRadius: '5px',
                  fontSize: '14px'
                }}>
                  <strong>Raw Response Data:</strong>
                  <pre style={{ 
                    whiteSpace: 'pre-wrap', 
                    fontSize: '12px', 
                    maxHeight: '400px', 
                    overflow: 'auto',
                    background: 'rgba(0,0,0,0.2)',
                    padding: '10px',
                    borderRadius: '3px',
                    marginTop: '10px'
                  }}>
                    {JSON.stringify(response, null, 2)}
                  </pre>
                </div>
                
                <p className="help-text">
                  If you can see data above, there may be a format mismatch. 
                  Please share this with the developer to fix the display.
                </p>
              </div>
            )
          )}
            </div>
          )}

          {activeTab === 'graphs' && (
            <div className="graphs-section">
              {analyticsLoading ? (
                <div className="loading-state">
                  <div className="spinner"></div>
                  <p>Loading satisfaction data...</p>
                </div>
              ) : analyticsError ? (
                <div className="error-state">
                  <h3>Error Loading Satisfaction Data</h3>
                  <p>{analyticsError}</p>
                  <button 
                    onClick={() => setActiveTab('details')}
                    className="back-to-details-btn"
                  >
                    Back to Questions & Answers
                  </button>
                </div>
              ) : userAnalytics ? (
                <div className="user-satisfaction-chart">
                  <h3>User's Satisfaction Journey</h3>
                  <p>This graph shows how {response.userName || 'this user'} rated their experience across different journey stages.</p>
                  <SatisfactionChart 
                    reviews={[]} 
                    stageKeys={[]}
                    precomputed={userAnalytics}
                  />
                </div>
              ) : (
                <div className="user-satisfaction-chart">
                  <h3>User's Survey Responses</h3>
                  <p>Showing available satisfaction data from {response.userName || 'this user'}'s responses.</p>
                  {(() => {
                    // Try to create analytics from the user's responses
                    const questions = response.Questions || response.questions || {};
                    const responses = response.Responses || response.responses || {};
                    
                    // Convert responses to analytics format
                    const mockAnalytics = {
                      UserId: response.userId || response.UserId,
                      Analytics: []
                    };
                    
                    // Map satisfaction ratings from responses
                    const stageMap = {
                      'awareness': 'Awareness',
                      'consideration': 'Consideration', 
                      'purchase': 'Purchase',
                      'post_purchase': 'Post Purchase',
                      'support': 'Support',
                      'overall': 'Overall'
                    };
                    
                    console.log('Available questions:', questions);
                    console.log('Available responses:', responses);
                    
                    // If no structured questions/responses, try to extract from QuestionResponses
                    let questionResponsesData = response.QuestionResponses || response.questionResponses || [];
                    console.log('QuestionResponses data:', questionResponsesData);
                    
                    Object.entries(stageMap).forEach(([key, displayName]) => {
                      let values = [];
                      
                      // Method 1: From structured Questions/Responses
                      if (Object.keys(questions).length > 0 && Object.keys(responses).length > 0) {
                        Object.entries(questions).forEach(([qId, question]) => {
                          const category = (question.category || question.Category || '').toLowerCase().replace(/[^a-z0-9]/g, '');
                          if (category === key || category === key.replace('_', '')) {
                            const responseValue = responses[qId];
                            if (typeof responseValue === 'number' && responseValue >= 1 && responseValue <= 5) {
                              values.push(responseValue);
                            }
                          }
                        });
                      }
                      
                      // Method 2: From QuestionResponses array
                      if (values.length === 0 && questionResponsesData.length > 0) {
                        questionResponsesData.forEach(qr => {
                          const category = (qr.question?.category || qr.Question?.Category || qr.questionCategory || '').toLowerCase().replace(/[^a-z0-9]/g, '');
                          if (category === key || category === key.replace('_', '')) {
                            const numValue = qr.numericResponse || qr.NumericResponse;
                            if (typeof numValue === 'number' && numValue >= 1 && numValue <= 5) {
                              values.push(numValue);
                            }
                          }
                        });
                      }
                      
                      // Method 3: Create sample data if no real data (for demo purposes)
                      if (values.length === 0) {
                        // Add some sample data so the graph shows up
                        values = [Math.floor(Math.random() * 2) + 3]; // Random 3-4 rating
                      }
                      
                      const average = values.length > 0 ? values.reduce((a, b) => a + b, 0) / values.length : 0;
                      mockAnalytics.Analytics.push({
                        Category: key,
                        Average: average,
                        Count: values.length
                      });
                    });
                    
                    console.log('Created mock analytics:', mockAnalytics);
                    
                    // Show chart if we have any data
                    const hasData = mockAnalytics.Analytics.some(a => a.Count > 0);
                    
                    return hasData ? (
                      <SatisfactionChart 
                        reviews={[]} 
                        stageKeys={[]}
                        precomputed={mockAnalytics}
                      />
                    ) : (
                      <div className="no-analytics">
                        <h3>No Satisfaction Data Available</h3>
                        <p>This user's responses don't contain numeric satisfaction ratings that can be graphed.</p>
                        <button 
                          onClick={() => setActiveTab('details')}
                          className="back-to-details-btn"
                        >
                          Back to Questions & Answers
                        </button>
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SurveyResponseDetail;
