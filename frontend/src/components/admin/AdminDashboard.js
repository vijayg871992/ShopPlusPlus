import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [adminUser, setAdminUser] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showProductModal, setShowProductModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedReview, setSelectedReview] = useState(null);
  const [productMap, setProductMap] = useState({});
  const navigate = useNavigate();

  const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8001';

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    const admin = JSON.parse(localStorage.getItem('adminUser') || '{}');
    
    if (!token) {
      navigate('/admin/login');
      return;
    }
    
    setAdminUser(admin);
    
    // Reset pagination when switching tabs
    setCurrentPage(1);
    setSearchTerm('');
    setSelectedCategory('');
    
    if (activeTab === 'overview') fetchStats();
    if (activeTab === 'users') fetchUsers(1, '');
    if (activeTab === 'products') fetchProducts(1, '', '');
    if (activeTab === 'reviews') fetchReviews(1, '');
  }, [activeTab, navigate]);

  const apiCall = async (endpoint, options = {}) => {
    const token = localStorage.getItem('adminToken');
    const response = await fetch(`${API_BASE_URL}/admin/dashboard/${endpoint}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    });

    if (response.status === 401) {
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminUser');
      navigate('/admin/login');
      return null;
    }

    return response.json();
  };

  const fetchStats = async () => {
    setLoading(true);
    try {
      const data = await apiCall('stats');
      if (data?.success) setStats(data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
    setLoading(false);
  };

  const fetchUsers = async (page = 1, search = '') => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 10 });
      if (search) params.append('search', search);
      
      const data = await apiCall(`users?${params.toString()}`);
      if (data?.success) {
        setUsers(data.users);
        setTotalPages(data.pagination.pages);
        setCurrentPage(data.pagination.current);
      }
    } catch (error) {
      console.error('Failed to fetch users:', error);
    }
    setLoading(false);
  };

  const fetchProducts = async (page = 1, search = '', category = '') => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 10 });
      if (search) params.append('search', search);
      if (category) params.append('category', category);
      
      const data = await apiCall(`products?${params.toString()}`);
      if (data?.success) {
        setProducts(data.products);
        setTotalPages(data.pagination.pages);
        setCurrentPage(data.pagination.current);
      }
    } catch (error) {
      console.error('Failed to fetch products:', error);
    }
    setLoading(false);
  };

  const fetchAllProductsForMapping = async () => {
    try {
      // Fetch all products to create a mapping of ID to name
      const data = await apiCall(`products?page=1&limit=1000`);
      const map = {};
      if (data?.success && data.products && Array.isArray(data.products)) {
        data.products.forEach(product => {
          // Map using ProductID (not _id) since reviews store ProductID
          map[product.ProductID] = product.ProductName || product.name || product.title || 'Unknown Product';
        });
      }
      setProductMap(map);
      return map;
    } catch (error) {
      console.error('Error fetching products for mapping:', error);
      return {};
    }
  };

  const fetchReviews = async (page = 1, search = '') => {
    setLoading(true);
    try {
      // First fetch product mapping if not already loaded
      let currentProductMap = productMap;
      if (Object.keys(productMap).length === 0) {
        currentProductMap = await fetchAllProductsForMapping();
      }
      
      const params = new URLSearchParams({ page, limit: 10 });
      if (search) params.append('search', search);
      
      const data = await apiCall(`reviews?${params.toString()}`);
      if (data?.success) {
        // Enhance reviews with product names
        const enhancedReviews = data.reviews.map(review => ({
          ...review,
          productName: currentProductMap[review.productId] || review.productId
        }));
        setReviews(enhancedReviews);
        setTotalPages(data.pagination.pages);
        setCurrentPage(data.pagination.current);
      }
    } catch (error) {
      console.error('Failed to fetch reviews:', error);
    }
    setLoading(false);
  };

  const handleDelete = async (type, id) => {
    if (!window.confirm(`Are you sure you want to delete this ${type}?`)) return;
    
    try {
      const data = await apiCall(`${type}/${id}`, { method: 'DELETE' });
      if (data?.success) {
        if (type === 'users') fetchUsers(currentPage, searchTerm);
        if (type === 'reviews') fetchReviews(currentPage, searchTerm);
      }
    } catch (error) {
      console.error(`Failed to delete ${type}:`, error);
    }
  };

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    if (activeTab === 'users') fetchUsers(newPage, searchTerm);
    if (activeTab === 'products') fetchProducts(newPage, searchTerm, selectedCategory);
    if (activeTab === 'reviews') fetchReviews(newPage, searchTerm);
  };

  const handleSearch = (e) => {
    const term = e.target.value;
    setSearchTerm(term);
    setCurrentPage(1);
    
    if (activeTab === 'users') fetchUsers(1, term);
    if (activeTab === 'products') fetchProducts(1, term, selectedCategory);
    if (activeTab === 'reviews') fetchReviews(1, term);
  };

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    setCurrentPage(1);
    fetchProducts(1, searchTerm, category);
  };

  const handleProductAction = async (product) => {
    setSelectedProduct(product);
    setShowProductModal(true);
  };

  const handleReviewAction = async (review) => {
    // Ensure product mapping is loaded before opening modal
    if (Object.keys(productMap).length === 0) {
      await fetchAllProductsForMapping();
    }
    setSelectedReview(review);
    setShowReviewModal(true);
  };

  const handleProductSave = async (productData) => {
    try {
      const data = await apiCall(`products/${selectedProduct._id}`, {
        method: 'PUT',
        body: JSON.stringify(productData)
      });
      
      if (data?.success) {
        setShowProductModal(false);
        fetchProducts(currentPage, searchTerm, selectedCategory);
      }
    } catch (error) {
      console.error('Failed to update product:', error);
    }
  };

  const handleReviewSave = async (reviewData) => {
    try {
      const data = await apiCall(`reviews/${selectedReview._id}`, {
        method: 'PUT',
        body: JSON.stringify(reviewData)
      });
      
      if (data?.success) {
        setShowReviewModal(false);
        fetchReviews(currentPage, searchTerm);
      }
    } catch (error) {
      console.error('Failed to update review:', error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    navigate('/admin/login');
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const StatCard = ({ title, value, icon, color }) => (
    <div className={`stat-card ${color}`}>
      <div className="stat-icon">{icon}</div>
      <div className="stat-content">
        <h3>{value}</h3>
        <p>{title}</p>
      </div>
    </div>
  );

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

  const ProductModal = () => {
    const [formData, setFormData] = useState(selectedProduct || {});
    const [imageUrls, setImageUrls] = useState(selectedProduct?.Images || ['']);
    const [uploading, setUploading] = useState(false);

    const handleInputChange = (e) => {
      const { name, value } = e.target;
      setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleImageChange = (index, value) => {
      const newImages = [...imageUrls];
      newImages[index] = value;
      setImageUrls(newImages);
    };

    const handleFileUpload = async (index, file) => {
      if (!file) return;
      
      setUploading(true);
      const formData = new FormData();
      formData.append('image', file);

      try {
        const token = localStorage.getItem('adminToken');
        const response = await fetch(`${API_BASE_URL}/admin/dashboard/upload-image`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          },
          body: formData
        });

        const data = await response.json();
        if (data.success) {
          handleImageChange(index, data.imageUrl);
        } else {
          alert('Failed to upload image: ' + (data.message || 'Unknown error'));
        }
      } catch (error) {
        console.error('Upload error:', error);
        alert('Failed to upload image. Please try again.');
      } finally {
        setUploading(false);
      }
    };

    const addImageField = () => {
      setImageUrls([...imageUrls, '']);
    };

    const removeImageField = (index) => {
      if (imageUrls.length > 1) {
        setImageUrls(imageUrls.filter((_, i) => i !== index));
      }
    };

    const handleSave = () => {
      const dataToSave = {
        ...formData,
        Images: imageUrls.filter(url => url.trim() !== '')
      };
      handleProductSave(dataToSave);
    };

    return (
      <div className="modal-overlay" onClick={() => setShowProductModal(false)}>
        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <h3>Edit Product</h3>
            <button 
              onClick={() => setShowProductModal(false)}
              className="modal-close"
            >
              ×
            </button>
          </div>
          <div className="modal-body">
            <div className="form-group">
              <label>Product Name</label>
              <input
                type="text"
                name="ProductName"
                value={formData.ProductName || ''}
                onChange={handleInputChange}
                className="form-input"
              />
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Brand</label>
                <input
                  type="text"
                  name="Brand"
                  value={formData.Brand || ''}
                  onChange={handleInputChange}
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label>Price</label>
                <input
                  type="number"
                  name="Price"
                  value={formData.Price || ''}
                  onChange={handleInputChange}
                  className="form-input"
                />
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Category</label>
                <input
                  type="text"
                  name="Category"
                  value={formData.Category || ''}
                  onChange={handleInputChange}
                  className="form-input"
                />
              </div>
            </div>

            <div style={{backgroundColor: '#f0f8ff', padding: '16px', border: '2px solid #4CAF50', borderRadius: '8px', margin: '20px 0'}}>
              <h3 style={{color: '#4CAF50', margin: '0 0 16px 0'}}>🖼️ Product Images</h3>
              
              {imageUrls.map((url, index) => (
                <div key={index} style={{marginBottom: '16px', padding: '12px', backgroundColor: 'white', border: '1px solid #ddd', borderRadius: '6px'}}>
                  <div style={{display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '8px'}}>
                    <div style={{display: 'flex', gap: '8px', alignItems: 'center'}}>
                      <input
                        type="text"
                        placeholder={`Image URL ${index + 1}`}
                        value={url}
                        onChange={(e) => handleImageChange(index, e.target.value)}
                        style={{flex: 1, padding: '8px', border: '1px solid #ccc', borderRadius: '4px'}}
                      />
                      {imageUrls.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeImageField(index)}
                          style={{
                            background: '#f44336', 
                            color: 'white', 
                            border: 'none', 
                            borderRadius: '50%', 
                            width: '30px', 
                            height: '30px',
                            cursor: 'pointer'
                          }}
                        >
                          ×
                        </button>
                      )}
                    </div>
                    
                    <div style={{display: 'flex', alignItems: 'center', gap: '8px', padding: '8px', backgroundColor: '#f9f9f9', borderRadius: '4px', border: '1px dashed #ccc'}}>
                      <span style={{fontSize: '14px', color: '#666'}}>OR Upload File:</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileUpload(index, e.target.files[0])}
                        disabled={uploading}
                        style={{flex: 1, fontSize: '14px'}}
                      />
                      {uploading && <span style={{fontSize: '12px', color: '#666'}}>Uploading...</span>}
                    </div>
                  </div>
                  {url && (
                    <img 
                      src={url} 
                      alt={`Preview ${index + 1}`}
                      style={{maxWidth: '200px', maxHeight: '150px', objectFit: 'cover', borderRadius: '4px'}}
                      onError={(e) => {e.target.style.display = 'none'}}
                    />
                  )}
                </div>
              ))}
              
              <button
                type="button"
                onClick={addImageField}
                style={{
                  background: '#4CAF50', 
                  color: 'white', 
                  border: 'none', 
                  padding: '10px 20px', 
                  borderRadius: '6px',
                  cursor: 'pointer'
                }}
              >
                + Add Another Image
              </button>
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                name="Description"
                value={formData.Description || ''}
                onChange={handleInputChange}
                rows={4}
                style={{width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px'}}
              />
            </div>
          </div>
          
          <div className="modal-footer">
            <button 
              onClick={() => setShowProductModal(false)}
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

  const ReviewModal = () => {
    const [formData, setFormData] = useState(selectedReview || {});
    const [imageUrl, setImageUrl] = useState(selectedReview?.images?.[0] || '');
    const [uploading, setUploading] = useState(false);

    const handleInputChange = (e) => {
      const { name, value } = e.target;
      setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleImageChange = (value) => {
      setImageUrl(value);
    };

    const handleFileUpload = async (file) => {
      if (!file) return;
      
      setUploading(true);
      const formData = new FormData();
      formData.append('image', file);

      try {
        const token = localStorage.getItem('adminToken');
        const response = await fetch(`${API_BASE_URL}/admin/dashboard/upload-image`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          },
          body: formData
        });

        const data = await response.json();
        if (data.success) {
          handleImageChange(data.imageUrl);
        } else {
          alert('Failed to upload image: ' + (data.message || 'Unknown error'));
        }
      } catch (error) {
        console.error('Upload error:', error);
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
                <label>User Name</label>
                <input
                  type="text"
                  name="userName"
                  value={formData.userName || ''}
                  onChange={handleInputChange}
                  className="form-input"
                />
              </div>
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
            
            <div className="form-row">
              <div className="form-group">
                <label>Product</label>
                <select
                  name="productId"
                  value={formData.productId || ''}
                  onChange={handleInputChange}
                  className="form-select"
                  style={{width: '100%'}}
                >
                  <option value="">Select a Product</option>
                  {Object.entries(productMap).map(([id, name]) => (
                    <option key={id} value={id}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{backgroundColor: '#f0f8ff', padding: '16px', border: '2px solid #4CAF50', borderRadius: '8px', margin: '20px 0'}}>
              <h3 style={{color: '#4CAF50', margin: '0 0 16px 0'}}>🖼️ Review Image (Optional)</h3>
              <p style={{fontSize: '14px', color: '#666', marginBottom: '16px'}}>You can optionally upload 1 image with the review</p>
              
              <div style={{marginBottom: '16px', padding: '12px', backgroundColor: 'white', border: '1px solid #ddd', borderRadius: '6px'}}>
                <div style={{display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '8px'}}>
                  <div style={{display: 'flex', gap: '8px', alignItems: 'center'}}>
                    <input
                      type="text"
                      placeholder="Image URL (optional)"
                      value={imageUrl}
                      onChange={(e) => handleImageChange(e.target.value)}
                      style={{flex: 1, padding: '8px', border: '1px solid #ccc', borderRadius: '4px'}}
                    />
                    {imageUrl && (
                      <button
                        type="button"
                        onClick={() => handleImageChange('')}
                        style={{
                          background: '#f44336', 
                          color: 'white', 
                          border: 'none', 
                          borderRadius: '50%', 
                          width: '30px', 
                          height: '30px',
                          cursor: 'pointer'
                        }}
                      >
                        ×
                      </button>
                    )}
                  </div>
                  
                  <div style={{display: 'flex', alignItems: 'center', gap: '8px', padding: '8px', backgroundColor: '#f9f9f9', borderRadius: '4px', border: '1px dashed #ccc'}}>
                    <span style={{fontSize: '14px', color: '#666'}}>OR Upload File:</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUpload(e.target.files[0])}
                      disabled={uploading}
                      style={{flex: 1, fontSize: '14px'}}
                    />
                    {uploading && <span style={{fontSize: '12px', color: '#666'}}>Uploading...</span>}
                  </div>
                </div>
                {imageUrl && (
                  <img 
                    src={imageUrl} 
                    alt="Preview"
                    style={{maxWidth: '200px', maxHeight: '150px', objectFit: 'cover', borderRadius: '4px'}}
                    onError={(e) => {e.target.style.display = 'none'}}
                  />
                )}
              </div>
            </div>

            <div className="form-group">
              <label>Review Text</label>
              <textarea
                name="text"
                value={formData.text || ''}
                onChange={handleInputChange}
                rows={4}
                style={{width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px'}}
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
          <h1>🛡️ Admin Dashboard</h1>
          <div className="admin-header-actions">
            <span>Welcome, {adminUser?.username}</span>
            <button onClick={handleLogout} className="logout-btn">Logout</button>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="admin-nav">
        {[
          { key: 'overview', label: '📊 Overview', icon: '📊' },
          { key: 'users', label: '👥 Users', icon: '👥' },
          { key: 'products', label: '📦 Products', icon: '📦' },
          { key: 'reviews', label: '⭐ Reviews', icon: '⭐' }
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`nav-tab ${activeTab === tab.key ? 'active' : ''}`}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {/* Content */}
      <main className="admin-content">
        {loading && <div className="loading">Loading...</div>}

        {/* Overview Tab */}
        {activeTab === 'overview' && stats && (
          <div className="overview-content">
            <div className="stats-grid">
              <StatCard
                title="Total Users"
                value={stats.stats.totalUsers}
                icon="👥"
                color="blue"
              />
              <StatCard
                title="Total Products"
                value={stats.stats.totalProducts}
                icon="📦"
                color="green"
              />
              <StatCard
                title="Total Reviews"
                value={stats.stats.totalReviews}
                icon="⭐"
                color="yellow"
              />
              <StatCard
                title="Total Orders"
                value={stats.stats.totalOrders}
                icon="🛒"
                color="purple"
              />
            </div>

            <div className="charts-grid">
              <div className="chart-card">
                <h3>Product Distribution</h3>
                <div className="product-breakdown">
                  <div className="breakdown-item">
                    <span>🐕 Dog Products</span>
                    <span>{stats.stats.productBreakdown.dogs}</span>
                  </div>
                  <div className="breakdown-item">
                    <span>🐱 Cat Products</span>
                    <span>{stats.stats.productBreakdown.cats}</span>
                  </div>
                  <div className="breakdown-item">
                    <span>🐠 Fish Products</span>
                    <span>{stats.stats.productBreakdown.fish}</span>
                  </div>
                  <div className="breakdown-item">
                    <span>🎾 Pet Accessories</span>
                    <span>{stats.stats.productBreakdown.accessories || 0}</span>
                  </div>
                  <div className="breakdown-item">
                    <span>💊 Pet Health</span>
                    <span>{stats.stats.productBreakdown.health || 0}</span>
                  </div>
                  <div className="breakdown-item">
                    <span>🛍️ Pet Supplies</span>
                    <span>{stats.stats.productBreakdown.supplies || 0}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="table-container">
            <div className="table-header">
              <h2>Users Management</h2>
              <div className="table-controls">
                <input
                  type="text"
                  placeholder="Search users..."
                  value={searchTerm}
                  onChange={handleSearch}
                  className="search-input-table"
                />
                <span>{users.length} users shown</span>
              </div>
            </div>
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(user => (
                    <tr key={user._id}>
                      <td>{user.name}</td>
                      <td>{user.email}</td>
                      <td>{user.phone || 'N/A'}</td>
                      <td>{formatDate(user.createdAt)}</td>
                      <td>
                        <div className="action-buttons">
                          <button
                            onClick={() => handleDelete('users', user._id)}
                            className="delete-btn"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination />
          </div>
        )}

        {/* Products Tab */}
        {activeTab === 'products' && (
          <div className="table-container">
            <div className="table-header">
              <h2>Products Management</h2>
              <div className="table-controls">
                <select
                  value={selectedCategory}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                  className="category-filter"
                >
                  <option value="">All Categories</option>
                  <option value="dogs">🐕 Dog Products</option>
                  <option value="cats">🐱 Cat Products</option>
                  <option value="fish">🐠 Fish Products</option>
                  <option value="accessories">🎾 Pet Accessories</option>
                  <option value="health">💊 Pet Health</option>
                  <option value="supplies">🛍️ Pet Supplies</option>
                </select>
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={handleSearch}
                  className="search-input-table"
                />
                <span>{products.length} products shown</span>
              </div>
            </div>
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Image</th>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Brand</th>
                    <th>Price</th>
                    <th>Rating</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map(product => (
                    <tr key={product._id}>
                      <td>
                        <img 
                          src={product.Images?.[0] || '/projects/ShopPlusPlus/assets/dogProducts.webp'} 
                          alt={product.ProductName}
                          className="product-thumbnail"
                        />
                      </td>
                      <td>{product.ProductName}</td>
                      <td>{product.Category}</td>
                      <td>{product.Brand}</td>
                      <td>₹{product.Price}</td>
                      <td>⭐ {product.Rating || 'N/A'}</td>
                      <td>
                        <div className="action-buttons">
                          <button 
                            onClick={() => handleProductAction(product)}
                            className="edit-btn"
                          >
                            Edit
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination />
          </div>
        )}

        {/* Reviews Tab */}
        {activeTab === 'reviews' && (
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
                  {reviews.map(review => (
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
                              style={{
                                width: '40px',
                                height: '40px',
                                objectFit: 'cover',
                                borderRadius: '4px',
                                border: '1px solid #ddd'
                              }}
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
                            onClick={() => handleDelete('reviews', review._id)}
                            className="delete-btn"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination />
          </div>
        )}
      </main>

      {/* Modals */}
      {showProductModal && <ProductModal />}
      {showReviewModal && <ReviewModal />}
    </div>
  );
};

export default AdminDashboard;