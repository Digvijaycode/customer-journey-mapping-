import React, { useEffect, useState } from 'react';
import API from '../api';
import './AnalyticsChart.css';

const AnalyticsChart = () => {
    const [analyticsData, setAnalyticsData] = useState({
        awareness: { count: 0, change: 0 },
        consideration: { count: 0, change: 0 },
        purchase: { count: 0, change: 0 },
        postPurchase: { count: 0, change: 0 },
            overall: { count: 0, change: 0 }
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                setLoading(true);
                setError(null);
                // Fetch reviews to calculate journey stats
                const response = await API.get('/Reviews');
                const reviews = response.data;
                
                // Calculate stats from reviews
                const stats = {
                    awareness: { 
                        count: reviews.filter(r => r.awareness).length,
                        change: 0 
                    },
                    consideration: { 
                        count: reviews.filter(r => r.consideration).length,
                        change: 0 
                    },
                    purchase: { 
                        count: reviews.filter(r => r.purchaseDecision).length,
                        change: 0 
                    },
                    postPurchase: { 
                        count: reviews.filter(r => r.postPurchase).length,
                        change: 0 
                    },
                    overall: { 
                        count: reviews.filter(r => r.overall || r.loyalty).length,
                        change: 0 
                    }
                };
                
                setAnalyticsData(stats);
            } catch (error) {
                console.error('Error fetching analytics:', error);
                setError(error.message || 'Failed to fetch analytics data');
            } finally {
                setLoading(false);
            }
        };
        
        fetchAnalytics();

        // Refresh every minute
        const interval = setInterval(fetchAnalytics, 60000);
        return () => clearInterval(interval);
    }, []);

    if (loading) {
        return <div className="loading-message">Loading analytics data...</div>;
    }

    if (error) {
        return (
            <div className="error-message">
                {error}
                <button onClick={() => window.location.reload()} className="retry-button">
                    Retry
                </button>
            </div>
        );
    }

    const stages = [
        { key: 'awareness', name: 'Awareness', color: '#3498db' },
        { key: 'consideration', name: 'Consideration', color: '#e67e22' },
        { key: 'purchase', name: 'Purchase', color: '#2ecc71' },
        { key: 'postPurchase', name: 'Post Purchase', color: '#9b59b6' },
        { key: 'overall', name: 'Overall', color: '#e74c3c' }
    ];

    return (
        <div className="analytics-container">
            <h3>Customer Journey Analytics</h3>
            <div className="analytics-grid">
                {stages.map(stage => (
                    <div key={stage.key} className="analytics-card glass-card" style={{ borderTop: `3px solid ${stage.color}` }}>
                        <h4>{stage.name}</h4>
                        <p className="analytics-value">{analyticsData[stage.key]?.count || 0}</p>
                        {analyticsData[stage.key]?.change !== 0 && (
                            <p className={`change-indicator ${analyticsData[stage.key]?.change > 0 ? 'positive' : 'negative'}`}>
                                {analyticsData[stage.key]?.change > 0 ? '↑' : '↓'} {Math.abs(analyticsData[stage.key]?.change)}%
                            </p>
                        )}
                        <div className="stage-details">
                            <p>Customer feedback for this stage</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default AnalyticsChart;
