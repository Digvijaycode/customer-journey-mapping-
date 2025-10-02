import React from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const SatisfactionChart = ({ reviews = [], stageKeys = [], precomputed = null }) => {
  // stageKeys: array of objects { key: 'Awareness', field: 'Awareness' }
  // If no stageKeys provided, default to the full journey stages so the UI always shows them
  const defaultStages = [
    { key: 'Awareness', field: 'Awareness' },
    { key: 'Consideration', field: 'Consideration' },
    { key: 'Purchase', field: 'PurchaseDecision' },
    { key: 'Post Purchase', field: 'PostPurchase' },
    { key: 'Support', field: 'Support' },
    { key: 'Overall', field: 'Overall' },
  ];

  const effectiveStageKeys = (stageKeys && stageKeys.length > 0) ? stageKeys : defaultStages;
  const labels = effectiveStageKeys.map(s => s.key);

  // Support server-provided precomputed analytics (preferred) or compute from reviews
  // Normalize keys to a canonical form so backend categories like 'post_purchase' match UI labels 'Post Purchase'
  const canonical = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');

  const precomputedMap = {};
  // Accept precomputed as array or object with Analytics/analytics property
  let analyticsArray = null;
  if (precomputed) {
    if (Array.isArray(precomputed)) analyticsArray = precomputed;
    else if (precomputed.Analytics) analyticsArray = precomputed.Analytics;
    else if (precomputed.analytics) analyticsArray = precomputed.analytics;
  }

  if (analyticsArray && Array.isArray(analyticsArray)) {
    analyticsArray.forEach(item => {
      const raw = String(item.Category ?? item.category ?? '');
      const key = canonical(raw);
      precomputedMap[key] = item;
    });
  }

  // Compute stat (avg, count) per stage, prefer precomputed data; otherwise compute from reviews
  const stats = effectiveStageKeys.map(({ key, field }) => {
    const ckey = canonical(String(key || field || ''));
    const pre = precomputedMap[ckey];
    if (pre) {
      return {
        avg: Number(pre.Average ?? pre.average ?? 0),
        count: Number(pre.Count ?? pre.count ?? 0)
      };
    }

    // Fallback computation from reviews
    const vals = reviews
      .map(r => {
        const v = r[field];
        if (v == null) return null;
        const parsed = parseFloat(String(v).replace(/[^0-9.\\-]/g, ''));
        return Number.isFinite(parsed) ? parsed : null;
      })
      .filter(v => v !== null && !isNaN(v));

    if (vals.length === 0) return { avg: 0, count: 0 };
    const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
    return { avg: Math.round(avg * 10) / 10, count: vals.length };
  });

  const dataValues = stats.map(s => s.avg);
  const counts = stats.map(s => s.count);

  const data = {
    labels,
    datasets: [
      {
        label: 'Average Satisfaction',
        data: dataValues,
        backgroundColor: [
          'rgba(99, 102, 241, 0.8)',   // Awareness - Indigo
          'rgba(34, 197, 94, 0.8)',    // Consideration - Green
          'rgba(251, 191, 36, 0.8)',   // Purchase - Yellow
          'rgba(239, 68, 68, 0.8)',    // Post Purchase - Red
          'rgba(168, 85, 247, 0.8)',   // Support - Purple
          'rgba(59, 130, 246, 0.8)',   // Overall - Blue
        ],
        borderColor: [
          'rgba(99, 102, 241, 1)',     // Awareness - Indigo
          'rgba(34, 197, 94, 1)',      // Consideration - Green
          'rgba(251, 191, 36, 1)',     // Purchase - Yellow
          'rgba(239, 68, 68, 1)',      // Post Purchase - Red
          'rgba(168, 85, 247, 1)',     // Support - Purple
          'rgba(59, 130, 246, 1)',     // Overall - Blue
        ],
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false,
        hoverBackgroundColor: [
          'rgba(99, 102, 241, 0.9)',
          'rgba(34, 197, 94, 0.9)',
          'rgba(251, 191, 36, 0.9)',
          'rgba(239, 68, 68, 0.9)',
          'rgba(168, 85, 247, 0.9)',
          'rgba(59, 130, 246, 0.9)',
        ],
        hoverBorderColor: [
          'rgba(99, 102, 241, 1)',
          'rgba(34, 197, 94, 1)',
          'rgba(251, 191, 36, 1)',
          'rgba(239, 68, 68, 1)',
          'rgba(168, 85, 247, 1)',
          'rgba(59, 130, 246, 1)',
        ],
        hoverBorderWidth: 3
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { 
        display: false 
      },
      title: { 
        display: true, 
        text: 'Satisfaction by Journey Stage',
        color: '#ffffff',
        font: {
          size: 16,
          weight: 'bold',
          family: 'Inter, system-ui, sans-serif'
        },
        padding: {
          top: 10,
          bottom: 20
        }
      },
      tooltip: { 
        mode: 'index', 
        intersect: false,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#ffffff',
        bodyColor: '#ffffff',
        borderColor: 'rgba(255, 255, 255, 0.2)',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
        callbacks: {
          title: (context) => `${context[0].label}`,
          label: (context) => {
            const count = counts[context.dataIndex];
            return `Average: ${context.parsed.y.toFixed(2)} (${count} responses)`;
          }
        }
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        suggestedMax: 5,
        ticks: {
          stepSize: 1,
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
          text: 'Satisfaction Level (1-5 Scale)',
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
          text: 'Customer Journey Stages',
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
    },
    elements: {
      bar: {
        borderWidth: 2,
        borderRadius: 4,
        borderSkipped: false,
      }
    },
    animation: false,
    transitions: {
      active: {
        animation: {
          duration: 0
        }
      },
      resize: {
        animation: {
          duration: 0
        }
      }
    },
    interaction: {
      intersect: false,
      mode: 'index'
    }
  };

  return (
    <div style={{ 
      width: 900, 
      height: 400,
      margin: '0 auto',
      padding: '20px'
    }}>
      <div style={{ 
        width: '100%',
        height: '100%'
      }}>
        <Bar options={options} data={data} />
      </div>
      {/* Output panel showing stage breakdown */}
      <div style={{ 
        marginTop: 24, 
        display: 'flex', 
        justifyContent: 'center', 
        gap: 16, 
        flexWrap: 'wrap',
        padding: '0 20px'
      }}>
        {effectiveStageKeys.map(({ key, field }, index) => {
          const lower = canonical(String(key || field || ''));
          const item = precomputedMap[lower];
          const idx = effectiveStageKeys.findIndex(s => s.key === key);
          const avg = item ? Number(item.Average ?? item.average ?? 0) : dataValues[idx] ?? 0;
          const count = item ? Number(item.Count ?? item.count ?? 0) : counts[idx] ?? 0;
          
          // Color mapping for each stage
          const colors = [
            'rgba(99, 102, 241, 0.1)',   // Awareness - Indigo
            'rgba(34, 197, 94, 0.1)',    // Consideration - Green
            'rgba(251, 191, 36, 0.1)',   // Purchase - Yellow
            'rgba(239, 68, 68, 0.1)',    // Post Purchase - Red
            'rgba(168, 85, 247, 0.1)',   // Support - Purple
            'rgba(59, 130, 246, 0.1)',   // Overall - Blue
          ];
          
          const borderColors = [
            'rgba(99, 102, 241, 0.3)',   // Awareness - Indigo
            'rgba(34, 197, 94, 0.3)',    // Consideration - Green
            'rgba(251, 191, 36, 0.3)',   // Purchase - Yellow
            'rgba(239, 68, 68, 0.3)',    // Post Purchase - Red
            'rgba(168, 85, 247, 0.3)',   // Support - Purple
            'rgba(59, 130, 246, 0.3)',   // Overall - Blue
          ];
          
          return (
            <div key={key} style={{ 
              minWidth: 160, 
              padding: '16px 20px', 
              background: colors[index % colors.length],
              backdropFilter: 'blur(10px)',
              border: `1px solid ${borderColors[index % borderColors.length]}`,
              borderRadius: 12, 
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
              textAlign: 'center',
              cursor: 'default'
            }}>
              <div style={{ 
                fontSize: 13, 
                color: '#ffffff', 
                fontWeight: 600,
                marginBottom: 8,
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>{key}</div>
              <div style={{ 
                fontSize: 24, 
                color: '#ffffff',
                fontWeight: 700,
                marginBottom: 4
              }}>
                {avg.toFixed(1)}
                <span style={{ 
                  fontSize: 11, 
                  color: 'rgba(255, 255, 255, 0.7)',
                  fontWeight: 400,
                  marginLeft: 4
                }}>/5</span>
              </div>
              <div style={{ 
                fontSize: 11, 
                color: 'rgba(255, 255, 255, 0.8)',
                fontWeight: 500
              }}>
                {count} response{count !== 1 ? 's' : ''}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SatisfactionChart;
