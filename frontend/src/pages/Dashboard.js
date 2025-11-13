import React, { useContext, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { orderAPI, restaurantAPI } from '../services/api';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRestaurants: 0,
    recentOrders: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [ordersRes, restaurantsRes] = await Promise.all([
        orderAPI.getAll(),
        restaurantAPI.getAll()
      ]);

      setStats({
        totalOrders: ordersRes.count,
        totalRestaurants: restaurantsRes.count,
        recentOrders: ordersRes.data.slice(0, 5)
      });
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadgeClass = (status) => {
    const statusMap = {
      pending: 'badge-pending',
      confirmed: 'badge-confirmed',
      delivered: 'badge-delivered',
      cancelled: 'badge-cancelled'
    };
    return statusMap[status] || 'badge-pending';
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Welcome, {user.name}!</h1>
        <p className="dashboard-subtitle">
          Role: <span className={`badge badge-${user.role.toLowerCase()}`}>{user.role}</span>
          {' '} | Location: <strong>{user.location}</strong>
        </p>
      </div>

      <div className="permissions-card card">
        <h2>Your Permissions</h2>
        <div className="permissions-grid">
          <div className="permission-item">
            <span className="permission-icon">👁️</span>
            <div>
              <strong>View Restaurants & Menu</strong>
              <p>Browse all restaurants and menu items in your location</p>
            </div>
          </div>

          <div className="permission-item">
            <span className="permission-icon">🛒</span>
            <div>
              <strong>Create Orders</strong>
              <p>{user.role === 'MEMBER' ? 'You cannot place orders (Members are restricted)' : 'Add items to cart and create orders'}</p>
            </div>
          </div>

          <div className="permission-item">
            <span className="permission-icon">💳</span>
            <div>
              <strong>Checkout & Pay</strong>
              <p>{['ADMIN', 'MANAGER'].includes(user.role) ? 'Place orders with payment' : 'You cannot checkout orders'}</p>
            </div>
          </div>

          <div className="permission-item">
            <span className="permission-icon">❌</span>
            <div>
              <strong>Cancel Orders</strong>
              <p>{['ADMIN', 'MANAGER'].includes(user.role) ? 'Cancel any order' : 'You cannot cancel orders'}</p>
            </div>
          </div>

          <div className="permission-item">
            <span className="permission-icon">💰</span>
            <div>
              <strong>Payment Methods</strong>
              <p>{user.role === 'ADMIN' ? 'Add, update, and manage payment methods' : 'You cannot manage payment methods'}</p>
            </div>
          </div>

          {user.role !== 'ADMIN' && (
            <div className="permission-item location-restriction">
              <span className="permission-icon">🌍</span>
              <div>
                <strong>Location Restriction</strong>
                <p>You can only access data from <strong>{user.location}</strong></p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card card">
          <div className="stat-icon">🏪</div>
          <div className="stat-content">
            <h3>{stats.totalRestaurants}</h3>
            <p>Restaurants Available</p>
          </div>
          <Link to="/restaurants" className="stat-link">View All →</Link>
        </div>

        <div className="stat-card card">
          <div className="stat-icon">📦</div>
          <div className="stat-content">
            <h3>{stats.totalOrders}</h3>
            <p>Total Orders</p>
          </div>
          <Link to="/orders" className="stat-link">View All →</Link>
        </div>

        {user.role === 'ADMIN' && (
          <div className="stat-card card">
            <div className="stat-icon">💳</div>
            <div className="stat-content">
              <h3>Manage</h3>
              <p>Payment Methods</p>
            </div>
            <Link to="/payment-methods" className="stat-link">Manage →</Link>
          </div>
        )}
      </div>

      {stats.recentOrders.length > 0 && (
        <div className="recent-orders card">
          <h2>Recent Orders</h2>
          <div className="orders-table">
            <table>
              <thead>
                <tr>
                  <th>Order Number</th>
                  <th>Restaurant</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentOrders.map(order => (
                  <tr key={order._id}>
                    <td><strong>{order.orderNumber}</strong></td>
                    <td>{order.restaurant?.name}</td>
                    <td>
                      {order.location === 'India' ? '₹' : '$'}
                      {order.totalAmount.toFixed(2)}
                    </td>
                    <td>
                      <span className={`badge ${getStatusBadgeClass(order.status)}`}>
                        {order.status}
                      </span>
                    </td>
                    <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                    <td>
                      <Link to={`/orders/${order._id}`} className="btn-link">
                        View Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="quick-actions card">
        <h2>Quick Actions</h2>
        <div className="actions-grid">
          <Link to="/restaurants" className="action-btn">
            <span className="action-icon">🍽️</span>
            <span>Browse Restaurants</span>
          </Link>
          <Link to="/orders" className="action-btn">
            <span className="action-icon">📋</span>
            <span>View My Orders</span>
          </Link>
          {user.role === 'ADMIN' && (
            <Link to="/payment-methods" className="action-btn">
              <span className="action-icon">💳</span>
              <span>Manage Payments</span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
