import React, { useState, useEffect } from 'react';
import API from '../api';
import './DashboardOverview.css';

export default function DashboardOverview() {
    const [stats, setStats] = useState({
        users: 0,
        reviews: 0,
        products: 0,
        brands: 0
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchDashboardStats();
    }, []);

    const fetchDashboardStats = async () => {
        try {
            setLoading(true);
            setError(null);
            
            console.log('Fetching dashboard stats...');
            const response = await API.get('/dashboard/overview');
            console.log('Dashboard stats response:', response.data);
            
            setStats(response.data);
        } catch (error) {
            console.error('Error fetching dashboard stats:', error);
            setError('Failed to load dashboard statistics');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="dashboard-overview-container">
                <h1 className="dashboard-overview-title">Dashboard Overview</h1>
                <div className="loading-state">
                    <div className="spinner"></div>
                    <p>Loading dashboard statistics...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="dashboard-overview-container">
                <h1 className="dashboard-overview-title">Dashboard Overview</h1>
                <div className="error-state">
                    <h3>Error Loading Dashboard</h3>
                    <p>{error}</p>
                    <button onClick={fetchDashboardStats} className="retry-btn">
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="dashboard-overview-container">
            <h1 className="dashboard-overview-title">Dashboard Overview</h1>
            <div className="stats-grid">
                <div className="dashboard-card">
                    <div className="number">{stats?.users || 0}</div>
                    <div className="label">Users</div>
                </div>
                <div className="dashboard-card">
                    <div className="number">{stats?.reviews || 0}</div>
                    <div className="label">Reviews</div>
                </div>
                <div className="dashboard-card">
                    <div className="number">{stats?.products || 0}</div>
                    <div className="label">Products</div>
                </div>
                <div className="dashboard-card">
                    <div className="number">{stats?.brands || 0}</div>
                    <div className="label">Brands</div>
                </div>
            </div>
        </div>
    );
}