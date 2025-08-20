import React from 'react';
import { Link } from 'react-router-dom';
import './home.css';

const categories = [
  { name: 'DogProduct', displayName: 'Dog Products', imgSrc: '/projects/ShopPlusPlus/assets/dogProducts.webp' },
  { name: 'CatProduct', displayName: 'Cat Products', imgSrc: '/projects/ShopPlusPlus/assets/catProducts.webp' },
  { name: 'FishProduct', displayName: 'Fish Products', imgSrc: '/projects/ShopPlusPlus/assets/fishProducts.webp' },
  { name: 'PetSupply', displayName: 'General Pet Supplies', imgSrc: '/projects/ShopPlusPlus/assets/generalPetSupplies.webp' },
  { name: 'PetHealth', displayName: 'Pet Health and Wellness', imgSrc: '/projects/ShopPlusPlus/assets/petHealthAndWellness.webp' },
  { name: 'PetAccessory', displayName: 'Pet Accessories', imgSrc: '/projects/ShopPlusPlus/assets/petAccessories.webp' },
];

const Home = () => {
  return (
    <div className="home-container fade-in">
      <div className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">
            <span className="hero-emoji">🐾</span>
            Welcome to ShopPlusPlus
          </h1>
          <p className="hero-subtitle">
            Your Premier Destination for Premium Pet Care Products
          </p>
          <p className="hero-description">
            Discover everything your beloved pets need for a happy, healthy, and fulfilling life. 
            From nutrition to accessories, we've got your furry friends covered.
          </p>
        </div>
      </div>
      
      <div className="categories-section">
        <div className="section-header">
          <h2 className="section-title">Pet Care Categories</h2>
          <p className="section-subtitle">Choose the perfect products for your pet's needs</p>
        </div>
        
        <div className="category-grid">
          {categories.map((category, index) => (
            <Link 
              to={`/category/${category.name}`} 
              key={category.name} 
              className="category-card fade-in"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="category-image-container">
                <img src={category.imgSrc} alt={category.displayName} />
                <div className="category-overlay">
                  <span className="category-cta">Explore Products</span>
                </div>
              </div>
              <div className="category-content">
                <h3>{category.displayName}</h3>
                <p className="category-description">Premium quality products for your pet</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Home;
