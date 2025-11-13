import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { orderAPI } from '../services/api';
import './OrderDetail.css';

const OrderDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, hasRole } = useContext(AuthContext);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [showCancelForm, setShowCancelForm] = useState(false);

  useEffect(() => {
    loadOrder();
  }, [id]);

  const loadOrder = async () => {
    try {
      const response = await orderAPI.getById(id);
      setOrder(response.data);
    } catch (error) {
      console.error('Error loading order:', error);
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to load order'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCancelOrder = async (e) => {
    e.preventDefault();

    if (!cancelReason.trim()) {
      setMessage({ type: 'error', text: 'Please provide a cancellation reason' });
      return;
    }

    setActionLoading(true);

    try {
      await orderAPI.cancel(id, cancelReason);
      setMessage({ type: 'success', text: 'Order cancelled successfully' });
      setShowCancelForm(false);
      await loadOrder();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to cancel order'
      });
    } finally {
      setActionLoading(false);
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

  const canCancelOrder = () => {
    if (!order) return false;
    if (!hasRole(['ADMIN', 'MANAGER'])) return false;
    return order.status !== 'delivered' && order.status !== 'cancelled';
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="alert alert-error">
        <h2>Order not found</h2>
        <button onClick={() => navigate('/orders')} className="btn btn-primary mt-2">
          Back to Orders
        </button>
      </div>
    );
  }

  return (
    <div className="order-detail-page">
      {message && (
        <div className={`alert alert-${message.type}`}>
          {message.text}
        </div>
      )}

      <div className="order-detail-header">
        <button onClick={() => navigate('/orders')} className="btn-back">
          ← Back to Orders
        </button>
        <h1>Order Details</h1>
      </div>

      <div className="order-detail-grid">
        <div className="order-main">
          <div className="card">
            <div className="order-status-header">
              <div>
                <h2>Order #{order.orderNumber}</h2>
                <p>{new Date(order.createdAt).toLocaleString()}</p>
              </div>
              <span className={`badge badge-large ${getStatusBadgeClass(order.status)}`}>
                {order.status.replace('_', ' ').toUpperCase()}
              </span>
            </div>
          </div>

          <div className="card">
            <h3>Restaurant</h3>
            <div className="restaurant-info">
              <h4>{order.restaurant?.name}</h4>
              <p>{order.restaurant?.address}</p>
              <div className="cuisines">
                {order.restaurant?.cuisine?.map((c, i) => (
                  <span key={i} className="cuisine-badge">{c}</span>
                ))}
              </div>
            </div>
          </div>

          <div className="card">
            <h3>Order Items</h3>
            <div className="order-items">
              {order.items.map((item, index) => (
                <div key={index} className="order-item">
                  <div className="item-info">
                    <strong>{item.menuItem.name}</strong>
                    <span className="item-category">{item.menuItem.category}</span>
                  </div>
                  <div className="item-pricing">
                    <span className="item-quantity">Qty: {item.quantity}</span>
                    <span className="item-price">
                      {order.location === 'India' ? '₹' : '$'}
                      {item.price.toFixed(2)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <div className="order-total">
              <strong>Total Amount:</strong>
              <strong className="total-amount">
                {order.location === 'India' ? '₹' : '$'}
                {order.totalAmount.toFixed(2)}
              </strong>
            </div>
          </div>

          {order.status === 'cancelled' && order.cancellationReason && (
            <div className="card cancellation-info">
              <h3>Cancellation Information</h3>
              <p><strong>Reason:</strong> {order.cancellationReason}</p>
              {order.cancelledAt && (
                <p><strong>Cancelled At:</strong> {new Date(order.cancelledAt).toLocaleString()}</p>
              )}
            </div>
          )}
        </div>

        <div className="order-sidebar">
          <div className="card">
            <h3>Delivery Information</h3>
            <div className="info-section">
              <p><strong>Address:</strong></p>
              <p>{order.deliveryAddress}</p>
              <p><strong>Location:</strong> 📍 {order.location}</p>
            </div>
          </div>

          <div className="card">
            <h3>Payment Information</h3>
            <div className="info-section">
              <p><strong>Method:</strong> {order.paymentMethod.type.replace('_', ' ').toUpperCase()}</p>
              <p><strong>Status:</strong>{' '}
                <span className={`badge ${order.paymentStatus === 'completed' ? 'badge-delivered' : 'badge-pending'}`}>
                  {order.paymentStatus}
                </span>
              </p>
            </div>
          </div>

          {(user.role === 'ADMIN' || user.role === 'MANAGER') && (
            <div className="card">
              <h3>Customer Information</h3>
              <div className="info-section">
                <p><strong>Name:</strong> {order.user?.name}</p>
                <p><strong>Email:</strong> {order.user?.email}</p>
                <p><strong>Role:</strong>{' '}
                  <span className={`badge badge-${order.user?.role.toLowerCase()}`}>
                    {order.user?.role}
                  </span>
                </p>
                <p><strong>Location:</strong> {order.user?.location}</p>
              </div>
            </div>
          )}

          {canCancelOrder() && (
            <div className="card">
              <h3>Actions</h3>
              {!showCancelForm ? (
                <button
                  onClick={() => setShowCancelForm(true)}
                  className="btn btn-danger btn-block"
                >
                  Cancel Order
                </button>
              ) : (
                <form onSubmit={handleCancelOrder}>
                  <div className="form-group">
                    <label className="form-label">Cancellation Reason</label>
                    <textarea
                      className="form-input"
                      rows="4"
                      value={cancelReason}
                      onChange={(e) => setCancelReason(e.target.value)}
                      placeholder="Enter reason for cancellation"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn btn-danger btn-block"
                    disabled={actionLoading}
                  >
                    {actionLoading ? 'Cancelling...' : 'Confirm Cancellation'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCancelForm(false)}
                    className="btn btn-secondary btn-block mt-2"
                  >
                    Back
                  </button>
                </form>
              )}
            </div>
          )}

          {!canCancelOrder() && order.status !== 'cancelled' && order.status !== 'delivered' && (
            <div className="alert alert-info">
              ℹ️ Only Admin and Manager can cancel orders.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
