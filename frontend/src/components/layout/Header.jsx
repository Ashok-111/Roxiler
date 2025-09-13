import React from "react";
import { useAuth } from "../../context/AuthContext";

const Header = () => {
  const { user, logout } = useAuth();

  return (
    <header className="dashboard-header">
      <div className="header-content">
        <h1 className="logo-text">Store Ratings</h1>

        {user && (
          <div className="user-info">
            <span className="welcome-text">
              Welcome, <strong>{user.name}</strong> ({user.role})
            </span>
            <button onClick={logout} className="btn-secondary logout-btn">
              Logout
            </button>
          </div>
        )}
      </div>

      {/* Some CSS (you can move this to your CSS file) */}
      <style jsx>{`
        .dashboard-header {
          background: #f5f7ff;
          border-bottom: 1px solid #ddd;
          padding: 1rem 2rem;
          display: flex;
          justify-content: center;
        }

        .header-content {
          width: 100%;
          max-width: 1200px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .logo-text {
          font-size: 1.5rem;
          font-weight: bold;
          color: #333;
        }

        .user-info {
          display: flex;
          gap: 1rem;
          align-items: center;
        }

        .welcome-text {
          font-size: 0.95rem;
          color: #444;
        }

        .btn-secondary.logout-btn {
          padding: 0.4rem 0.9rem;
          border: none;
          border-radius: 6px;
          background-color: #ff4d4f;
          color: #fff;
          cursor: pointer;
          font-size: 0.9rem;
          transition: background-color 0.3s ease, transform 0.2s ease;
        }

        .btn-secondary.logout-btn:hover {
          background-color: #d9363e;
          transform: scale(1.05);
        }
      `}</style>
    </header>
  );
};

export default Header;
