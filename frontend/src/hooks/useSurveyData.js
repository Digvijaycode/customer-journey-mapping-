import { useState, useEffect } from 'react';
import API from '../api';

export const useSurveyData = (pollInterval = 30000) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    try {
      const [responsesRes, analyticsRes] = await Promise.all([
        API.get('/surveys/responses'),
        API.get('/surveys/analytics')
      ]);

      setData({
        responses: responsesRes.data,
        analytics: analyticsRes.data
      });
      setError(null);
    } catch (err) {
      console.error('Error fetching survey data:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    
    // Set up polling for real-time updates
    const interval = setInterval(fetchData, pollInterval);
    
    return () => clearInterval(interval);
  }, [pollInterval]);

  return { data, loading, error, refetch: fetchData };
};
