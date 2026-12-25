import React, { useState } from "react";
import { Outlet, Link, NavLink, useLocation } from "react-router-dom";
import { FaHome, FaUsers, FaBox, FaShoppingCart, FaBars, FaSignOutAlt } from "react-icons/fa";
import "./AdminLayout.css";

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const location = useLocation();

  const navItems = [
    { path: "/admin", label: "Dashboard", icon: FaHome },
    { path: "/admin/users", label: "Users", icon: FaUsers },
    { path: "/admin/products", label: "Products", icon: FaBox },
    { path: "/admin/orders", label: "Orders", icon: FaShoppingCart },
  ];

  return (
    <div className="admin-container">
      <aside className={`admin-sidebar ${sidebarOpen ? "open" : "closed"}`}>
        <div className="admin-header">
          <h2>Admin Panel</h2>
          <button
            className="toggle-btn"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            <FaBars />
          </button>
        </div>

        <nav className="admin-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
              >
                <Icon />
                {sidebarOpen && <span>{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        <div className="admin-footer">
          <Link to="/" className="back-to-store">
            <FaSignOutAlt />
            {sidebarOpen && <span>Back to Store</span>}
          </Link>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <h1>{navItems.find((item) => item.path === location.pathname)?.label || "Admin"}</h1>
        </header>
        <div className="admin-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
