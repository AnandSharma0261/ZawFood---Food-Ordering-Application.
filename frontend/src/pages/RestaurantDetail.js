import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { restaurantAPI, orderAPI, paymentAPI } from '../services/api';
import './RestaurantDetail.css';

const RestaurantDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, hasRole } = useContext(AuthContext);
  const [restaurant, setRestaurant] = useState(null);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [showCheckout, setShowCheckout] = useState(false);
  const [orderLoading, setOrderLoading] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    loadRestaurant();
    if (hasRole(['ADMIN', 'MANAGER'])) {
      loadPaymentMethods();
    }
  }, [id]);

  const loadRestaurant = async () => {
    try {
      const response = await restaurantAPI.getById(id);
      setRestaurant(response.data);
    } catch (error) {
      console.error('Error loading restaurant:', error);
      setMessage({ type: 'error', text: 'Failed to load restaurant' });
    } finally {
      setLoading(false);
    }
  };

  const loadPaymentMethods = async () => {
    try {
      const response = await paymentAPI.getAll();
      setPaymentMethods(response.data);
      if (response.data.length > 0) {
        const defaultMethod = response.data.find(pm => pm.isDefault);
        setSelectedPaymentMethod(defaultMethod?._id || response.data[0]._id);
      }
    } catch (error) {
      console.error('Error loading payment methods:', error);
    }
  };

  const addToCart = (menuItem) => {
    const existingItem = cart.find(item => item.menuItemId === menuItem._id);

    if (existingItem) {
      setCart(cart.map(item =>
        item.menuItemId === menuItem._id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, {
        menuItemId: menuItem._id,
        name: menuItem.name,
        price: menuItem.price,
        quantity: 1
      }]);
    }

    setMessage({ type: 'success', text: `${menuItem.name} added to cart!` });
    setTimeout(() => setMessage(null), 3000);
  };

  const updateQuantity = (menuItemId, change) => {
    setCart(cart.map(item => {
      if (item.menuItemId === menuItemId) {
        const newQuantity = item.quantity + change;
        return newQuantity > 0 ? { ...item, quantity: newQuantity } : null;
      }
      return item;
    }).filter(Boolean));
  };

  const removeFromCart = (menuItemId) => {
    setCart(cart.filter(item => item.menuItemId !== menuItemId));
  };

  const getCartTotal = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const handleCheckout = () => {
    if (!hasRole(['ADMIN', 'MANAGER'])) {
      setMessage({
        type: 'error',
        text: 'Only Admin and Manager can place orders. Members cannot checkout.'
      });
      return;
    }

    if (cart.length === 0) {
      setMessage({ type: 'error', text: 'Your cart is empty!' });
      return;
    }

    setShowCheckout(true);
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    if (!selectedPaymentMethod) {
      setMessage({ type: 'error', text: 'Please select a payment method' });
      return;
    }

    if (!deliveryAddress.trim()) {
      setMessage({ type: 'error', text: 'Please enter delivery address' });
      return;
    }

    setOrderLoading(true);

    try {
      const orderData = {
        restaurantId: restaurant._id,
        items: cart.map(item => ({
          menuItemId: item.menuItemId,
          quantity: item.quantity
        })),
        paymentMethodId: selectedPaymentMethod,
        deliveryAddress
      };

      const response = await orderAPI.create(orderData);

      setMessage({
        type: 'success',
        text: `Order placed successfully! Order #${response.data.orderNumber}`
      });

      setTimeout(() => {
        navigate('/orders');
      }, 2000);
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to place order'
      });
    } finally {
      setOrderLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!restaurant) {
    return <div className="alert alert-error">Restaurant not found</div>;
  }

  const canOrder = hasRole(['ADMIN', 'MANAGER']);

  return (
    <div className="restaurant-detail-page">
      {message && (
        <div className={`alert alert-${message.type}`}>
          {message.text}
        </div>
      )}

      <div className="restaurant-header card">
        <img src={restaurant.image} alt={restaurant.name} />
        <div className="restaurant-info">
          <h1>{restaurant.name}</h1>
          <p className="restaurant-address">{restaurant.address}</p>
          <div className="restaurant-meta">
            <span className="rating">⭐ {restaurant.rating}</span>
            <span className="location">📍 {restaurant.location}</span>
            <div className="cuisines">
              {restaurant.cuisine.map((c, i) => (
                <span key={i} className="cuisine-badge">{c}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {!canOrder && (
        <div className="alert alert-info">
          ℹ️ You can view the menu, but only Admin and Manager can place orders. Members cannot checkout.
        </div>
      )}

      <div className="content-grid">
        <div className="menu-section">
          <h2>Menu</h2>
          <div className="menu-grid">
            {restaurant.menu && restaurant.menu.map(item => (
              <div key={item._id} className="menu-item card">
                <div className="menu-item-content">
                  <div className="menu-item-header">
                    <h3>{item.name}</h3>
                    {item.isVegetarian && <span className="veg-badge">🌱 Veg</span>}
                  </div>
                  <p className="menu-item-description">{item.description}</p>
                  <div className="menu-item-footer">
                    <span className="menu-item-price">
                      {restaurant.location === 'India' ? '₹' : '$'}
                      {item.price}
                    </span>
                    <span className="menu-item-category">{item.category}</span>
                  </div>
                </div>
                {canOrder && item.isAvailable && (
                  <button
                    onClick={() => addToCart(item)}
                    className="btn btn-primary btn-sm"
                  >
                    Add to Cart
                  </button>
                )}
                {!item.isAvailable && (
                  <span className="unavailable-badge">Unavailable</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {canOrder && cart.length > 0 && (
          <div className="cart-section">
            <div className="cart-card card sticky">
              <h2>Your Cart</h2>
              <div className="cart-items">
                {cart.map(item => (
                  <div key={item.menuItemId} className="cart-item">
                    <div className="cart-item-info">
                      <strong>{item.name}</strong>
                      <span>
                        {restaurant.location === 'India' ? '₹' : '$'}
                        {item.price} × {item.quantity}
                      </span>
                    </div>
                    <div className="cart-item-actions">
                      <button
                        onClick={() => updateQuantity(item.menuItemId, -1)}
                        className="qty-btn"
                      >
                        -
                      </button>
                      <span className="qty">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.menuItemId, 1)}
                        className="qty-btn"
                      >
                        +
                      </button>
                      <button
                        onClick={() => removeFromCart(item.menuItemId)}
                        className="remove-btn"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="cart-total">
                <strong>Total:</strong>
                <strong>
                  {restaurant.location === 'India' ? '₹' : '$'}
                  {getCartTotal().toFixed(2)}
                </strong>
              </div>

              {!showCheckout ? (
                <button
                  onClick={handleCheckout}
                  className="btn btn-success btn-block"
                >
                  Proceed to Checkout
                </button>
              ) : (
                <form onSubmit={handlePlaceOrder} className="checkout-form">
                  <div className="form-group">
                    <label className="form-label">Payment Method</label>
                    <select
                      className="form-select"
                      value={selectedPaymentMethod}
                      onChange={(e) => setSelectedPaymentMethod(e.target.value)}
                      required
                    >
                      <option value="">Select Payment Method</option>
                      {paymentMethods.map(pm => (
                        <option key={pm._id} value={pm._id}>
                          {pm.type.replace('_', ' ').toUpperCase()}
                          {pm.isDefault && ' (Default)'}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Delivery Address</label>
                    <textarea
                      className="form-input"
                      rows="3"
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="Enter delivery address"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn btn-success btn-block"
                    disabled={orderLoading}
                  >
                    {orderLoading ? 'Placing Order...' : 'Place Order'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCheckout(false)}
                    className="btn btn-secondary btn-block mt-2"
                  >
                    Back to Cart
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RestaurantDetail;
