import React, { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import API from '../api';
import './ProductAnalysis.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const ProductAnalysis = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [brandSatisfactionData, setBrandSatisfactionData] = useState([]);
  const [selectedMetric, setSelectedMetric] = useState('overall');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('Fetching brand analytics from:', '/surveys/analytics/brands');
      
      // Fetch brand analytics data directly from optimized endpoint
      const brandAnalyticsResponse = await API.get('/surveys/analytics/brands');
      console.log('Brand analytics response:', brandAnalyticsResponse);
      
      const brandData = brandAnalyticsResponse.data || [];
      console.log('Brand data:', brandData);
      
      setBrandSatisfactionData(brandData);

    } catch (err) {
      console.error('Error fetching data:', err);
      console.error('Error response:', err.response);
      console.error('Error status:', err.response?.status);
      console.error('Error data:', err.response?.data);
      
      if (err.response?.status === 404) {
        setError('Analytics endpoint not found. Please ensure the backend is running and the endpoint exists.');
      } else if (err.response?.status === 500) {
        setError('Server error occurred while fetching analytics data.');
      } else if (err.code === 'NETWORK_ERROR' || err.message.includes('Network Error')) {
        setError('Unable to connect to the backend server. Please check if the backend is running on http://localhost:5276');
      } else {
        setError(`Failed to load product analysis data: ${err.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const getChartData = () => {
    const labels = brandSatisfactionData.map(brand => brand.brand);
    const data = brandSatisfactionData.map(brand => brand.satisfaction[selectedMetric] || 0);

    return {
      labels,
      datasets: [
        {
          label: `Customer Satisfaction (${selectedMetric.replace('_', ' ').toUpperCase()})`,
          data,
          backgroundColor: [
            'rgba(54, 162, 235, 0.8)',
            'rgba(255, 99, 132, 0.8)',
            'rgba(255, 205, 86, 0.8)',
            'rgba(75, 192, 192, 0.8)',
            'rgba(153, 102, 255, 0.8)',
            'rgba(255, 159, 64, 0.8)',
          ],
          borderColor: [
            'rgba(54, 162, 235, 1)',
            'rgba(255, 99, 132, 1)',
            'rgba(255, 205, 86, 1)',
            'rgba(75, 192, 192, 1)',
            'rgba(153, 102, 255, 1)',
            'rgba(255, 159, 64, 1)',
          ],
          borderWidth: 2,
        },
      ],
    };
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: `Customer Satisfaction by Brand - ${selectedMetric.replace('_', ' ').toUpperCase()} Category`,
        font: {
          size: 18,
          weight: 'bold'
        }
      },
      tooltip: {
        callbacks: {
          afterLabel: function(context) {
            const brandIndex = context.dataIndex;
            const responseCount = brandSatisfactionData[brandIndex]?.totalResponses || 0;
            return `Based on ${responseCount} survey responses`;
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 5,
        title: {
          display: true,
          text: 'Satisfaction Level (1-5 Scale)',
          font: {
            size: 14,
            weight: 'bold'
          }
        },
        ticks: {
          stepSize: 1,
          callback: function(value) {
            const labels = ['', 'Very Poor', 'Poor', 'Average', 'Good', 'Excellent'];
            return `${value} - ${labels[value] || ''}`;
          }
        }
      },
      x: {
        title: {
          display: true,
          text: 'Brands',
          font: {
            size: 14,
            weight: 'bold'
          }
        }
      }
    },
  };

  if (loading) {
    return (
      <div className="product-analysis-container">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading product analysis data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="product-analysis-container">
        <div className="error-state">
          <h3>Error Loading Data</h3>
          <p>{error}</p>
          <button onClick={fetchData} className="retry-btn">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="product-analysis-container">
      <div className="analysis-header">
        <h1>📊 Customer Satisfaction Analytics</h1>
        <p>Comprehensive analysis of customer satisfaction across brands and categories</p>
      </div>

      <div className="metrics-selector">
        <label htmlFor="metric-select">Select Satisfaction Category:</label>
        <select 
          id="metric-select"
          value={selectedMetric} 
          onChange={(e) => setSelectedMetric(e.target.value)}
          className="metric-dropdown"
        >
          <option value="overall">Overall Satisfaction</option>
          <option value="awareness">Awareness</option>
          <option value="consideration">Consideration</option>
          <option value="purchase">Purchase Experience</option>
          <option value="post_purchase">Post-Purchase</option>
          <option value="support">Support</option>
        </select>
      </div>

      <div className="chart-container">
        <div className="chart-header">
          <h2>Customer Satisfaction by Brand - {selectedMetric.replace('_', ' ').toUpperCase()} Category</h2>
        </div>
        <div className="chart-content">
          {brandSatisfactionData.length > 0 ? (
            <Bar data={getChartData()} options={chartOptions} />
          ) : (
            <div className="no-data-chart">
              <div className="empty-chart-message">
                <h3>📊 No Data to Display</h3>
                <p>Customer satisfaction data will appear here once surveys are completed.</p>
                <div className="chart-info">
                  <small>Chart will show brand comparison across satisfaction categories when data becomes available.</small>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="brand-summary-section">
        <h3>Brand Summary Statistics</h3>
        <div className="brand-stats-grid">
          {brandSatisfactionData.length > 0 ? (
            brandSatisfactionData.map((brand, index) => (
              <div key={index} className="brand-stat-card">
                <h4 className="brand-name">{brand.brand}</h4>
                <div className="stat-row">
                  <div className="stat-item">
                    <span className="stat-label">Products:</span>
                    <span className="stat-value">{brand.productCount}</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">Survey Responses:</span>
                    <span className="stat-value">{brand.totalResponses}</span>
                  </div>
                </div>
                <div className="overall-satisfaction">
                  <span className="satisfaction-label">Overall Satisfaction:</span>
                  <span className="satisfaction-score">
                    {(brand.satisfaction[selectedMetric] || 0).toFixed(1)}/5.0
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="no-data-message">
              <h4>No Survey Data Available</h4>
              <p>No customer satisfaction surveys have been completed yet. Survey data will appear here once customers submit their responses.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductAnalysis;
