import React, { useEffect, useState } from "react";
import { getData } from "../../api/api";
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
      const [usersData, productsData, ordersData] = await Promise.all([
        getData("/users/count"),
        getData("/products/count"),
        getData("/orders/stats"),
      ]);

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
    { title: "Total Users", value: stats.totalUsers, color: "#a67c52" },
    { title: "Total Products", value: stats.totalProducts, color: "#757561" },
    { title: "Total Orders", value: stats.totalOrders, color: "#df8265" },
    { title: "Total Revenue", value: `$${stats.totalRevenue.toLocaleString()}`, color: "#d15e5e" },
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
