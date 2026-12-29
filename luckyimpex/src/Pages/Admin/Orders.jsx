import React, { useEffect, useState } from "react";
import { getData, putData } from "../../api/api";
import { Package, User, Calendar, DollarSign, CheckCircle, XCircle, Clock, Truck, Ban } from "lucide-react";
import "./Orders.css";

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const data = await getData("/orders");
      setOrders(data.orders || []);
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      await putData(`/orders/${orderId}/status`, { status: newStatus });
      setOrders(
        orders.map((order) =>
          order._id === orderId ? { ...order, status: newStatus } : order
        )
      );
    } catch (error) {
      console.error("Error updating order status:", error);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "pending":
        return <Clock size={16} />;
      case "processing":
        return <Package size={16} />;
      case "shipped":
        return <Truck size={16} />;
      case "delivered":
        return <CheckCircle size={16} />;
      case "cancelled":
        return <XCircle size={16} />;
      default:
        return <Clock size={16} />;
    }
  };

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order._id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customerName?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || order.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const statusCounts = {
    all: orders.length,
    pending: orders.filter((o) => o.status === "pending").length,
    processing: orders.filter((o) => o.status === "processing").length,
    shipped: orders.filter((o) => o.status === "shipped").length,
    delivered: orders.filter((o) => o.status === "delivered").length,
    cancelled: orders.filter((o) => o.status === "cancelled").length,
  };

  if (loading) {
    return <div className="loading">Loading orders...</div>;
  }

  return (
    <div className="orders-page">
      <div className="orders-header">
        <h2>Order Management</h2>
        <div className="header-actions">
          <input
            type="text"
            placeholder="Search orders..."
            className="search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="status-tabs">
        <button
          className={`status-tab ${statusFilter === "all" ? "active" : ""}`}
          onClick={() => setStatusFilter("all")}
        >
          All ({statusCounts.all})
        </button>
        <button
          className={`status-tab ${statusFilter === "pending" ? "active" : ""}`}
          onClick={() => setStatusFilter("pending")}
        >
          Pending ({statusCounts.pending})
        </button>
        <button
          className={`status-tab ${statusFilter === "processing" ? "active" : ""}`}
          onClick={() => setStatusFilter("processing")}
        >
          Processing ({statusCounts.processing})
        </button>
        <button
          className={`status-tab ${statusFilter === "shipped" ? "active" : ""}`}
          onClick={() => setStatusFilter("shipped")}
        >
          Shipped ({statusCounts.shipped})
        </button>
        <button
          className={`status-tab ${statusFilter === "delivered" ? "active" : ""}`}
          onClick={() => setStatusFilter("delivered")}
        >
          Delivered ({statusCounts.delivered})
        </button>
        <button
          className={`status-tab ${statusFilter === "cancelled" ? "active" : ""}`}
          onClick={() => setStatusFilter("cancelled")}
        >
          Cancelled ({statusCounts.cancelled})
        </button>
      </div>

      <div className="orders-table-container">
        {/* Desktop/Tablet Table View */}
        <table className="orders-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Total</th>
              <th>Status</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan="6" className="no-data">No orders found</td>
              </tr>
            ) : (
              filteredOrders.map((order) => (
                <tr key={order._id}>
                  <td className="order-id-cell">
                    <code>#{order._id?.slice(-8) || "N/A"}</code>
                  </td>
                  <td>
                    <div className="customer-cell">
                      <User size={16} />
                      {order.customerName || "N/A"}
                    </div>
                  </td>
                  <td className="price-cell">
                    <DollarSign size={16} />
                    Rs {order.totalAmount || "0.00"}
                  </td>
                  <td>
                    <span className={`status-badge ${order.status || "pending"}`}>
                      {getStatusIcon(order.status)}
                      {order.status || "pending"}
                    </span>
                  </td>
                  <td className="date-cell">
                    <Calendar size={16} />
                    {order.createdAt
                      ? new Date(order.createdAt).toLocaleDateString()
                      : "N/A"}
                  </td>
                  <td>
                    <select
                      className="status-select"
                      value={order.status || "pending"}
                      onChange={(e) => handleUpdateStatus(order._id, e.target.value)}
                    >
                      <option value="pending">Pending</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* Mobile Card View */}
        <div className="orders-cards">
          {filteredOrders.length === 0 ? (
            <div className="no-data">No orders found</div>
          ) : (
            filteredOrders.map((order) => (
              <div key={order._id} className="order-card">
                <div className="order-card-header">
                  <span className="order-card-id">
                    <code>#{order._id?.slice(-8) || "N/A"}</code>
                  </span>
                  <span className={`status-badge ${order.status || "pending"}`}>
                    {getStatusIcon(order.status)}
                    {order.status || "pending"}
                  </span>
                </div>
                <div className="order-card-body">
                  <div className="order-card-row">
                    <span className="order-card-label">
                      <User size={16} /> Customer:
                    </span>
                    <span className="order-card-value">{order.customerName || "N/A"}</span>
                  </div>
                  <div className="order-card-row">
                    <span className="order-card-label">
                      <DollarSign size={16} /> Total:
                    </span>
                    <span className="order-card-value">Rs {order.totalAmount || "0.00"}</span>
                  </div>
                  <div className="order-card-row">
                    <span className="order-card-label">
                      <Calendar size={16} /> Date:
                    </span>
                    <span className="order-card-value">
                      {order.createdAt
                        ? new Date(order.createdAt).toLocaleDateString()
                        : "N/A"}
                    </span>
                  </div>
                </div>
                <div className="order-card-status">
                  <label>Update Status:</label>
                  <select
                    className="status-select"
                    value={order.status || "pending"}
                    onChange={(e) => handleUpdateStatus(order._id, e.target.value)}
                  >
                    <option value="pending">Pending</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Orders;
