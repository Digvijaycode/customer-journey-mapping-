import React from 'react';
import '../glass-effects.css';

const JourneyAnalysisTable = ({ reviews, isAdminView = false }) => {
  const calculateStageMetrics = (reviews, stageName, keywords) => {
    const relevantReviews = reviews.filter(r => r[stageName.toLowerCase()]?.toString().toLowerCase() || '');
    const totalReviews = reviews.length;
    
    // Coverage: percentage of reviews that mention this stage
    const coverage = (relevantReviews.length / totalReviews) * 100 || 0;
    
    // Sentiment: based on ratings and positive keywords
    const sentiment = relevantReviews.reduce((acc, r) => {
      const text = r[stageName.toLowerCase()]?.toString().toLowerCase() || '';
      const hasPositiveKeywords = keywords.some(k => text.includes(k));
      return acc + ((r.rating || 0) / 5 + (hasPositiveKeywords ? 1 : 0)) / 2;
    }, 0) / (relevantReviews.length || 1) * 100;
    
    // Engagement: length and detail of responses
    const engagement = relevantReviews.reduce((acc, r) => {
      const text = r[stageName.toLowerCase()]?.toString() || '';
      return acc + Math.min(text.length / 100, 1); // normalize by 100 chars
    }, 0) / (relevantReviews.length || 1) * 100;
    
    return { coverage, sentiment, engagement };
  };

  const getTopFeedback = (reviews, stageName) => {
    const stageReviews = reviews.filter(r => r[stageName.toLowerCase()]?.toString().toLowerCase() || '');
    const commonPhrases = stageReviews.reduce((acc, r) => {
      const text = r[stageName.toLowerCase()]?.toString().toLowerCase() || '';
      const phrases = text.split(/[.!?]+/).filter(p => p.length > 10);
      phrases.forEach(p => {
        acc[p.trim()] = (acc[p.trim()] || 0) + 1;
      });
      return acc;
    }, {});
    
    return Object.entries(commonPhrases)
      .sort(([,a], [,b]) => b - a)[0]?.[0] || 'No feedback available';
  };

  const journeyStages = [
    {
      stage: "Awareness",
      color: "#3498db",
      keywords: ['social', 'youtube', 'recommend', 'friend'],
      metrics: calculateStageMetrics(reviews, 'Awareness', ['social', 'youtube', 'recommend', 'friend']),
      feedback: getTopFeedback(reviews, 'Awareness'),
      painPoints: reviews.filter(r => 
        r.awareness?.toString().toLowerCase().includes('difficult') || 
        r.awareness?.toString().toLowerCase().includes('hard')
      )[0]?.awareness || 'No major pain points identified',
      opportunities: "Optimize digital presence and referral programs"
    },
    {
      stage: "Consideration",
      color: "#e67e22",
      keywords: ['compare', 'research', 'features', 'quality'],
      metrics: calculateStageMetrics(reviews, 'Consideration', ['compare', 'research', 'features', 'quality']),
      feedback: getTopFeedback(reviews, 'Consideration'),
      painPoints: reviews.filter(r => 
        r.consideration?.toString().toLowerCase().includes('problem') || 
        r.consideration?.toString().toLowerCase().includes('issue')
      )[0]?.consideration || 'No major pain points identified',
      opportunities: "Enhance product comparison tools"
    },
    {
      stage: "Purchase",
      color: "#2ecc71",
      keywords: ['easy', 'smooth', 'quick', 'convenient'],
      metrics: calculateStageMetrics(reviews, 'Purchase', ['easy', 'smooth', 'quick', 'convenient']),
      feedback: getTopFeedback(reviews, 'Purchase'),
      painPoints: reviews.filter(r => 
        r.purchaseDecision?.toString().toLowerCase().includes('difficult') || 
        r.purchaseDecision?.toString().toLowerCase().includes('problem')
      )[0]?.purchaseDecision || 'No major pain points identified',
      opportunities: "Streamline checkout process"
    },
    {
      stage: "Post Purchase",
      color: "#9b59b6",
      keywords: ['satisfied', 'happy', 'great', 'excellent'],
      metrics: calculateStageMetrics(reviews, 'PostPurchase', ['satisfied', 'happy', 'great', 'excellent']),
      feedback: getTopFeedback(reviews, 'PostPurchase'),
      painPoints: reviews.filter(r => 
        r.postPurchase?.toString().toLowerCase().includes('issue') || 
        r.postPurchase?.toString().toLowerCase().includes('problem')
      )[0]?.postPurchase || 'No major pain points identified',
      opportunities: "Improve after-sales support"
    },
    {
      stage: "Support",
      color: "#e74c3c",
      keywords: ['helpful', 'quick', 'resolved', 'support'],
      metrics: calculateStageMetrics(reviews, 'Support', ['helpful', 'quick', 'resolved', 'support']),
      feedback: getTopFeedback(reviews, 'Support'),
      painPoints: reviews.filter(r => 
        r.postPurchase?.toString().toLowerCase().includes('delay') || 
        r.postPurchase?.toString().toLowerCase().includes('slow')
      )[0]?.postPurchase || 'No major pain points identified',
      opportunities: "Enhance support response time"
    },
    {
      stage: "Overall",
      color: "#34495e",
      keywords: [],
      metrics: calculateStageMetrics(reviews, 'Overall', []),
      feedback: 'Overall product satisfaction summary',
      painPoints: '',
      opportunities: ''
    }
  ];

  return (
    <div className="dashboard-card customer-journey-table">
      <h2>{isAdminView ? "Customer Journey Analysis" : "My Journey Analysis"}</h2>
      <p>{isAdminView 
        ? "Detailed analysis of customer feedback and opportunities across journey stages"
        : "Analysis of your product journey and experience"}</p>
      <div className="journey-table-container">
        <table className="glass-table journey-glass-table">
          <thead>
            <tr>
              <th>Stage</th>
              <th>Feedback</th>
              {isAdminView && <th>Pain Points</th>}
              {isAdminView && <th>Opportunities</th>}
            </tr>
          </thead>
          <tbody>
            {journeyStages.map(stage => (
              <tr key={stage.stage} className="journey-glass-cell">
                <td className="stage-column">
                  <div className="stage-indicator journey-stage-indicator">
                    <span 
                      className="color-dot" 
                      style={{ backgroundColor: stage.color }}
                    ></span>
                    {stage.stage}
                  </div>
                </td>
                <td>{stage.feedback}</td>
                {isAdminView && <td className="pain-points">{stage.painPoints}</td>}
                {isAdminView && <td className="opportunities">{stage.opportunities}</td>}
              </tr>
            ))}
          </tbody>
        </table>

        <div className="stage-metrics-grid">
          {journeyStages.map(stage => (
            <div key={stage.stage} className="stage-metric-card glass-card">
              <div className="stage-header" style={{ color: stage.color }}>
                <span className="color-dot" style={{ backgroundColor: stage.color }}></span>
                {stage.stage}
              </div>
              <div className="metric-bars">
                <div className="metric-bar">
                  <div className="bar-label">Coverage</div>
                  <div className="bar-container">
                    <div 
                      className="bar-fill" 
                      style={{ 
                        width: `${stage.metrics.coverage}%`,
                        backgroundColor: `${stage.color}33`
                      }}
                    ></div>
                  </div>
                </div>
                <div className="metric-bar">
                  <div className="bar-label">Sentiment</div>
                  <div className="bar-container">
                    <div 
                      className="bar-fill" 
                      style={{ 
                        width: `${stage.metrics.sentiment}%`,
                        backgroundColor: `${stage.color}33`
                      }}
                    ></div>
                  </div>
                </div>
                <div className="metric-bar">
                  <div className="bar-label">Engagement</div>
                  <div className="bar-container">
                    <div 
                      className="bar-fill" 
                      style={{ 
                        width: `${stage.metrics.engagement}%`,
                        backgroundColor: `${stage.color}33`
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default JourneyAnalysisTable;
