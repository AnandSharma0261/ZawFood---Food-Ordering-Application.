import React, { useState, useEffect } from 'react';
import { paymentAPI } from '../services/api';
import './PaymentMethods.css';

const PaymentMethods = () => {
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    type: 'credit_card',
    cardNumber: '',
    cardHolderName: '',
    expiryDate: '',
    upiId: '',
    walletId: '',
    isDefault: false
  });
  const [message, setMessage] = useState(null);

  useEffect(() => {
    loadPaymentMethods();
  }, []);

  const loadPaymentMethods = async () => {
    try {
      const response = await paymentAPI.getAll();
      setPaymentMethods(response.data);
    } catch (error) {
      console.error('Error loading payment methods:', error);
      setMessage({ type: 'error', text: 'Failed to load payment methods' });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const details = {};
    if (formData.type === 'credit_card' || formData.type === 'debit_card') {
      details.cardNumber = formData.cardNumber;
      details.cardHolderName = formData.cardHolderName;
      details.expiryDate = formData.expiryDate;
    } else if (formData.type === 'upi') {
      details.upiId = formData.upiId;
    } else if (formData.type === 'wallet') {
      details.walletId = formData.walletId;
    }

    try {
      if (editingId) {
        await paymentAPI.update(editingId, {
          type: formData.type,
          details,
          isDefault: formData.isDefault
        });
        setMessage({ type: 'success', text: 'Payment method updated successfully' });
      } else {
        await paymentAPI.add({
          type: formData.type,
          details,
          isDefault: formData.isDefault
        });
        setMessage({ type: 'success', text: 'Payment method added successfully' });
      }

      await loadPaymentMethods();
      resetForm();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to save payment method'
      });
    }
  };

  const handleEdit = (payment) => {
    setEditingId(payment._id);
    setFormData({
      type: payment.type,
      cardNumber: payment.details?.cardNumber || '',
      cardHolderName: payment.details?.cardHolderName || '',
      expiryDate: payment.details?.expiryDate || '',
      upiId: payment.details?.upiId || '',
      walletId: payment.details?.walletId || '',
      isDefault: payment.isDefault
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this payment method?')) {
      return;
    }

    try {
      await paymentAPI.delete(id);
      setMessage({ type: 'success', text: 'Payment method deleted successfully' });
      await loadPaymentMethods();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to delete payment method'
      });
    }
  };

  const resetForm = () => {
    setFormData({
      type: 'credit_card',
      cardNumber: '',
      cardHolderName: '',
      expiryDate: '',
      upiId: '',
      walletId: '',
      isDefault: false
    });
    setShowForm(false);
    setEditingId(null);
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="payment-methods-page">
      <div className="page-header">
        <h1>Payment Methods</h1>
        <p>Manage your payment methods (Admin only)</p>
      </div>

      {message && (
        <div className={`alert alert-${message.type}`}>
          {message.text}
        </div>
      )}

      {!showForm && (
        <button onClick={() => setShowForm(true)} className="btn btn-primary mb-3">
          + Add Payment Method
        </button>
      )}

      {showForm && (
        <div className="card mb-3">
          <h2>{editingId ? 'Edit Payment Method' : 'Add New Payment Method'}</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Payment Type</label>
              <select
                className="form-select"
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                required
              >
                <option value="credit_card">Credit Card</option>
                <option value="debit_card">Debit Card</option>
                <option value="upi">UPI</option>
                <option value="wallet">Wallet</option>
              </select>
            </div>

            {(formData.type === 'credit_card' || formData.type === 'debit_card') && (
              <>
                <div className="form-group">
                  <label className="form-label">Card Number</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.cardNumber}
                    onChange={(e) => setFormData({ ...formData, cardNumber: e.target.value })}
                    placeholder="**** **** **** 1234"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Card Holder Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.cardHolderName}
                    onChange={(e) => setFormData({ ...formData, cardHolderName: e.target.value })}
                    placeholder="John Doe"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Expiry Date</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.expiryDate}
                    onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                    placeholder="MM/YY"
                    required
                  />
                </div>
              </>
            )}

            {formData.type === 'upi' && (
              <div className="form-group">
                <label className="form-label">UPI ID</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.upiId}
                  onChange={(e) => setFormData({ ...formData, upiId: e.target.value })}
                  placeholder="username@upi"
                  required
                />
              </div>
            )}

            {formData.type === 'wallet' && (
              <div className="form-group">
                <label className="form-label">Wallet ID</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.walletId}
                  onChange={(e) => setFormData({ ...formData, walletId: e.target.value })}
                  placeholder="wallet_123456"
                  required
                />
              </div>
            )}

            <div className="form-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={formData.isDefault}
                  onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
                />
                <span>Set as default payment method</span>
              </label>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                {editingId ? 'Update' : 'Add'} Payment Method
              </button>
              <button type="button" onClick={resetForm} className="btn btn-secondary">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="payment-methods-list">
        {paymentMethods.length > 0 ? (
          paymentMethods.map(payment => (
            <div key={payment._id} className="payment-card card">
              <div className="payment-header">
                <div className="payment-type">
                  <span className="payment-icon">
                    {payment.type === 'credit_card' && '💳'}
                    {payment.type === 'debit_card' && '💳'}
                    {payment.type === 'upi' && '📱'}
                    {payment.type === 'wallet' && '👛'}
                  </span>
                  <strong>{payment.type.replace('_', ' ').toUpperCase()}</strong>
                </div>
                {payment.isDefault && <span className="badge badge-confirmed">Default</span>}
              </div>

              <div className="payment-details">
                {payment.type === 'credit_card' || payment.type === 'debit_card' ? (
                  <>
                    <p><strong>Card Number:</strong> {payment.details.cardNumber}</p>
                    <p><strong>Card Holder:</strong> {payment.details.cardHolderName}</p>
                    <p><strong>Expiry:</strong> {payment.details.expiryDate}</p>
                  </>
                ) : payment.type === 'upi' ? (
                  <p><strong>UPI ID:</strong> {payment.details.upiId}</p>
                ) : (
                  <p><strong>Wallet ID:</strong> {payment.details.walletId}</p>
                )}
              </div>

              <div className="payment-actions">
                <button onClick={() => handleEdit(payment)} className="btn btn-secondary btn-sm">
                  Edit
                </button>
                <button onClick={() => handleDelete(payment._id)} className="btn btn-danger btn-sm">
                  Delete
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="no-results">
            <h2>No payment methods found</h2>
            <p>Add your first payment method to start ordering.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentMethods;
