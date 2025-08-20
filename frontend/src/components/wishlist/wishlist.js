import React, { useState, useEffect } from 'react';
import './wishlist.css';
import { useNavigate } from 'react-router-dom';

const Wishlist = () => {
  const [wishlist, setWishlist] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchWishlist();
  }, []);

  const fetchWishlist = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        return;
      }
      
      const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8001';
      
      const response = await fetch(`${API_BASE_URL}/wishlist`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (response.ok) {
        setWishlist(data.products || []);
      } else if (response.status === 404 && data.msg === 'Wishlist not found') {
        setWishlist([]);
      } else {
        setWishlist([]);
      }
    } catch (err) {
      setWishlist([]);
    }
  };

  const removeFromWishlist = async (productId) => {
    try {
      const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8001';
      await fetch(`${API_BASE_URL}/wishlist/remove`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ productId })
      });
      setWishlist(wishlist.filter(item => item.productId !== productId));
    } catch (err) {
      console.error('Error removing item from wishlist:', err);
    }
  };

  const handleBuyNow = (product) => {
    navigate('/buy-now-checkout', { state: { product: product.productDetails, quantity: 1 } });
    removeFromWishlist(product.productId);
  };

  const handleAddToCart = async (product) => {
    try {
      const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8001';
      const response = await fetch(`${API_BASE_URL}/cart/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          productId: product.productId,
          quantity: 1,
          productModel: product.productModel
        })
      });

      if (response.ok) {
        alert('Product added to cart successfully!');
        removeFromWishlist(product.productId);
        navigate('/cart');
      } else {
        alert('Failed to add product to cart.');
      }
    } catch (error) {
      console.error('Error adding product to cart:', error);
      alert('An error occurred. Please try again later.');
    }
  };

  return (
    <div className="wishlist-container">
      <h2>Your Wishlist</h2>
      {wishlist.length === 0 ? (
        <p>No items in your wishlist.</p>
      ) : (
        <div className="wishlist-grid">
          {wishlist.map(item => (
            <div key={item.productId} className="wishlist-item">
              <img src={item.productDetails?.Images[0]} alt={item.productDetails?.ProductName} />
              <h3>{item.productDetails?.ProductName}</h3>
              <p>Price: Rs. {item.productDetails?.Price}</p>
              <div className="wishlist-actions">
                <button onClick={() => handleBuyNow(item)} className="buy-now-btn">Buy Now</button>
                <button onClick={() => handleAddToCart(item)} className="add-to-cart-btn">Add to Cart</button>
                <button onClick={() => removeFromWishlist(item.productId)} className="remove-btn">Remove</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Wishlist;
