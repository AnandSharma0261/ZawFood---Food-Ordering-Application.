import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { orderAPI } from '../services/api';
import './Orders.css';

const Orders = () => {
  const { user } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      const response = await orderAPI.getAll();
      setOrders(response.data);
    } catch (error) {
      console.error('Error loading orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadgeClass = (status) => {
    const statusMap = {
      pending: 'badge-pending',
      confirmed: 'badge-confirmed',
      preparing: 'badge-pending',
      out_for_delivery: 'badge-confirmed',
      delivered: 'badge-delivered',
      cancelled: 'badge-cancelled'
    };
    return statusMap[status] || 'badge-pending';
  };

  const filteredOrders = orders.filter(order => {
    if (filter === 'all') return true;
    return order.status === filter;
  });

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="orders-page">
      <div className="page-header">
        <h1>Orders</h1>
        <p>
          {user.role === 'MEMBER' && 'View your order history'}
          {user.role === 'MANAGER' && `Manage orders from ${user.location}`}
          {user.role === 'ADMIN' && 'Manage all orders across locations'}
        </p>
      </div>

      <div className="filters">
        <button
          className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All Orders ({orders.length})
        </button>
        <button
          className={`filter-btn ${filter === 'pending' ? 'active' : ''}`}
          onClick={() => setFilter('pending')}
        >
          Pending
        </button>
        <button
          className={`filter-btn ${filter === 'confirmed' ? 'active' : ''}`}
          onClick={() => setFilter('confirmed')}
        >
          Confirmed
        </button>
        <button
          className={`filter-btn ${filter === 'delivered' ? 'active' : ''}`}
          onClick={() => setFilter('delivered')}
        >
          Delivered
        </button>
        <button
          className={`filter-btn ${filter === 'cancelled' ? 'active' : ''}`}
          onClick={() => setFilter('cancelled')}
        >
          Cancelled
        </button>
      </div>

      {filteredOrders.length > 0 ? (
        <div className="orders-list">
          {filteredOrders.map(order => (
            <div key={order._id} className="order-card card">
              <div className="order-header">
                <div className="order-number">
                  <strong>Order #{order.orderNumber}</strong>
                  <span className={`badge ${getStatusBadgeClass(order.status)}`}>
                    {order.status.replace('_', ' ')}
                  </span>
                </div>
                <div className="order-date">
                  {new Date(order.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </div>
              </div>

              <div className="order-body">
                <div className="order-info">
                  <div className="info-item">
                    <span className="info-label">Restaurant:</span>
                    <span className="info-value">{order.restaurant?.name}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Location:</span>
                    <span className="info-value">📍 {order.location}</span>
                  </div>
                  {(user.role === 'ADMIN' || user.role === 'MANAGER') && (
                    <div className="info-item">
                      <span className="info-label">Customer:</span>
                      <span className="info-value">
                        {order.user?.name} ({order.user?.role})
                      </span>
                    </div>
                  )}
                  <div className="info-item">
                    <span className="info-label">Items:</span>
                    <span className="info-value">{order.items.length} items</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Total:</span>
                    <span className="info-value total">
                      {order.location === 'India' ? '₹' : '$'}
                      {order.totalAmount.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="order-footer">
                <Link to={`/orders/${order._id}`} className="btn btn-primary btn-sm">
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="no-results">
          <h2>No orders found</h2>
          <p>
            {filter === 'all'
              ? "You haven't placed any orders yet."
              : `No orders with status "${filter}".`}
          </p>
          <Link to="/restaurants" className="btn btn-primary mt-3">
            Browse Restaurants
          </Link>
        </div>
      )}
    </div>
  );
};

export default Orders;
