import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './MyReviews.css';

const MyReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [allReviews, setAllReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedReview, setSelectedReview] = useState(null);
  const navigate = useNavigate();

  const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8001';

  useEffect(() => {
    fetchUserReviews(1, '');
  }, []);

  const fetchUserReviews = async (page = 1, search = '') => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/reviews/user`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        
        // The API returns an array directly, not wrapped in a data object
        const reviewsArray = Array.isArray(data) ? data : [];
        
        // Fix image URLs to include proper path
        const fixedReviews = reviewsArray.map(review => ({
          ...review,
          images: review.images?.map(img => 
            img.startsWith('http') 
              ? img 
              : img.startsWith('https://vijayg.dev/') 
                ? img
                : `https://vijayg.dev/shopplusplus/${img.replace(/^\/+/, '')}`
          ) || []
        }));
        
        // Filter by search term if provided
        const filteredReviews = search 
          ? fixedReviews.filter(review => 
              review.title?.toLowerCase().includes(search.toLowerCase()) ||
              review.productName?.toLowerCase().includes(search.toLowerCase()) ||
              review.description?.toLowerCase().includes(search.toLowerCase())
            )
          : fixedReviews;
        
        // Handle pagination manually since API doesn't support it yet
        const startIndex = (page - 1) * 10;
        const endIndex = startIndex + 10;
        const paginatedReviews = filteredReviews.slice(startIndex, endIndex);
        
        setAllReviews(fixedReviews); // Store all reviews for count
        setReviews(paginatedReviews);
        setTotalPages(Math.ceil(filteredReviews.length / 10));
        setCurrentPage(page);
      } else if (response.status === 401) {
        localStorage.removeItem('token');
        navigate('/login');
      } else {
        setReviews([]);
      }
    } catch (error) {
      setReviews([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    const term = e.target.value;
    setSearchTerm(term);
    setCurrentPage(1);
    fetchUserReviews(1, term);
  };

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    fetchUserReviews(newPage, searchTerm);
  };

  const handleReviewAction = (review) => {
    setSelectedReview(review);
    setShowReviewModal(true);
  };

  const handleReviewSave = async (reviewData) => {
    const token = localStorage.getItem('token');
    try {
      const response = await fetch(`${API_BASE_URL}/reviews/${selectedReview._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(reviewData)
      });

      if (response.ok) {
        setShowReviewModal(false);
        fetchUserReviews(currentPage, searchTerm);
        alert('Review updated successfully!');
      } else {
        alert('Failed to update review');
      }
    } catch (error) {
      alert('Error updating review');
    }
  };

  const handleDelete = async (reviewId) => {
    if (!window.confirm('Are you sure you want to delete this review?')) return;
    
    const token = localStorage.getItem('token');
    try {
      const response = await fetch(`${API_BASE_URL}/reviews/${reviewId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        fetchUserReviews(currentPage, searchTerm);
        alert('Review deleted successfully!');
      } else {
        alert('Failed to delete review');
      }
    } catch (error) {
      alert('Error deleting review');
    }
  };

  const formatDate = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const Pagination = () => (
    <div className="pagination">
      <button 
        onClick={() => handlePageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="pagination-btn"
      >
        Previous
      </button>
      <span className="pagination-info">
        Page {currentPage} of {totalPages}
      </span>
      <button 
        onClick={() => handlePageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="pagination-btn"
      >
        Next
      </button>
    </div>
  );

  const ReviewModal = () => {
    const [formData, setFormData] = useState(selectedReview || {});
    const [imageUrl, setImageUrl] = useState(selectedReview?.images?.[0] || '');
    const [uploading, setUploading] = useState(false);

    const handleInputChange = (e) => {
      const { name, value } = e.target;
      setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileUpload = async (file) => {
      if (!file) return;
      
      setUploading(true);
      const uploadData = new FormData();
      uploadData.append('image', file);

      try {
        const token = localStorage.getItem('token');
        
        const response = await fetch(`${API_BASE_URL}/reviews/upload-image`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          },
          body: uploadData
        });

        const data = await response.json();
        
        if (data.success) {
          setImageUrl(data.imageUrl);
          alert('Image uploaded successfully!');
        } else {
          alert('Failed to upload image: ' + (data.message || 'Unknown error'));
        }
      } catch (error) {
        alert('Failed to upload image. Please try again.');
      } finally {
        setUploading(false);
      }
    };

    const handleSave = () => {
      const dataToSave = {
        ...formData,
        images: imageUrl.trim() !== '' ? [imageUrl] : []
      };
      handleReviewSave(dataToSave);
    };

    return (
      <div className="modal-overlay" onClick={() => setShowReviewModal(false)}>
        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <h3>Edit Review</h3>
            <button 
              onClick={() => setShowReviewModal(false)}
              className="modal-close"
            >
              ×
            </button>
          </div>
          <div className="modal-body">
            <div className="form-group">
              <label>Review Title</label>
              <input
                type="text"
                name="title"
                value={formData.title || ''}
                onChange={handleInputChange}
                className="form-input"
              />
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Rating</label>
                <select
                  name="rating"
                  value={formData.rating || 5}
                  onChange={handleInputChange}
                  className="form-select"
                >
                  <option value={5}>5 Stars</option>
                  <option value={4}>4 Stars</option>
                  <option value={3}>3 Stars</option>
                  <option value={2}>2 Stars</option>
                  <option value={1}>1 Star</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Review Image (Optional)</label>
              <div className="image-upload-section">
                <input
                  type="text"
                  placeholder="Image URL (optional)"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="form-input"
                />
                
                <div className="upload-divider">
                  <span>OR</span>
                </div>
                
                <div className="file-upload-area">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e.target.files[0])}
                    disabled={uploading}
                    className="file-input"
                    id="imageUpload"
                  />
                  <label htmlFor="imageUpload" className="file-upload-label">
                    {uploading ? 'Uploading...' : '📁 Choose Image File'}
                  </label>
                </div>
                
                {imageUrl && (
                  <div className="image-preview-container">
                    <img 
                      src={imageUrl} 
                      alt="Preview"
                      className="image-preview"
                      onError={(e) => {e.target.style.display = 'none'}}
                    />
                    <button
                      type="button"
                      onClick={() => setImageUrl('')}
                      className="remove-image-button"
                    >
                      ✕ Remove
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="form-group">
              <label>Review Text</label>
              <textarea
                name="description"
                value={formData.description || ''}
                onChange={handleInputChange}
                rows={4}
                className="form-textarea"
              />
            </div>
          </div>
          
          <div className="modal-footer">
            <button 
              onClick={() => setShowReviewModal(false)}
              className="btn-cancel"
            >
              Cancel
            </button>
            <button 
              onClick={handleSave}
              className="btn-save"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="admin-dashboard">
      {/* Header */}
      <header className="admin-header">
        <div className="admin-header-content">
          <h1>⭐ My Reviews</h1>
          <div className="admin-header-actions">
            <span>{allReviews.length} Reviews</span>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="admin-content">
        {loading && <div className="loading">Loading your reviews...</div>}

        {/* Reviews Table */}
        <div className="table-container">
          <div className="table-header">
            <h2>Reviews Management</h2>
            <div className="table-controls">
              <input
                type="text"
                placeholder="Search reviews..."
                value={searchTerm}
                onChange={handleSearch}
                className="search-input-table"
              />
              <span>{reviews.length} reviews shown</span>
            </div>
          </div>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>User</th>
                  <th>Product Name</th>
                  <th>Rating</th>
                  <th>Images</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {reviews.length > 0 ? (
                  reviews.map(review => (
                    <tr key={review._id}>
                      <td>{review.title}</td>
                      <td>{review.userName}</td>
                      <td>{review.productName || review.productId}</td>
                      <td>
                        <span className={`rating-badge rating-${review.rating}`}>
                          ⭐ {review.rating}
                        </span>
                      </td>
                      <td>
                        {review.images && review.images.length > 0 ? (
                          <div className="review-images-preview">
                            <img 
                              src={review.images[0]} 
                              alt="Review" 
                              className="review-thumbnail"
                            />
                            {review.images.length > 1 && (
                              <span className="image-count">+{review.images.length - 1}</span>
                            )}
                          </div>
                        ) : (
                          <span className="no-images">No Image</span>
                        )}
                      </td>
                      <td>{formatDate(review.date)}</td>
                      <td>
                        <div className="action-buttons">
                          <button 
                            onClick={() => handleReviewAction(review)}
                            className="edit-btn"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(review._id)}
                            className="delete-btn"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" style={{textAlign: 'center', padding: '2rem', color: '#718096'}}>
                      {loading ? 'Loading...' : 'You haven\'t submitted any reviews yet.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <Pagination />
        </div>
      </main>

      {/* Modal */}
      {showReviewModal && <ReviewModal />}
    </div>
  );
};

export default MyReviews;