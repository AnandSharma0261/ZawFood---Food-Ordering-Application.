import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import './Login.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate('/');
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(email, password);

    if (result.success) {
      navigate('/');
    } else {
      setError(result.message);
      setLoading(false);
    }
  };

  const quickLogin = (userEmail) => {
    setEmail(userEmail);
    setPassword('password123');
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1 className="login-title">Welcome to ZawFood</h1>
        <p className="login-subtitle">Sign in to order delicious food</p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="Enter your email"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Enter your password"
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="quick-login">
          <h3>Quick Login (Demo)</h3>
          <div className="quick-login-grid">
            <button
              onClick={() => quickLogin('nick.fury@zawfood.com')}
              className="quick-login-btn admin"
            >
              <strong>Nick Fury</strong>
              <span>ADMIN - India</span>
            </button>
            <button
              onClick={() => quickLogin('captain.marvel@zawfood.com')}
              className="quick-login-btn manager"
            >
              <strong>Captain Marvel</strong>
              <span>MANAGER - India</span>
            </button>
            <button
              onClick={() => quickLogin('captain.america@zawfood.com')}
              className="quick-login-btn manager"
            >
              <strong>Captain America</strong>
              <span>MANAGER - America</span>
            </button>
            <button
              onClick={() => quickLogin('thanos@zawfood.com')}
              className="quick-login-btn member"
            >
              <strong>Thanos</strong>
              <span>MEMBER - India</span>
            </button>
            <button
              onClick={() => quickLogin('thor@zawfood.com')}
              className="quick-login-btn member"
            >
              <strong>Thor</strong>
              <span>MEMBER - India</span>
            </button>
            <button
              onClick={() => quickLogin('travis@zawfood.com')}
              className="quick-login-btn member"
            >
              <strong>Travis</strong>
              <span>MEMBER - America</span>
            </button>
          </div>
          <p className="quick-login-note">All demo accounts use password: <strong>password123</strong></p>
        </div>
      </div>
    </div>
  );
};

export default Login;
