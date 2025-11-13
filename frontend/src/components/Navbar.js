import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);

  if (!user) {
    return null;
  }

  return (
    <nav className="navbar">
      <div className="navbar-content">
        <Link to="/" className="navbar-brand">
          ZawFood
        </Link>

        <div className="navbar-menu">
          <Link to="/" className="navbar-link">
            Dashboard
          </Link>
          <Link to="/restaurants" className="navbar-link">
            Restaurants
          </Link>
          <Link to="/orders" className="navbar-link">
            Orders
          </Link>
          {user.role === 'ADMIN' && (
            <Link to="/payment-methods" className="navbar-link">
              Payment Methods
            </Link>
          )}
        </div>

        <div className="navbar-user">
          <div className="user-badge">
            <strong>{user.name}</strong> ({user.role}) - {user.location}
          </div>
          <button onClick={logout} className="btn-logout">
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
