import React, { useEffect, useState } from "react";
import "./Dashboard.css";

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
  });

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const token = localStorage.getItem("authToken");
      const headers = {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
      };

      const [usersRes, productsRes, ordersRes] = await Promise.all([
        fetch("/api/users/count", { headers }),
        fetch("/api/products/count", { headers }),
        fetch("/api/orders/stats", { headers }),
      ]);

      const usersData = await usersRes.json();
      const productsData = await productsRes.json();
      const ordersData = await ordersRes.json();

      setStats({
        totalUsers: usersData.count || 0,
        totalProducts: productsData.count || 0,
        totalOrders: ordersData.totalOrders || 0,
        totalRevenue: ordersData.totalRevenue || 0,
      });
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
    }
  };

  const statCards = [
    { title: "Total Users", value: stats.totalUsers, color: "#6c5ce7" },
    { title: "Total Products", value: stats.totalProducts, color: "#00b894" },
    { title: "Total Orders", value: stats.totalOrders, color: "#fdcb6e" },
    { title: "Total Revenue", value: `$${stats.totalRevenue.toLocaleString()}`, color: "#e17055" },
  ];

  return (
    <div className="dashboard">
      <h2>Dashboard Overview</h2>
      <div className="stats-grid">
        {statCards.map((stat, index) => (
          <div key={index} className="stat-card" style={{ borderTopColor: stat.color }}>
            <h3>{stat.title}</h3>
            <p className="stat-value">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="dashboard-sections">
        <div className="dashboard-section">
          <h3>Recent Activity</h3>
          <p className="placeholder-text">No recent activity to display</p>
        </div>
        <div className="dashboard-section">
          <h3>Quick Actions</h3>
          <div className="quick-actions">
            <button className="action-btn">Add Product</button>
            <button className="action-btn">View Orders</button>
            <button className="action-btn">Manage Users</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
