const mongoose = require('mongoose');
const Review = require('../models/Review');
const DogProduct = require('../models/DogProduct');
const path = require('path');
const fs = require('fs');
const https = require('https');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/shopplusplus', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB connected');
  } catch (error) {
    console.error('MongoDB connection failed:', error);
    process.exit(1);
  }
};

// Download image from URL
const downloadImage = (url, filename) => {
  return new Promise((resolve, reject) => {
    const filepath = path.join(__dirname, '../uploads', filename);
    const file = fs.createWriteStream(filepath);
    
    https.get(url, (response) => {
      response.pipe(file);
      file.on('finish', () => {
        file.close();
        resolve(`/uploads/${filename}`);
      });
    }).on('error', (err) => {
      fs.unlink(filepath, () => {});
      reject(err);
    });
  });
};

// Product-specific images mapping
const productImages = {
  'Premium Dog Food': [
    'https://images.unsplash.com/photo-1565708097881-bbfdc83dc84e?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1589924691995-40666dae74e0?w=800&auto=format&fit=crop&q=80'
  ],
  'Grain-Free Dog Food': [
    'https://images.unsplash.com/photo-1629919327894-5d8ad30f6b62?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1623387641168-d9803ddd3f35?w=800&auto=format&fit=crop&q=80'
  ],
  'Canned Dog Food': [
    'https://images.unsplash.com/photo-1585664811087-b887c44a02e4?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1600804340584-c7db2eacf0bf?w=800&auto=format&fit=crop&q=80'
  ],
  'Organic Wet Dog Food': [
    'https://images.unsplash.com/photo-1566758882515-a5f8b8b85a7f?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1589924749359-9697080c7777?w=800&auto=format&fit=crop&q=80'
  ],
  'Chicken Dog Treats': [
    'https://images.unsplash.com/photo-1568640347023-a616c97c75f9?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1629740067905-d3e9fb659966?w=800&auto=format&fit=crop&q=80'
  ],
  'Beef Dog Treats': [
    'https://images.unsplash.com/photo-1582731195079-240ccc80e94e?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1629740063515-9e36f3e734e7?w=800&auto=format&fit=crop&q=80'
  ],
  'Dental Chew Sticks': [
    'https://images.unsplash.com/photo-1615266895738-a600b5df42c8?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1629740096987-eb1cc6ec6fbe?w=800&auto=format&fit=crop&q=80'
  ],
  'Grain-Free Dental Treats': [
    'https://images.unsplash.com/photo-1615266508068-a56c763e60e1?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1582456891925-a53965520520?w=800&auto=format&fit=crop&q=80'
  ],
  'Nylon Chew Toy': [
    'https://images.unsplash.com/photo-1535294435445-d7249524f2f0?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1591160690555-5debfba289f0?w=800&auto=format&fit=crop&q=80'
  ],
  'Rubber Chew Ball': [
    'https://images.unsplash.com/photo-1601758064224-c3c5ec910095?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1601758125946-6ec2ef64daf8?w=800&auto=format&fit=crop&q=80'
  ],
  'Rope Dog Toy': [
    'https://images.unsplash.com/photo-1601758261049-55d060e1159a?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1620001796685-adf7110fe1a7?w=800&auto=format&fit=crop&q=80'
  ],
  'Interactive Ball': [
    'https://images.unsplash.com/photo-1601758065893-25c03cf30b8d?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1535930749574-1399327ce78f?w=800&auto=format&fit=crop&q=80'
  ],
  'Squeaky Plush Toy': [
    'https://images.unsplash.com/photo-1577447217290-a609cd45101f?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1601758077493-45d42006478f?w=800&auto=format&fit=crop&q=80'
  ],
  'Soft Plush Toy': [
    'https://images.unsplash.com/photo-1615266508004-8a879bb3761a?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1587559070757-f72a388edbba?w=800&auto=format&fit=crop&q=80'
  ],
  'Rope Frisbee': [
    'https://images.unsplash.com/photo-1601758228041-55f142b08e74?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1561037404-61cd46aa615b?w=800&auto=format&fit=crop&q=80'
  ],
  'Dog Frisbee': [
    'https://images.unsplash.com/photo-1520038410233-7141be7e6f97?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1601758174114-afa73cc01a30?w=800&auto=format&fit=crop&q=80'
  ],
  'Puzzle Feeder': [
    'https://images.unsplash.com/photo-1601758177266-4e02e9de863f?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1623387641168-d9803ddd3f35?w=800&auto=format&fit=crop&q=80'
  ],
  'Interactive Puzzle Toy': [
    'https://images.unsplash.com/photo-1601758003839-512c0e6c7312?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1601758065893-25c03cf30b8d?w=800&auto=format&fit=crop&q=80'
  ],
  'Fetch Ball Launcher': [
    'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1601758228006-96d8e9d551b1?w=800&auto=format&fit=crop&q=80'
  ],
  'Automatic Ball Launcher': [
    'https://images.unsplash.com/photo-1601758261049-55d060e1159a?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1561495376-dc9c7c5b8721?w=800&auto=format&fit=crop&q=80'
  ]
};

// Reviews data with product-specific content
const reviewTemplates = {
  'food': [
    {
      title: "My dog absolutely loves this food!",
      rating: 5,
      description: "I've been feeding this to my Golden Retriever for 6 months now, and the difference in his coat shine and energy levels is remarkable. He gets excited every mealtime and finishes his bowl completely. The kibble size is perfect for medium to large dogs, and I love that it doesn't have any artificial colors or preservatives. Highly recommend for dog owners looking for quality nutrition!",
      userName: "Sarah Johnson",
      userEmail: "sarah.j@email.com",
      userContact: "9876543210"
    },
    {
      title: "Great value for money",
      rating: 4,
      description: "Good quality dog food at a reasonable price. My beagle has been eating this for 3 months with no digestive issues. The ingredients list is impressive, with real meat as the first ingredient. The only reason I'm giving 4 stars instead of 5 is that the bag could have a better resealable closure. Otherwise, it's excellent food that my dog enjoys.",
      userName: "Michael Chen",
      userEmail: "m.chen@email.com",
      userContact: "9876543211"
    },
    {
      title: "Excellent for sensitive stomachs",
      rating: 5,
      description: "My German Shepherd has a sensitive stomach and this food has been a game-changer. No more upset tummy or irregular bowel movements. The grain-free formula works perfectly for him. I also noticed his coat has become softer and shinier. The portion guidelines on the package are accurate and helpful. Will definitely continue buying this!",
      userName: "Emily Rodriguez",
      userEmail: "emily.r@email.com",
      userContact: "9876543212"
    },
    {
      title: "Dogs love the taste",
      rating: 5,
      description: "I have two Labs and they both go crazy for this food. Previously, one of them was a picky eater, but not anymore! The nutritional content is excellent, and I've noticed increased energy levels in both dogs. They maintain a healthy weight, and their annual vet checkups have been perfect. Definitely worth the investment in your pet's health.",
      userName: "David Thompson",
      userEmail: "d.thompson@email.com",
      userContact: "9876543213"
    },
    {
      title: "Good but pricey",
      rating: 4,
      description: "The quality is undeniable - my Husky's coat has never looked better and his energy levels are consistent throughout the day. The ingredients are top-notch with no fillers. However, it is on the expensive side compared to other brands. If you can afford it, it's definitely worth it for your dog's health and happiness.",
      userName: "Lisa Park",
      userEmail: "lisa.p@email.com",
      userContact: "9876543214"
    }
  ],
  'treats': [
    {
      title: "Perfect training treats!",
      rating: 5,
      description: "These treats are the perfect size for training sessions. My Border Collie responds incredibly well to them. They don't crumble in my pocket, have a great smell that dogs love, and are made with wholesome ingredients. I've tried many training treats, but these are by far the best. My dog stays focused during training and these treats are the perfect motivator!",
      userName: "James Wilson",
      userEmail: "j.wilson@email.com",
      userContact: "9876543215"
    },
    {
      title: "Dogs can't resist these",
      rating: 5,
      description: "Both my dogs go absolutely crazy for these treats! I use them for training and as occasional rewards. The texture is perfect - not too hard, not too soft. They're easy to break into smaller pieces for smaller dogs or puppies. The ingredients are natural and I feel good about giving these to my fur babies. Great value for the quantity you get!",
      userName: "Amanda Foster",
      userEmail: "amanda.f@email.com",
      userContact: "9876543216"
    },
    {
      title: "Healthy and delicious",
      rating: 4,
      description: "My picky Poodle actually loves these treats! They're made with real meat and you can tell the quality is high. The treats help keep her teeth clean, and I've noticed less tartar buildup since we started using them. The only downside is they're a bit crumbly at the bottom of the bag, but overall excellent treats that I'll continue buying.",
      userName: "Robert Martinez",
      userEmail: "r.martinez@email.com",
      userContact: "9876543217"
    },
    {
      title: "Great for dental health",
      rating: 5,
      description: "These dental treats have made a huge difference in my dog's breath and dental health. My vet noticed the improvement at our last checkup! They're the perfect size for my medium-sized dog, and he chews them thoroughly which helps clean his teeth. The mint flavor leaves his breath fresh. Definitely recommend for maintaining good dental hygiene!",
      userName: "Nicole Brown",
      userEmail: "nicole.b@email.com",
      userContact: "9876543218"
    },
    {
      title: "Worth every penny",
      rating: 5,
      description: "I've tried numerous treat brands, but these are superior in every way. My Cocker Spaniel has food allergies, and these treats don't trigger any reactions. They're grain-free, made with limited ingredients, and my dog absolutely loves them. Perfect for training or just showing your pup some love. The resealable bag keeps them fresh. Highly recommended!",
      userName: "Kevin Lee",
      userEmail: "kevin.l@email.com",
      userContact: "9876543219"
    }
  ],
  'toys': [
    {
      title: "Indestructible and fun!",
      rating: 5,
      description: "Finally found a toy that can withstand my Pit Bull's powerful jaws! This toy has lasted 3 months so far with daily play, which is a record in our house. It's the perfect size for fetch, doesn't get slimy when wet, and my dog loves carrying it around. The bright color makes it easy to spot in the yard. Best dog toy investment I've made!",
      userName: "Thomas Anderson",
      userEmail: "t.anderson@email.com",
      userContact: "9876543220"
    },
    {
      title: "Keeps my dog entertained for hours",
      rating: 5,
      description: "This interactive toy is amazing! My Australian Shepherd is very intelligent and gets bored easily, but this toy keeps him engaged. It's great for mental stimulation and helps tire him out on rainy days when we can't go for long walks. The quality is excellent - no pieces breaking off. Worth every penny for the entertainment value alone!",
      userName: "Jennifer White",
      userEmail: "j.white@email.com",
      userContact: "9876543221"
    },
    {
      title: "Safe and durable",
      rating: 4,
      description: "Great quality toy that has held up well against my Lab's enthusiastic play style. The material feels safe and non-toxic, which gives me peace of mind. My dog loves the texture and carries it everywhere. It's easy to clean - just rinse with water. Only giving 4 stars because it's a bit pricey, but the durability makes it worth it.",
      userName: "Christopher Davis",
      userEmail: "c.davis@email.com",
      userContact: "9876543222"
    },
    {
      title: "Perfect for fetch lovers",
      rating: 5,
      description: "My Border Collie is obsessed with fetch, and this toy is perfect! It flies far, bounces unpredictably which keeps the game interesting, and is easy for my dog to pick up. The bright color means we never lose it in the grass. It's held up amazingly well despite daily use for 2 months. Definitely buying another one as backup!",
      userName: "Maria Garcia",
      userEmail: "maria.g@email.com",
      userContact: "9876543223"
    },
    {
      title: "Best toy for aggressive chewers",
      rating: 5,
      description: "I have a German Shepherd who destroys most toys within minutes, but this one has survived for months! The material is tough but not too hard on his teeth. He loves the texture and it keeps him occupied when I'm working from home. No small pieces have broken off, which is important for safety. Highly recommend for power chewers!",
      userName: "Daniel Kim",
      userEmail: "daniel.k@email.com",
      userContact: "9876543224"
    }
  ]
};

// Function to get appropriate reviews based on product type
const getReviewsForProduct = (productName, subCategory) => {
  let templates;
  
  if (subCategory === 'Food') {
    templates = reviewTemplates.food;
  } else if (subCategory === 'Treats') {
    templates = reviewTemplates.treats;
  } else if (subCategory === 'Toys') {
    templates = reviewTemplates.toys;
  } else {
    // Default to toy reviews for other categories
    templates = reviewTemplates.toys;
  }
  
  // Return 4-5 random reviews from the appropriate category
  const shuffled = [...templates].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, Math.floor(Math.random() * 2) + 4); // Returns 4 or 5 reviews
};

// Main function to update products and add reviews
const updateDogProductsAndReviews = async () => {
  try {
    await connectDB();
    
    // Ensure uploads directory exists
    const uploadsDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    
    // Get all dog products
    const dogProducts = await DogProduct.find({});
    console.log(`Found ${dogProducts.length} dog products`);
    
    for (const product of dogProducts) {
      console.log(`\nProcessing: ${product.ProductName}`);
      
      // Update product images if available
      if (productImages[product.ProductName]) {
        try {
          const imageUrls = productImages[product.ProductName];
          const localImages = [];
          
          for (let i = 0; i < imageUrls.length; i++) {
            const filename = `dog_${product.ProductID}_${i}.jpg`;
            const localPath = await downloadImage(imageUrls[i], filename);
            localImages.push(localPath);
          }
          
          // Update product with new images
          product.Images = localImages;
          await product.save();
          console.log(`  ✓ Updated product images`);
        } catch (error) {
          console.error(`  ✗ Failed to update images: ${error.message}`);
          // Use local fallback image
          product.Images = ['/shopplusplus/dogProducts.webp'];
          await product.save();
        }
      }
      
      // Add reviews for this product
      const reviews = getReviewsForProduct(product.ProductName, product.SubCategory);
      
      for (let i = 0; i < reviews.length; i++) {
        const reviewData = reviews[i];
        
        // Generate review images (using product images as review images)
        const reviewImages = [];
        if (productImages[product.ProductName]) {
          // Use one of the product images as review image
          const imageUrl = productImages[product.ProductName][i % productImages[product.ProductName].length];
          try {
            const filename = `review_${product.ProductID}_${i}.jpg`;
            const localPath = await downloadImage(imageUrl, filename);
            reviewImages.push(localPath);
          } catch (error) {
            console.error(`  ✗ Failed to download review image: ${error.message}`);
          }
        }
        
        const review = new Review({
          user: new mongoose.Types.ObjectId('66ac2fbd188d36b237916ae2'), // Default user ID
          productId: product.ProductID,
          productModel: 'DogProduct',
          title: reviewData.title,
          rating: reviewData.rating,
          description: reviewData.description,
          images: reviewImages.length > 0 ? reviewImages : ['/shopplusplus/dogProducts.webp'],
          userName: reviewData.userName,
          userEmail: reviewData.userEmail,
          userContact: reviewData.userContact,
          orderDate: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000), // Random date within last 90 days
          date: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000) // Random date within last 30 days
        });
        
        await review.save();
      }
      
      console.log(`  ✓ Added ${reviews.length} reviews`);
    }
    
    console.log('\n✅ Successfully updated all dog products and added reviews!');
    
    // Summary
    const totalReviews = await Review.countDocuments({ productModel: 'DogProduct' });
    console.log(`\n📊 Summary:`);
    console.log(`  - Total dog products: ${dogProducts.length}`);
    console.log(`  - Total reviews added: ${totalReviews}`);
    console.log(`  - Average reviews per product: ${(totalReviews / dogProducts.length).toFixed(1)}`);
    
  } catch (error) {
    console.error('Error updating dog products and reviews:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\nDatabase connection closed');
  }
};

// Run the script
updateDogProductsAndReviews();