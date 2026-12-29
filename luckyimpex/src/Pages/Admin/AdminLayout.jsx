import React, { useState, useEffect } from "react";
import { Outlet, Link, NavLink, useLocation } from "react-router-dom";
import { FaHome, FaUsers, FaBox, FaShoppingCart, FaStar, FaBars, FaSignOutAlt, FaTimes } from "react-icons/fa";
import "./AdminLayout.css";
const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    // Close mobile menu when route changes
    setMobileMenuOpen(false);
  }, [location.pathname]);
  useEffect(() => {
    // Handle responsive sidebar state
    const handleResize = () => {
      if (window.innerWidth <= 768) {
        setSidebarOpen(false);
      } else {
        setSidebarOpen(true);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const navItems = [
    { path: "/admin", label: "Dashboard", icon: FaHome },
    { path: "/admin/users", label: "Users", icon: FaUsers },
    { path: "/admin/products", label: "Products", icon: FaBox },
    { path: "/admin/orders", label: "Orders", icon: FaShoppingCart },
    { path: "/admin/reviews", label: "Reviews", icon: FaStar },
  ];

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  return (
    <div className="admin-container">
      {/* Mobile Overlay */}
      <div
        className={`admin-overlay ${mobileMenuOpen ? 'active' : ''}`}
        onClick={toggleMobileMenu}
      />

      <aside className={`admin-sidebar ${sidebarOpen ? "open" : "closed"} ${mobileMenuOpen ? "open" : ""}`}>
        <div className="admin-header">
          <h2>Admin Panel</h2>
          <button
            className="toggle-btn"
            onClick={() => {
              if (window.innerWidth <= 768) {
                toggleMobileMenu();
              } else {
                setSidebarOpen(!sidebarOpen);
              }
            }}
          >
            {window.innerWidth <= 768 ? <FaTimes /> : <FaBars />}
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
                onClick={() => {
                  if (window.innerWidth <= 768) {
                    setMobileMenuOpen(false);
                  }
                }}
              >
                <Icon />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="admin-footer">
          <Link to="/" className="back-to-store">
            <FaSignOutAlt />
            <span>Back to Store</span>
          </Link>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <button
            className="mobile-menu-toggle"
            onClick={toggleMobileMenu}
          >
            <FaBars />
          </button>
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
