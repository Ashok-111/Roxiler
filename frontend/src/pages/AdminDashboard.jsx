import React, { useEffect, useState, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import Header from "../components/layout/Header";

const AdminPanel = () => {
  const [overview, setOverview] = useState({ users: 0, stores: 0, ratings: 0 });
  const [allUsers, setAllUsers] = useState([]);
  const [allStores, setAllStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errMsg, setErrMsg] = useState("");

  const { api } = useAuth();

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, storesRes] = await Promise.all([
        api.get("/api/stores/dashboard-stats"),
        api.get("/api/users"),
        api.get("/api/stores"),
      ]);

      setOverview({
        users: statsRes.data.totalUsers,
        stores: statsRes.data.totalStores,
        ratings: statsRes.data.totalRatings,
      });
      setAllUsers(usersRes.data);
      setAllStores(storesRes.data);
    } catch (error) {
      setErrMsg("Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return (
      <div className="dashboard-container">
        <Header />
        <main className="dashboard-content">
          <p>Loading admin panel...</p>
        </main>
      </div>
    );
  }

  if (errMsg) {
    return (
      <div className="dashboard-container">
        <Header />
        <main className="dashboard-content">
          <p className="error-message">{errMsg}</p>
        </main>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <Header />
      <main className="dashboard-content">
        <h2>Administrator Dashboard</h2>

        <section className="stats-grid">
          <div className="stats-card">
            <h3>Total Users</h3>
            <p className="stat-number">{overview.users}</p>
          </div>
          <div className="stats-card">
            <h3>Total Stores</h3>
            <p className="stat-number">{overview.stores}</p>
          </div>
          <div className="stats-card">
            <h3>Total Ratings</h3>
            <p className="stat-number">{overview.ratings}</p>
          </div>
        </section>

        <section>
          <h3>User Directory</h3>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Address</th>
                  <th>Role</th>
                </tr>
              </thead>
              <tbody>
                {allUsers.map((u) => (
                  <tr key={u.id}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{u.address}</td>
                    <td>{u.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h3>Registered Stores</h3>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Address</th>
                  <th>Average Rating</th>
                </tr>
              </thead>
              <tbody>
                {allStores.map((s) => (
                  <tr key={s.id}>
                    <td>{s.name}</td>
                    <td>{s.email}</td>
                    <td>{s.address}</td>
                    <td>{s.overallRating}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
};

export default AdminPanel;
