import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import API from "../api";
import "./Home.css";
import "./animations.css";
import "../glass-effects.css";

function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ maxResolution: '-', videoRecording: '-', spaceZoom: '-', sensorSize: '-' });
  const [statsLoading, setStatsLoading] = useState(true);

  const categoryImages = {
    "Smartphones": "https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
    "Laptops": "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
    "Wearables": "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
    "Accessories": "https://images.unsplash.com/photo-1625895197185-efcec01cffe0?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
    "default": "https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80"
  };

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        const response = await API.get('/Products');
        const products = response.data;
        // Group products by category and count them
        const categoryGroups = products.reduce((acc, product) => {
          let category = (product.category && product.category.trim()) ? product.category.trim() : '';
          if (!category) {
            if (product.name.toLowerCase().includes('phone') || product.name.toLowerCase().includes('iphone')) {
              category = 'Smartphones';
            } else if (product.name.toLowerCase().includes('watch')) {
              category = 'Wearables';
            } else if (product.name.toLowerCase().includes('laptop')) {
              category = 'Laptops';
            } else {
              category = 'Accessories';
            }
          }
          if (!acc[category]) {
            acc[category] = {
              name: category,
              count: 0,
              image: categoryImages[category] || categoryImages.default
            };
          }
          acc[category].count++;
          return acc;
        }, {});
        setCategories(Object.values(categoryGroups));
      } catch (error) {
        console.error('Error fetching categories:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
    const intervalId = setInterval(fetchCategories, 30000);
    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setStatsLoading(true);
        // Example endpoint: /Products/stats (should be implemented in backend)
        const response = await API.get('/Products');
        const products = response.data;
        // Calculate stats from products
        let maxResolution = 0, videoRecording = '', spaceZoom = 0, sensorSize = '';
        products.forEach(p => {
          // Example: parse resolution, video, zoom, sensor from description or custom fields
          if (p.description) {
            const resMatch = p.description.match(/(\d{2,4})MP/i);
            if (resMatch) {
              const res = parseInt(resMatch[1]);
              if (res > maxResolution) maxResolution = res;
            }
            const videoMatch = p.description.match(/(\d{2,4}K)/i);
            if (videoMatch) {
              videoRecording = videoMatch[1];
            }
            const zoomMatch = p.description.match(/(\d{1,3})x/i);
            if (zoomMatch) {
              const zoom = parseInt(zoomMatch[1]);
              if (zoom > spaceZoom) spaceZoom = zoom;
            }
            const sensorMatch = p.description.match(/(\d+(\.\d+)?")/);
            if (sensorMatch) {
              sensorSize = sensorMatch[1];
            }
          }
        });
        setStats({
          maxResolution: maxResolution ? `${maxResolution}MP` : '-',
          videoRecording: videoRecording || '-',
          spaceZoom: spaceZoom ? `${spaceZoom}x` : '-',
          sensorSize: sensorSize || '-'
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setStatsLoading(false);
      }
    };
    fetchStats();
    const intervalId = setInterval(fetchStats, 30000);
    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");
    setIsLoggedIn(!!token);
  }, []);

  return (
    <div className="home-container">
      <section className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title animate-fadeIn">
            Capture Life's <span className="accent-text">Moments</span> in <br /> Extraordinary <span className="accent-text">Detail</span>
          </h1>
          <p className="hero-subtitle animate-fadeIn delay-200">
            Discover flagship smartphones with revolutionary camera systems. From stunning night photography to cinematic videos, find the perfect device to unleash your creativity.
          </p>
          
          <div className="hero-buttons">
            <Link to="/products">
              <button className="hero-button primary-button glass-panel animate-slideInLeft delay-400">Browse Products</button>
            </Link>
          </div>
        </div>
      </section>

      <section className="features-section">
        <div className="features-grid">
          <div className="feature-card glass-panel animate-scaleIn delay-100">
            <div className="feature-icon animate-bounceIn delay-200">�</div>
            <h3 className="feature-title">Pro-Grade Cameras</h3>
            <p className="feature-description">
              Experience DSLR-like quality with the latest sensor technology and AI-enhanced photography.
            </p>
          </div>
          <div className="feature-card glass-panel animate-scaleIn delay-300">
            <div className="feature-icon animate-bounceIn delay-400">🌙</div>
            <h3 className="feature-title">Night Mode Magic</h3>
            <p className="feature-description">
              Capture stunning low-light photos with advanced night mode capabilities.
            </p>
          </div>
          <div className="feature-card glass-panel animate-scaleIn delay-500">
            <div className="feature-icon animate-bounceIn delay-500">🎬</div>
            <h3 className="feature-title">Cinematic Video</h3>
            <p className="feature-description">
              Shoot cinematic videos with pro-level stabilization and creative effects.
            </p>
          </div>
        </div>
      </section>

      {/* Popular Categories section removed per request */}

      <section 
        className="parallax-section"
        style={{
          backgroundImage: "url('https://images.unsplash.com/photo-1531297484001-80022131f5a1?ixlib=rb-1.2.1&auto=format&fit=crop&w=1920&q=80')"
        }}
      >
        <div className="parallax-overlay"></div>
        <div className="parallax-content">
          <h2 className="parallax-title">Experience the power of computational photography with flagship smartphone cameras</h2>
        </div>
      </section>

      <section className="stats-section">
        <div className="stats-grid">
          <div className="stat-item glass-panel animate-fadeIn delay-100">
            <div className="stat-number animate-bounceIn delay-200">{statsLoading ? '...' : stats.maxResolution}</div>
            <div className="stat-label">Max Resolution</div>
          </div>
          <div className="stat-item glass-panel animate-fadeIn delay-200">
            <div className="stat-number animate-bounceIn delay-300">{statsLoading ? '...' : stats.videoRecording}</div>
            <div className="stat-label">Video Recording</div>
          </div>
          <div className="stat-item glass-panel animate-fadeIn delay-300">
            <div className="stat-number animate-bounceIn delay-400">{statsLoading ? '...' : stats.spaceZoom}</div>
            <div className="stat-label">Space Zoom</div>
          </div>
          <div className="stat-item glass-panel animate-fadeIn delay-400">
            <div className="stat-number animate-bounceIn delay-500">{statsLoading ? '...' : stats.sensorSize}</div>
            <div className="stat-label">Sensor Size</div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
