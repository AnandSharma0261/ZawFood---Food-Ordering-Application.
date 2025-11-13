import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { restaurantAPI } from '../services/api';
import './Restaurants.css';

const Restaurants = () => {
  const { user } = useContext(AuthContext);
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadRestaurants();
  }, []);

  const loadRestaurants = async () => {
    try {
      const response = await restaurantAPI.getAll();
      setRestaurants(response.data);
    } catch (error) {
      console.error('Error loading restaurants:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredRestaurants = restaurants.filter(restaurant => {
    if (filter === 'all') return true;
    return restaurant.cuisine.some(c => c.toLowerCase().includes(filter.toLowerCase()));
  });

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="restaurants-page">
      <div className="page-header">
        <h1>Restaurants</h1>
        <p>Discover delicious food from restaurants in {user.location}</p>
      </div>

      <div className="filters">
        <button
          className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All Cuisines
        </button>
        <button
          className={`filter-btn ${filter === 'indian' ? 'active' : ''}`}
          onClick={() => setFilter('indian')}
        >
          Indian
        </button>
        <button
          className={`filter-btn ${filter === 'american' ? 'active' : ''}`}
          onClick={() => setFilter('american')}
        >
          American
        </button>
        <button
          className={`filter-btn ${filter === 'italian' ? 'active' : ''}`}
          onClick={() => setFilter('italian')}
        >
          Italian
        </button>
      </div>

      <div className="restaurants-grid">
        {filteredRestaurants.map(restaurant => (
          <div key={restaurant._id} className="restaurant-card card">
            <div className="restaurant-image">
              <img src={restaurant.image} alt={restaurant.name} />
              <div className="restaurant-rating">
                ⭐ {restaurant.rating}
              </div>
            </div>
            <div className="restaurant-content">
              <h3>{restaurant.name}</h3>
              <p className="restaurant-address">{restaurant.address}</p>
              <div className="restaurant-cuisines">
                {restaurant.cuisine.map((c, index) => (
                  <span key={index} className="cuisine-badge">{c}</span>
                ))}
              </div>
              <div className="restaurant-footer">
                <span className="location-badge">
                  📍 {restaurant.location}
                </span>
                <Link
                  to={`/restaurants/${restaurant._id}`}
                  className="btn btn-primary btn-sm"
                >
                  View Menu
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredRestaurants.length === 0 && (
        <div className="no-results">
          <h2>No restaurants found</h2>
          <p>Try changing your filter or check back later.</p>
        </div>
      )}
    </div>
  );
};

export default Restaurants;
