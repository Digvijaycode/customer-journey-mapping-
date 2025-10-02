import React, { useState, useEffect, useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  ArcElement,
} from 'chart.js';
import { useSurveyData } from '../hooks/useSurveyData';
import { Bar, Radar, Doughnut, Line } from 'react-chartjs-2';
import './ResponseGraphs.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  RadialLinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Filler,
  Title,
  Tooltip,
  Legend
);

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error in ResponseGraphs:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="response-graphs-error">
          <h3>Something went wrong with the graph display.</h3>
          <button onClick={() => window.location.reload()}>Retry</button>
        </div>
      );
    }

    return this.props.children;
  }
}

const ResponseGraphs = ({ initialResponse, response }) => {
  const [selectedView, setSelectedView] = useState('overview');
  const [chartType, setChartType] = useState('bar'); // 'bar' | 'line' | 'doughnut'
  const [updateInterval, setUpdateInterval] = useState(5000); // 5 seconds default
  const { data, loading, error } = useSurveyData(updateInterval);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [isUpdating, setIsUpdating] = useState(false);

  // Add visual feedback for updates
  useEffect(() => {
    if (data) {
      setIsUpdating(true);
      setLastUpdate(new Date());
      // Reset updating state after animation
      const timer = setTimeout(() => setIsUpdating(false), 1000);
      return () => clearTimeout(timer);
    }
  }, [data]);

  // Process responses and analytics data
  // Define journey categories in order
  const journeyCategories = [
    'Awareness',
    'Consideration',
    'Purchase',
    'Post Purchase',
    'Support',
    'Overall'
  ];

  // Calculate initial stage scores
  const calculateStageScores = (responses) => {
    const scores = {};
    journeyCategories.forEach(category => {
      const categoryResponses = responses?.filter(r => 
        r.questionResponses?.some(qr => qr.category === category)
      ) || [];
      
      let totalScore = 0;
      let count = 0;
      
      categoryResponses.forEach(response => {
        response.questionResponses?.forEach(qr => {
          if (qr.category === category) {
            if (typeof qr.numericResponse === 'number') {
              totalScore += qr.numericResponse;
              count++;
            } else if (qr.questionType === 'yes_no') {
              totalScore += qr.textResponse?.toLowerCase() === 'yes' ? 5 : 1;
              count++;
            }
          }
        });
      });
      
      scores[category] = count > 0 ? totalScore / count : 0;
    });
    return scores;
  };

  const [stageScores, setStageScores] = useState({});

  // Update stage scores when data changes
  useEffect(() => {
    if (data?.responses) {
      const newScores = calculateStageScores(data.responses);
      setStageScores(newScores);
    }
  }, [data]);

  const {
    numericResponses,
    categoryGroups,
    realTimeMetrics,
    userJourneyData
  } = useMemo(() => {
    if (!data) {
      return {
        numericResponses: [],
        categoryGroups: {},
        realTimeMetrics: null,
        userJourneyData: []
      };
    }

    const responses = data?.responses || [];
    const analytics = data?.analytics || {};

    // Process responses by user journey
    const userResponses = new Map();
    
    // Validate journey categories are present in the data
    const validCategories = journeyCategories.filter(category => 
      responses.some(response => 
        response.questionResponses?.some(qr => qr.category === category)
      )
    );

    responses.forEach(response => {
      // Skip if response is invalid
      if (!response || !response.questionResponses) return;
      
      const userId = response.userId || response.id;
      if (!userId) return; // Skip if no user ID
      
      if (!userResponses.has(userId)) {
        userResponses.set(userId, {
          userId,
          categories: new Map(),
          timestamp: response.startedAt || new Date().toISOString()
        });
      }

      response.questionResponses?.forEach(qr => {
        if (
          (typeof qr.numericResponse === 'number' ||
          (qr.questionType && ['scale', 'rating', 'importance_rating'].includes(qr.questionType.toLowerCase()))) &&
          journeyCategories.includes(qr.category)
        ) {
          const userJourney = userResponses.get(userId);
          const value = qr.numericResponse || parseInt(qr.selectedOptions);
          
          if (!userJourney.categories.has(qr.category)) {
            userJourney.categories.set(qr.category, {
              sum: value,
              count: 1
            });
          } else {
            const current = userJourney.categories.get(qr.category);
            userJourney.categories.set(qr.category, {
              sum: current.sum + value,
              count: current.count + 1
            });
          }
        }
      });
    });

    // Convert user responses to journey progression data
    const userJourneyData = Array.from(userResponses.values()).map(user => {
      const journeyPoints = journeyCategories.map(category => {
        const categoryData = user.categories.get(category);
        return categoryData ? categoryData.sum / categoryData.count : null;
      });
      
      return {
        userId: user.userId,
        timestamp: user.timestamp,
        points: journeyPoints
      };
    }).sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

    // Process numeric responses (keep existing logic for other charts)
    const processedResponses = responses.flatMap(response =>
      response.questionResponses
        ?.filter(qr => typeof qr.numericResponse === 'number' ||
          (qr.questionType && ['scale', 'rating', 'importance_rating'].includes(qr.questionType.toLowerCase())))
        .map(qr => ({
          question: qr.questionText,
          value: qr.numericResponse || parseInt(qr.selectedOptions),
          category: qr.category,
          timestamp: qr.timestamp || response.startedAt
        })) || []
    );

    // Group by category
    const groups = processedResponses.reduce((acc, item) => {
      if (!acc[item.category]) {
        acc[item.category] = [];
      }
      acc[item.category].push(item);
      return acc;
    }, {});

    // Calculate real-time metrics
    const metrics = analytics ? {
      totalResponses: analytics.totalResponses,
      completionRate: analytics.completionRate,
      categoryScores: analytics.categoryAnalytics
    } : null;

    setLastUpdate(new Date());

    return {
      numericResponses: processedResponses,
      categoryGroups: groups,
      realTimeMetrics: metrics,
      userJourneyData: userJourneyData || [] // Ensure we always return an array even if empty
    };
  }, [data]);

  // Previous categoryGroups calculation is now handled in the useMemo hook

  // Prepare data for radar chart (average scores by category)
  const radarData = {
    labels: Object.keys(categoryGroups),
    datasets: [{
      label: 'Category Scores',
      data: Object.values(categoryGroups).map(group => 
        group.reduce((sum, item) => sum + item.value, 0) / group.length
      ),
      backgroundColor: 'rgba(66, 133, 244, 0.2)',
      borderColor: 'rgba(66, 133, 244, 1)',
      borderWidth: 2,
      pointBackgroundColor: 'rgba(66, 133, 244, 1)',
      pointBorderColor: '#fff',
      pointHoverBackgroundColor: '#fff',
      pointHoverBorderColor: 'rgba(66, 133, 244, 1)',
      pointRadius: 4,
      pointHoverRadius: 6,
    }]
  };

  const radarOptions = {
    responsive: true,
    scales: {
      r: {
        beginAtZero: true,
        max: 5,
        stepSize: 1,
        ticks: {
          color: '#ffffff',
          backdropColor: 'rgba(0, 0, 0, 0.5)',
          font: {
            size: 12,
            weight: '500'
          }
        },
        grid: {
          color: 'rgba(255, 255, 255, 0.2)',
          lineWidth: 1
        },
        angleLines: {
          color: 'rgba(255, 255, 255, 0.2)',
          lineWidth: 1
        },
        pointLabels: {
          color: '#ffffff',
          font: {
            size: 13,
            weight: '600'
          }
        }
      }
    },
    plugins: {
      title: {
        display: true,
        text: 'Category Performance Overview',
        color: '#ffffff',
        font: {
          size: 16,
          weight: 'bold'
        },
        padding: {
          top: 10,
          bottom: 20
        }
      },
      legend: {
        labels: {
          color: '#ffffff',
          font: {
            size: 12,
            weight: '500'
          }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#ffffff',
        bodyColor: '#ffffff',
        borderColor: 'rgba(255, 255, 255, 0.2)',
        borderWidth: 1,
        cornerRadius: 8
      }
    }
  };

  // Calculate satisfaction score (average of all responses)
  const satisfactionScore = Math.round(
    (numericResponses.reduce((sum, item) => sum + item.value, 0) / numericResponses.length) * 100
  ) / 100;

  // Calculate satisfaction distribution
  const satisfactionDistribution = {
    'Very Satisfied (4-5)': numericResponses.filter(r => r.value >= 4).length,
    'Satisfied (3-4)': numericResponses.filter(r => r.value >= 3 && r.value < 4).length,
    'Neutral (2-3)': numericResponses.filter(r => r.value >= 2 && r.value < 3).length,
    'Unsatisfied (1-2)': numericResponses.filter(r => r.value < 2).length
  };

  // Prepare satisfaction trend data for the customer journey
  const journeyStages = ['Awareness', 'Consideration', 'Purchase', 'Post Purchase', 'Support', 'Overall'];
  const journeyData = journeyStages.map(stage => {
    const responses = categoryGroups[stage] || [];
    return {
      stage,
      average: responses.length > 0 
        ? responses.reduce((sum, item) => sum + item.value, 0) / responses.length 
        : 0,
      count: responses.length
    };
  });

  // Doughnut chart data for satisfaction distribution
  const doughnutData = {
    labels: Object.keys(satisfactionDistribution),
    datasets: [{
      data: Object.values(satisfactionDistribution),
      backgroundColor: [
        'rgba(76, 175, 80, 0.8)',
        'rgba(33, 150, 243, 0.8)',
        'rgba(255, 152, 0, 0.8)',
        'rgba(244, 67, 54, 0.8)'
      ],
      borderColor: [
        'rgba(76, 175, 80, 1)',
        'rgba(33, 150, 243, 1)',
        'rgba(255, 152, 0, 1)',
        'rgba(244, 67, 54, 1)'
      ],
      borderWidth: 1
    }]
  };

  const doughnutOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'right',
        labels: {
          color: '#ffffff',
          font: {
            size: 13,
            weight: '500'
          },
          padding: 20,
          usePointStyle: true,
          pointStyle: 'circle'
        }
      },
      title: {
        display: true,
        text: 'Satisfaction Distribution',
        color: '#ffffff',
        font: { 
          size: 16,
          weight: 'bold'
        },
        padding: {
          top: 10,
          bottom: 20
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#ffffff',
        bodyColor: '#ffffff',
        borderColor: 'rgba(255, 255, 255, 0.2)',
        borderWidth: 1,
        cornerRadius: 8,
        callbacks: {
          label: function(context) {
            const label = context.label || '';
            const value = context.raw;
            const total = context.dataset.data.reduce((sum, val) => sum + val, 0);
            const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
            return `${label}: ${value} (${percentage}%)`;
          }
        }
      }
    },
    cutout: '65%',
    animation: {
      duration: 1000,
      easing: 'easeInOutQuart'
    }
  };

  if (loading && !data) {
    return (
      <div className="response-graphs-loading">
        <div className="loading-spinner"></div>
        <p>Loading survey analytics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="response-graphs-error">
        <p>Error loading survey data: {error}</p>
        <button onClick={() => window.location.reload()}>Retry</button>
      </div>
    );
  }

  // Per-user chart rendering (when a single response is provided)
  const responseToShow = response || initialResponse || null;
  const renderPerUserChart = (resp) => {
    if (!resp) return null;

    const journeyStages = ['Awareness', 'Consideration', 'Purchase', 'Post Purchase', 'Support', 'Overall'];
    const canonical = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');

    // Aggregate numeric values per category for this single response
    const categoryMap = {};
    (resp.questionResponses || []).forEach(qr => {
      const catRaw = qr.category || qr.categoryName || qr.questionCategory || qr.questionText || '';
      const cat = journeyStages.find(s => canonical(s) === canonical(catRaw));
      if (!cat) return;

      let value = null;
      if (typeof qr.numericResponse === 'number') value = qr.numericResponse;
      else if (qr.selectedOptions && !isNaN(parseInt(qr.selectedOptions))) value = parseInt(qr.selectedOptions);
      else if (qr.textResponse && !isNaN(parseFloat(qr.textResponse))) value = parseFloat(qr.textResponse);

      if (value !== null && !isNaN(value)) {
        if (!categoryMap[cat]) categoryMap[cat] = { sum: 0, count: 0 };
        categoryMap[cat].sum += value;
        categoryMap[cat].count += 1;
      }
    });

    const labels = journeyStages;
    const values = labels.map(lbl => {
      const d = categoryMap[lbl];
      return d ? Math.round((d.sum / d.count) * 10) / 10 : 0;
    });

    const barData = {
      labels,
      datasets: [{
        label: `${resp.userName || 'User'} Journey Satisfaction`,
        data: values,
        backgroundColor: 'rgba(54, 162, 235, 0.6)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 1,
      }]
    };

    const lineData = {
      labels,
      datasets: [{
        label: `${resp.userName || 'User'} Journey Satisfaction`,
        data: values,
        borderColor: 'rgba(75,192,192,1)',
        backgroundColor: 'rgba(75,192,192,0.2)',
        fill: true,
        tension: 0.4
      }]
    };

    const doughnutData = {
      labels: labels.filter((_, i) => values[i] > 0),
      datasets: [{
        data: values.filter(v => v > 0),
        backgroundColor: [
          'rgba(255, 99, 132, 0.7)',
          'rgba(54, 162, 235, 0.7)',
          'rgba(255, 206, 86, 0.7)',
          'rgba(75, 192, 192, 0.7)',
          'rgba(153, 102, 255, 0.7)',
          'rgba(255, 159, 64, 0.7)'
        ]
      }]
    };

    const commonOptions = {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: { 
          display: true,
          labels: {
            color: '#ffffff',
            font: {
              size: 12,
              weight: '500'
            }
          }
        },
        title: { 
          display: true, 
          text: `${resp.userName || 'User'} - Journey Satisfaction`,
          color: '#ffffff',
          font: {
            size: 16,
            weight: 'bold'
          },
          padding: {
            top: 10,
            bottom: 20
          }
        },
        tooltip: {
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          titleColor: '#ffffff',
          bodyColor: '#ffffff',
          borderColor: 'rgba(255, 255, 255, 0.2)',
          borderWidth: 1,
          cornerRadius: 8
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          suggestedMax: 5,
          ticks: {
            color: '#ffffff',
            font: {
              size: 12,
              weight: '500'
            }
          },
          grid: {
            color: 'rgba(255, 255, 255, 0.1)',
            lineWidth: 1,
            drawBorder: true,
            borderColor: 'rgba(255, 255, 255, 0.2)',
            borderWidth: 1
          },
          title: {
            display: true,
            text: 'Satisfaction Score',
            color: '#ffffff',
            font: {
              size: 14,
              weight: 'bold'
            }
          }
        },
        x: {
          ticks: {
            color: '#ffffff',
            font: {
              size: 12,
              weight: '500'
            },
            maxRotation: 45,
            minRotation: 0
          },
          grid: {
            color: 'rgba(255, 255, 255, 0.1)',
            lineWidth: 1,
            drawBorder: true,
            borderColor: 'rgba(255, 255, 255, 0.2)',
            borderWidth: 1
          },
          title: {
            display: true,
            text: 'Journey Stages',
            color: '#ffffff',
            font: {
              size: 14,
              weight: 'bold'
            }
          }
        }
      },
      animation: {
        duration: 1000,
        easing: 'easeInOutQuart'
      }
    };

    return (
      <div className="per-user-chart" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
          <button onClick={() => setChartType('bar')} className={chartType === 'bar' ? 'active' : ''}>Bar</button>
          <button onClick={() => setChartType('line')} className={chartType === 'line' ? 'active' : ''}>Line</button>
          <button onClick={() => setChartType('doughnut')} className={chartType === 'doughnut' ? 'active' : ''}>Doughnut</button>
        </div>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          {chartType === 'bar' && <Bar data={barData} options={commonOptions} />}
          {chartType === 'line' && <Line data={lineData} options={commonOptions} />}
          {chartType === 'doughnut' && (
            (doughnutData.labels.length > 0)
              ? <Doughnut data={doughnutData} options={{ responsive: true }} />
              : <div style={{ padding: 12, textAlign: 'center' }}>No numeric category responses to display</div>
          )}
        </div>
      </div>
    );
  };

  // Create data for journey progression
  const journeyProgressionData = {
    labels: ['Awareness', 'Consideration', 'Purchase', 'Post Purchase', 'Support', 'Overall'],
    datasets: [{
      label: 'Customer Journey Satisfaction',
      data: journeyStages.map(stage => {
        const responses = categoryGroups[stage] || [];
        return responses.length > 0 
          ? responses.reduce((sum, item) => sum + item.value, 0) / responses.length 
          : 0;
      }),
      borderColor: 'rgba(66, 133, 244, 1)',
      backgroundColor: 'rgba(66, 133, 244, 0.1)',
      fill: true,
      tension: 0.4
    }]
  };

  const renderOverview = () => (
    <>
      <div className="satisfaction-overview">
        <div className="satisfaction-score">
          <h2>Overall Satisfaction Score</h2>
          <div className="score-circle">
            <span className="score">{satisfactionScore}</span>
            <span className="max">/ 5</span>
          </div>
          {realTimeMetrics && (
            <div className="real-time-metrics">
              <div className="metric-item">
                <span className="label">Total Responses</span>
                <span className="value">{realTimeMetrics.totalResponses}</span>
              </div>
              <div className="metric-item">
                <span className="label">Completion Rate</span>
                <span className="value">{realTimeMetrics.completionRate.toFixed(1)}%</span>
              </div>
            </div>
          )}
        </div>
        <div className="graph-container satisfaction-distribution">
          <Doughnut data={doughnutData} options={doughnutOptions} />
        </div>
      </div>

      <div className="graph-container radar-chart">
        <h3>Category Performance Overview</h3>
        <Radar data={radarData} options={radarOptions} />
      </div>

      <div className="graph-container trend-chart">
        <h3>Customer Journey Progression</h3>
        <Line
          data={{
            labels: journeyCategories,
            datasets: [
              {
                label: 'Average Journey Satisfaction',
                data: Object.values(stageScores).length > 0 ? 
                  journeyCategories.map(category => {
                    const score = stageScores[category];
                    return typeof score === 'number' ? Math.round(score * 10) / 10 : 0;
                  }) : Array(journeyCategories.length).fill(0),
                borderColor: 'rgb(75, 192, 75)', // Bright green color
                backgroundColor: 'rgba(75, 192, 75, 0.1)',
                fill: false, // No fill under the line
                tension: 0, // Straight lines between points
                pointBackgroundColor: 'rgb(75, 192, 75)',
                pointBorderColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: 'rgb(75, 192, 75)',
                pointRadius: 5,
                pointHoverRadius: 7,
                borderWidth: 2,
                stepped: false
              }
            ]
          }}
          options={{
            responsive: true,
            maintainAspectRatio: true,
            animation: {
              duration: 750,
              easing: 'easeInOutQuart'
            },
            transitions: {
              active: {
                animation: {
                  duration: 400
                }
              }
            },
            scales: {
              y: {
                beginAtZero: true,
                max: 5.0,
                min: 0,
                ticks: {
                  stepSize: 0.5,
                  precision: 1,
                  color: '#ffffff',
                  font: {
                    size: 12,
                    weight: '500'
                  },
                  callback: function(value) {
                    const labels = ['', 'Very Poor', 'Poor', 'Average', 'Good', 'Excellent'];
                    return `${value} - ${labels[Math.floor(value)] || ''}`;
                  }
                },
                grid: {
                  color: 'rgba(255, 255, 255, 0.1)',
                  lineWidth: 1,
                  drawTicks: true,
                  drawBorder: true,
                  borderColor: 'rgba(255, 255, 255, 0.2)',
                  borderWidth: 1
                },
                title: {
                  display: true,
                  text: 'Average Satisfaction Score',
                  color: '#ffffff',
                  font: {
                    size: 14,
                    weight: 'bold'
                  },
                  padding: {
                    top: 10
                  }
                }
              },
              x: {
                ticks: {
                  color: '#ffffff',
                  font: {
                    size: 12,
                    weight: '500'
                  },
                  maxRotation: 45,
                  minRotation: 0
                },
                grid: {
                  color: 'rgba(255, 255, 255, 0.1)',
                  lineWidth: 1,
                  drawBorder: true,
                  borderColor: 'rgba(255, 255, 255, 0.2)',
                  borderWidth: 1
                },
                title: {
                  display: true,
                  text: 'Customer Journey Stage',
                  color: '#ffffff',
                  font: {
                    size: 14,
                    weight: 'bold'
                  },
                  padding: {
                    top: 10
                  }
                }
              }
            },
            plugins: {
              legend: {
                display: true,
                position: 'top',
                labels: {
                  color: '#ffffff',
                  font: {
                    size: 13,
                    weight: '500'
                  },
                  filter: function(legendItem, data) {
                    // Show only first 5 users plus the average in legend
                    if (legendItem.datasetIndex < data.datasets.length - 1) {
                      return legendItem.datasetIndex < 5;
                    }
                    return true;
                  }
                }
              },
              title: {
                display: true,
                text: 'Customer Journey Satisfaction Trend',
                color: '#ffffff',
                font: {
                  size: 16,
                  weight: 'bold'
                },
                padding: {
                  top: 10,
                  bottom: 20
                }
              },
              tooltip: {
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                titleColor: '#ffffff',
                bodyColor: '#ffffff',
                borderColor: 'rgba(255, 255, 255, 0.2)',
                borderWidth: 1,
                cornerRadius: 8,
                callbacks: {
                  title: (context) => `${context[0].label}`,
                  label: function(context) {
                    const value = context.raw;
                    if (value === null) return 'No response';
                    
                    if (context.dataset.label === 'Average Journey Satisfaction') {
                      const responses = categoryGroups[context.label] || [];
                      return [
                        `Average Score: ${value.toFixed(2)}/5.0`,
                        `Total Responses: ${responses.length}`
                      ];
                    } else {
                      return `Score: ${value.toFixed(2)}/5.0`;
                    }
                  }
                }
              }
            }
          }}
        />
      </div>
    </>
  );

  const renderAllResponses = () => (
    <div className="all-responses">
      {Object.entries(categoryGroups).map(([category, responses]) => {
        const barData = {
          labels: responses.map(r => r.question),
          datasets: [{
            label: category,
            data: responses.map(r => r.value),
            backgroundColor: 'rgba(66, 133, 244, 0.7)',
            borderColor: 'rgba(66, 133, 244, 1)',
            borderWidth: 2,
            borderRadius: 4,
          }]
        };

        const barOptions = {
          responsive: true,
          maintainAspectRatio: true,
          scales: {
            y: {
              beginAtZero: true,
              max: 5,
              stepSize: 1,
              ticks: {
                color: '#ffffff',
                font: {
                  size: 12,
                  weight: '500'
                },
                callback: function(value) {
                  const labels = ['', 'Very Poor', 'Poor', 'Average', 'Good', 'Excellent'];
                  return `${value} - ${labels[value] || ''}`;
                }
              },
              grid: {
                color: 'rgba(255, 255, 255, 0.1)',
                lineWidth: 1,
                drawBorder: true,
                borderColor: 'rgba(255, 255, 255, 0.2)',
                borderWidth: 1
              },
              title: {
                display: true,
                text: 'Satisfaction Score',
                color: '#ffffff',
                font: {
                  size: 14,
                  weight: 'bold'
                }
              }
            },
            x: {
              ticks: {
                color: '#ffffff',
                font: {
                  size: 12,
                  weight: '500'
                },
                maxRotation: 45,
                minRotation: 0
              },
              grid: {
                color: 'rgba(255, 255, 255, 0.1)',
                lineWidth: 1,
                drawBorder: true,
                borderColor: 'rgba(255, 255, 255, 0.2)',
                borderWidth: 1
              }
            }
          },
          plugins: {
            title: {
              display: true,
              text: `${category} - Detailed Response Analysis`,
              color: '#ffffff',
              font: { 
                size: 16,
                weight: 'bold'
              },
              padding: {
                top: 10,
                bottom: 20
              }
            },
            legend: {
              display: false
            },
            tooltip: {
              backgroundColor: 'rgba(0, 0, 0, 0.8)',
              titleColor: '#ffffff',
              bodyColor: '#ffffff',
              borderColor: 'rgba(255, 255, 255, 0.2)',
              borderWidth: 1,
              cornerRadius: 8
            }
          },
          animation: {
            duration: 1000,
            easing: 'easeInOutQuart'
          }
        };

        return (
          <div key={category} className="graph-container detailed-responses">
            <Bar data={barData} options={barOptions} />
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="response-graphs">
      <div className="response-graphs-header">
        <div className="view-selector">
          <button
            className={selectedView === 'overview' ? 'active' : ''}
            onClick={() => setSelectedView('overview')}
          >
            Overview
          </button>
          <button
            className={selectedView === 'all-responses' ? 'active' : ''}
            onClick={() => setSelectedView('all-responses')}
          >
            All Responses
          </button>
        </div>
        <div className="real-time-controls">
          <select 
            value={updateInterval} 
            onChange={(e) => setUpdateInterval(Number(e.target.value))}
            className="update-interval-select"
          >
            <option value={3000}>Update every 3s</option>
            <option value={5000}>Update every 5s</option>
            <option value={10000}>Update every 10s</option>
            <option value={30000}>Update every 30s</option>
          </select>
          <div className={`real-time-indicator ${isUpdating ? 'updating' : ''}`}>
            <span className="indicator-dot"></span>
            Last updated: {lastUpdate.toLocaleTimeString()}
          </div>
        </div>
      </div>
      
      {/* If a single response was passed in, show its per-user journey chart first */}
      {responseToShow && renderPerUserChart(responseToShow)}

      {selectedView === 'overview' ? renderOverview() : renderAllResponses()}
    </div>
  );
};

export default ResponseGraphs;
