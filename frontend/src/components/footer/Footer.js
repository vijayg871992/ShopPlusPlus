import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';
import { FaHeart, FaPaw } from 'react-icons/fa';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-brand">
          <div className="brand-info">
            <h2 className="brand-title">
              <FaPaw className="brand-icon" />
              ShopPlusPlus
            </h2>
            <p className="brand-description">
              Your one-stop destination for premium pet products. 
              Making pet care easier, one product at a time.
            </p>
          </div>
        </div>

        <div className="footer-categories">
          <h3>Shop By Category</h3>
          <div className="category-grid">
            <Link to="/category/DogProduct" className="category-item">
              <span>🐕</span>
              <span>Dog Products</span>
            </Link>
            <Link to="/category/CatProduct" className="category-item">
              <span>🐱</span>
              <span>Cat Products</span>
            </Link>
            <Link to="/category/FishProduct" className="category-item">
              <span>🐠</span>
              <span>Fish Products</span>
            </Link>
            <Link to="/category/PetSupply" className="category-item">
              <span>🍽️</span>
              <span>Pet Supplies</span>
            </Link>
            <Link to="/category/PetHealth" className="category-item">
              <span>🏥</span>
              <span>Pet Health & Wellness</span>
            </Link>
            <Link to="/category/PetAccessory" className="category-item">
              <span>🎾</span>
              <span>Pet Accessories</span>
            </Link>
          </div>
        </div>
      </div>
      
      <div className="footer-bottom">
        <div className="footer-bottom-content">
          <p className="copyright">
            Made with <FaHeart className="heart-icon" /> for pet lovers everywhere
          </p>
          <p className="year">
            &copy; {new Date().getFullYear()} ShopPlusPlus. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;