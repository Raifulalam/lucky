import React, { useEffect, useState } from "react";
import { getData, putData } from "../../api/api";
import "./Orders.css";

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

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

  const filteredOrders = orders.filter(
    (order) =>
      order._id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customerName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return <div className="loading">Loading orders...</div>;
  }

  return (
    <div className="orders-page">
      <div className="orders-header">
        <h2>Order Management</h2>
        <input
          type="text"
          placeholder="Search orders..."
          className="search-input"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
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
                  <td>{order._id?.slice(-8) || "N/A"}</td>
                  <td>{order.customerName || "N/A"}</td>
                  <td>${order.totalAmount || "0.00"}</td>
                  <td>
                    <span className={`status-badge ${order.status || "pending"}`}>
                      {order.status || "pending"}
                    </span>
                  </td>
                  <td>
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
                  <span className="order-card-id">#{order._id?.slice(-8) || "N/A"}</span>
                  <span className={`status-badge ${order.status || "pending"}`}>
                    {order.status || "pending"}
                  </span>
                </div>
                <div className="order-card-body">
                  <div className="order-card-row">
                    <span className="order-card-label">Customer:</span>
                    <span className="order-card-value">{order.customerName || "N/A"}</span>
                  </div>
                  <div className="order-card-row">
                    <span className="order-card-label">Total:</span>
                    <span className="order-card-value">${order.totalAmount || "0.00"}</span>
                  </div>
                  <div className="order-card-row">
                    <span className="order-card-label">Date:</span>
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
