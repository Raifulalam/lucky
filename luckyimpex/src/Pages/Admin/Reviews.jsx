import React, { useEffect, useState } from "react";
import { getData, deleteData, postData, putData } from "../../api/api";
import { Plus, Edit, Trash2, X, Star, ThumbsUp, Building, Store, Check, X as XIcon } from "lucide-react";
import "./Reviews.css";

const Reviews = () => {
  const [reviews, setReviews] = useState([]);
  const [showroomReviews, setShowroomReviews] = useState([]);
  const [projectReviews, setProjectReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("customer");
  const [showModal, setShowModal] = useState(false);
  const [editingReview, setEditingReview] = useState(null);
  const [reviewType, setReviewType] = useState("");

  const [formData, setFormData] = useState({
    customerName: "",
    projectName: "",
    rating: 5,
    review: "",
    approved: true,
  });

  useEffect(() => {
    fetchAllReviews();
  }, []);

  const fetchAllReviews = async () => {
    try {
      const [customerData, showroomData, projectData] = await Promise.all([
        getData("/review").catch(() => ({ reviews: [] })),
        getData("/reviews/showroom").catch(() => ({ reviews: [] })),
        getData("/reviews/projects").catch(() => ({ reviews: [] })),
      ]);

      setReviews(customerData.reviews || []);
      setShowroomReviews(showroomData.reviews || []);
      setProjectReviews(projectData.reviews || []);
    } catch (error) {
      console.error("Error fetching reviews:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteReview = async (reviewId, type) => {
    if (!window.confirm("Are you sure you want to delete this review?")) return;

    try {
      await deleteData(`/reviews/${reviewId}`);
      
      if (type === "customer") {
        setReviews(reviews.filter((r) => r._id !== reviewId));
      } else if (type === "showroom") {
        setShowroomReviews(showroomReviews.filter((r) => r._id !== reviewId));
      } else if (type === "project") {
        setProjectReviews(projectReviews.filter((r) => r._id !== reviewId));
      }
    } catch (error) {
      console.error("Error deleting review:", error);
    }
  };

  const handleToggleApproval = async (reviewId, type, currentStatus) => {
    try {
      await putData(`/reviews/${reviewId}/approve`, { approved: !currentStatus });
      
      const updateArray = (arr) =>
        arr.map((r) =>
          r._id === reviewId ? { ...r, approved: !currentStatus } : r
        );

      if (type === "customer") {
        setReviews(updateArray(reviews));
      } else if (type === "showroom") {
        setShowroomReviews(updateArray(showroomReviews));
      } else if (type === "project") {
        setProjectReviews(updateArray(projectReviews));
      }
    } catch (error) {
      console.error("Error updating approval:", error);
    }
  };

  const handleAddReview = (type) => {
    setReviewType(type);
    setEditingReview(null);
    setFormData({
      customerName: "",
      projectName: "",
      rating: 5,
      review: "",
      approved: true,
    });
    setShowModal(true);
  };

  const handleEditReview = (review, type) => {
    setReviewType(type);
    setEditingReview(review);
    setFormData({
      customerName: review.customerName || review.name || "",
      projectName: review.projectName || "",
      rating: review.rating || 5,
      review: review.review || "",
      approved: review.approved !== undefined ? review.approved : true,
    });
    setShowModal(true);
  };

  const handleSaveReview = async (e) => {
    e.preventDefault();

    try {
      const endpoint = reviewType === "showroom" ? "/reviews/showroom" : "/reviews/projects";
      
      if (editingReview) {
        await putData(`/reviews/${editingReview._id}`, formData);
      } else {
        const data = await postData(endpoint, formData);
        if (reviewType === "showroom") {
          setShowroomReviews([...showroomReviews, data]);
        } else {
          setProjectReviews([...projectReviews, data]);
        }
      }
      
      setShowModal(false);
      setEditingReview(null);
    } catch (error) {
      console.error("Error saving review:", error);
    }
  };

  const renderStars = (rating) => {
    return (
      <div className="review-stars">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={16}
            className={star <= rating ? "star filled" : "star"}
            fill={star <= rating ? "currentColor" : "none"}
          />
        ))}
      </div>
    );
  };

  const formatDate = (date) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleDateString("en-NP", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getFilteredReviews = () => {
    switch (activeTab) {
      case "customer":
        return reviews.filter(
          (r) =>
            r.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            r.review?.toLowerCase().includes(searchTerm.toLowerCase())
        );
      case "showroom":
        return showroomReviews.filter(
          (r) =>
            r.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            r.review?.toLowerCase().includes(searchTerm.toLowerCase())
        );
      case "project":
        return projectReviews.filter(
          (r) =>
            r.projectName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            r.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            r.review?.toLowerCase().includes(searchTerm.toLowerCase())
        );
      default:
        return [];
    }
  };

  const filteredReviews = getFilteredReviews();

  if (loading) {
    return <div className="loading">Loading reviews...</div>;
  }

  return (
    <div className="reviews-admin-page">
      <div className="reviews-header">
        <h2>Reviews Management</h2>
        <div className="header-actions">
          <input
            type="text"
            placeholder="Search reviews..."
            className="search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="review-tabs">
        <button
          className={`review-tab ${activeTab === "customer" ? "active" : ""}`}
          onClick={() => setActiveTab("customer")}
        >
          <Star size={16} /> Customer Reviews ({reviews.length})
        </button>
        <button
          className={`review-tab ${activeTab === "showroom" ? "active" : ""}`}
          onClick={() => setActiveTab("showroom")}
        >
          <Store size={16} /> Showroom Reviews ({showroomReviews.length})
        </button>
        <button
          className={`review-tab ${activeTab === "project" ? "active" : ""}`}
          onClick={() => setActiveTab("project")}
        >
          <Building size={16} /> Project Reviews ({projectReviews.length})
        </button>
      </div>

      {activeTab !== "customer" && (
        <div className="add-review-section">
          <button
            className="add-review-btn"
            onClick={() => handleAddReview(activeTab)}
          >
            <Plus size={18} /> Add {activeTab === "showroom" ? "Showroom" : "Project"} Review
          </button>
        </div>
      )}

      <div className="reviews-table-container">
        <table className="reviews-table">
          <thead>
            <tr>
              <th>
                {activeTab === "customer" ? "Customer" : activeTab === "showroom" ? "Customer" : "Project"}
              </th>
              <th>Rating</th>
              <th>Review</th>
              <th>Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredReviews.length === 0 ? (
              <tr>
                <td colSpan="6" className="no-data">No reviews found</td>
              </tr>
            ) : (
              filteredReviews.map((review) => (
                <tr key={review._id}>
                  <td className="reviewer-cell">
                    <div className="reviewer-info">
                      <div className="reviewer-avatar">
                        {(review.customerName || review.name)?.charAt(0)?.toUpperCase()}
                      </div>
                      <div>
                        <strong>{review.customerName || review.name || "Anonymous"}</strong>
                        {activeTab === "project" && review.projectName && (
                          <span className="project-name">{review.projectName}</span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td>{renderStars(review.rating)}</td>
                  <td className="review-text-cell">
                    <p>"{review.review}"</p>
                  </td>
                  <td className="date-cell">{formatDate(review.createdAt)}</td>
                  <td>
                    <span className={`status-badge ${review.approved !== false ? "approved" : "pending"}`}>
                      {review.approved !== false ? (
                        <>
                          <Check size={14} /> Approved
                        </>
                      ) : (
                        <>
                          <XIcon size={14} /> Pending
                        </>
                      )}
                    </span>
                  </td>
                  <td className="actions-cell">
                    <div className="action-buttons">
                      {activeTab !== "customer" && (
                        <button
                          className="action-btn edit"
                          onClick={() => handleEditReview(review, activeTab)}
                          title="Edit"
                        >
                          <Edit size={16} />
                        </button>
                      )}
                      <button
                        className="action-btn approve"
                        onClick={() => handleToggleApproval(review._id, activeTab, review.approved)}
                        title={review.approved !== false ? "Unapprove" : "Approve"}
                      >
                        <ThumbsUp size={16} />
                      </button>
                      <button
                        className="action-btn delete"
                        onClick={() => handleDeleteReview(review._id, activeTab)}
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                {editingReview ? "Edit Review" : `Add ${reviewType === "showroom" ? "Showroom" : "Project"} Review`}
              </h3>
              <button className="close-btn" onClick={() => setShowModal(false)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSaveReview} className="review-form">
              <div className="form-group">
                <label>Customer Name *</label>
                <input
                  type="text"
                  required
                  value={formData.customerName}
                  onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                />
              </div>

              {reviewType === "project" && (
                <div className="form-group">
                  <label>Project Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.projectName}
                    onChange={(e) => setFormData({ ...formData, projectName: e.target.value })}
                  />
                </div>
              )}

              <div className="form-group">
                <label>Rating *</label>
                <div className="rating-selector">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      className={`rating-star ${star <= formData.rating ? "selected" : ""}`}
                      onClick={() => setFormData({ ...formData, rating: star })}
                    >
                      <Star size={24} fill={star <= formData.rating ? "currentColor" : "none"} />
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>Review *</label>
                <textarea
                  rows="4"
                  required
                  value={formData.review}
                  onChange={(e) => setFormData({ ...formData, review: e.target.value })}
                  placeholder="Write the review here..."
                />
              </div>

              <div className="form-group checkbox-group">
                <label>
                  <input
                    type="checkbox"
                    checked={formData.approved}
                    onChange={(e) => setFormData({ ...formData, approved: e.target.checked })}
                  />
                  Approved (visible on website)
                </label>
              </div>

              <div className="form-actions">
                <button type="button" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit">
                  {editingReview ? "Update Review" : "Add Review"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reviews;
