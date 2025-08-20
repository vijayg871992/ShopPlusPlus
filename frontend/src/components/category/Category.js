import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import './Category.css';
import { Link } from 'react-router-dom';
import { FaStar, FaStarHalfAlt, FaRegStar } from 'react-icons/fa';

const Category = () => {
  const { name } = useParams();
  const [products, setProducts] = useState([]);

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

    for (let i = 0; i < fullStars; i++) {
      stars.push(<FaStar key={`full-${i}`} className="star full" />);
    }

    if (hasHalfStar) {
      stars.push(<FaStarHalfAlt key="half" className="star half" />);
    }

    for (let i = 0; i < emptyStars; i++) {
      stars.push(<FaRegStar key={`empty-${i}`} className="star empty" />);
    }

    return stars;
  };

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8001';
        const response = await fetch(`${API_BASE_URL}/products/category/${name}`);
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        const data = await response.json();
        setProducts(data);

      } catch (error) {
        console.error('Error fetching products:', error);
      }
    };

    fetchProducts();
  }, [name]);

  return (
    <div className="category-container">
      <h2>{name.replace(/([A-Z])/g, ' $1').trim()}</h2>
      <div className="product-grid">
        {products.map(product => (
          <div key={product._id} className="product-card">
            <Link to={`/product/${product._id}`} className="product-link">
              <div className="product-image-container">
                <img src={product.Images[0]} alt={product.ProductName} />
              </div>
              <div className="product-card-content">
                <h3>{product.ProductName}</h3>
                <p className="product-description">{product.Description}</p>
                <div className="product-rating">
                  <div className="stars">
                    {renderStars(product.Rating)}
                  </div>
                  <span className="rating-text">({product.Rating})</span>
                </div>
                <p className="product-price">Rs. {product.Price}</p>
              </div>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Category;
