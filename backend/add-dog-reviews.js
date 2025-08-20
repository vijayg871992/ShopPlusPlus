const mongoose = require('mongoose');
const Review = require('./models/Review');

// Connect to MongoDB
mongoose.connect('mongodb://127.0.0.1:27017/shopplusplus', {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

// Sample user data for reviews
const reviewUsers = [
    { id: '689025f0119a45f5ade05350', name: 'Priya Sharma', email: 'priya.sharma@email.com', contact: '9876543210' },
    { id: '689025fe4ef6e2033c0ee2e1', name: 'Rahul Verma', email: 'rahul.verma@email.com', contact: '9876543211' },
    { id: '6890275a3a508fd8aab5b098', name: 'Anjali Patel', email: 'anjali.patel@email.com', contact: '9876543212' },
    { id: '689025f0119a45f5ade05350', name: 'Amit Kumar', email: 'amit.kumar@email.com', contact: '9876543213' },
    { id: '689025fe4ef6e2033c0ee2e1', name: 'Neha Singh', email: 'neha.singh@email.com', contact: '9876543214' }
];

// Reviews for each product
const dogProductReviews = {
    'DOTS250001': [ // Premium Dog Food
        {
            title: 'My German Shepherd loves it!',
            rating: 5,
            description: 'I switched to this premium dog food 3 months ago and the difference is amazing. My German Shepherd\'s coat is shinier, he has more energy, and his digestion has improved significantly. The chicken flavor is a hit and he finishes his bowl every time. Great value for money considering the quality ingredients.'
        },
        {
            title: 'Good quality but a bit pricey',
            rating: 4,
            description: 'The food quality is excellent and my lab seems to enjoy it. I noticed improved energy levels and a healthier coat. However, it\'s slightly expensive compared to other brands. Still, I think it\'s worth it for the nutritional benefits.'
        },
        {
            title: 'Perfect for sensitive stomachs',
            rating: 5,
            description: 'My golden retriever has a sensitive stomach and this food has been a game changer. No more upset tummy issues! The kibble size is perfect for adult dogs and the ingredients list is impressive. Highly recommend for dogs with digestive issues.'
        },
        {
            title: 'Dogs love the taste',
            rating: 4,
            description: 'Both my dogs absolutely love this food. They get excited at meal times now. The 10kg pack lasts about a month for my two medium-sized dogs. Good quality ingredients and reasonably priced during discounts.'
        },
        {
            title: 'Excellent nutrition for active dogs',
            rating: 5,
            description: 'My border collie is very active and needs high-quality nutrition. This food provides all the essential nutrients and keeps him energetic throughout the day. The chicken and rice formula is gentle on his stomach. Will definitely repurchase!'
        }
    ],
    'DOTS250002': [ // Grain-Free Dog Food
        {
            title: 'Best grain-free option available',
            rating: 5,
            description: 'My dog developed grain allergies last year and finding good grain-free food was challenging. This HealthyPaws brand has been perfect! The beef flavor is rich and my dog\'s allergic reactions have completely stopped. Plus, sweet potatoes provide great nutrition.'
        },
        {
            title: 'Great for dogs with allergies',
            rating: 5,
            description: 'Switched to this after my vet recommended grain-free diet. My beagle\'s skin allergies have improved dramatically. The ingredients are top-notch and I love that it\'s suitable for all ages. A bit expensive but worth every penny.'
        },
        {
            title: 'Good but takes time to adjust',
            rating: 4,
            description: 'Quality is excellent but my dog took about a week to fully adjust to the new food. Started with mixing it with old food. Now he loves it! His energy levels are better and coat looks healthier.'
        },
        {
            title: 'Improved digestion significantly',
            rating: 5,
            description: 'My pug had constant digestive issues with regular dog food. This grain-free formula has solved all problems. No more bloating or gas. The beef flavor is appetizing and the peas add good fiber. Highly satisfied!'
        },
        {
            title: 'Premium quality, noticeable results',
            rating: 4,
            description: 'After 2 months of feeding this to my husky, I can see visible improvements in coat quality and overall health. The 8kg pack is convenient. Only wish it was slightly more affordable for regular purchase.'
        }
    ],
    'DOTS250003': [ // Canned Dog Food
        {
            title: 'Perfect for picky eaters',
            rating: 5,
            description: 'My puppy is extremely picky but loves this canned food! The turkey flavor is rich and the texture is perfect. I mix it with dry food sometimes. The real meat chunks are visible which gives confidence about quality.'
        },
        {
            title: 'Great for senior dogs',
            rating: 4,
            description: 'My 10-year-old dog finds it easier to eat wet food. This brand has good consistency, not too watery. The turkey with vegetables provides balanced nutrition. Only downside is it\'s more expensive than dry food.'
        },
        {
            title: 'Excellent quality wet food',
            rating: 5,
            description: 'The quality is evident from the smell and texture. My puppy goes crazy for this! I appreciate the real vegetable pieces. Great for training treats too when frozen in small portions. Will continue buying.'
        },
        {
            title: 'Good but messy',
            rating: 3,
            description: 'Food quality is good and my dog enjoys it. However, it\'s quite messy compared to dry food. The cans are also heavy to carry. But nutritionally it seems excellent and my dog\'s coat is shinier.'
        },
        {
            title: 'Perfect puppy food',
            rating: 5,
            description: 'Started my golden retriever puppy on this and he\'s thriving! Easy to digest, great ingredients, and he absolutely loves the taste. The 5kg pack lasts about 2 weeks. Convenient can size too.'
        }
    ],
    'DOTS250004': [ // Organic Wet Dog Food
        {
            title: 'Worth the premium price',
            rating: 5,
            description: 'Yes, it\'s expensive but the organic quality is unmatched. My senior dog\'s health has improved remarkably. The lamb is tender and the vegetables are fresh. You can actually see the quality difference. Absolutely recommend for senior dogs.'
        },
        {
            title: 'Best organic option',
            rating: 5,
            description: 'I only feed organic to my dogs and this is by far the best option. The ingredients are pure, no fillers or artificial additives. My dog\'s energy and coat quality have improved. The lamb flavor is a favorite.'
        },
        {
            title: 'Great for sensitive dogs',
            rating: 4,
            description: 'My dog has multiple food sensitivities. This organic food has been a blessing. No adverse reactions and he loves the taste. The price is high but considering it\'s organic and the health benefits, it\'s justified.'
        },
        {
            title: 'Premium quality shows',
            rating: 5,
            description: 'You can tell this is premium just by looking at it. Real lamb pieces, fresh vegetables, no weird smell. My older dog digests it easily. Has helped with his joint issues too. Highly recommend despite the price.'
        },
        {
            title: 'Excellent for senior dogs',
            rating: 5,
            description: 'My 12-year-old lab has been on this for 6 months. His health has improved, more active, better appetite. The organic ingredients make a real difference. The 4kg pack lasts about 10 days for him.'
        }
    ],
    'DOTS250005': [ // Chicken Dog Treats
        {
            title: 'Perfect training treats',
            rating: 5,
            description: 'These are perfect size for training! My dog goes crazy for them. The chicken flavor is authentic and they\'re not too hard. Great value for money. I break them into smaller pieces for training sessions.'
        },
        {
            title: 'Dogs love these!',
            rating: 4,
            description: 'Both my dogs love these treats. Good chewy texture that keeps them busy. The chicken smell is strong (in a good way for dogs!). Only issue is they finish too quickly because they love them so much.'
        },
        {
            title: 'Healthy and tasty',
            rating: 5,
            description: 'Finally found treats that are both healthy and loved by my picky eater. Real chicken is the first ingredient. Not too many calories either. Perfect for daily training rewards. Will definitely reorder.'
        },
        {
            title: 'Good quality treats',
            rating: 4,
            description: 'My German Shepherd enjoys these treats. They\'re chewy enough to keep him interested but not too hard. The 500g pack lasts about 2-3 weeks with daily use. Good ingredients list too.'
        },
        {
            title: 'Best value chicken treats',
            rating: 5,
            description: 'Tried many brands but these are the best value for money. My dog gets excited just seeing the package. They don\'t upset his stomach like some other treats. Perfect size for medium to large dogs.'
        }
    ],
    'DOTS250006': [ // Beef Dog Treats
        {
            title: 'Puppy approved!',
            rating: 5,
            description: 'My 4-month-old puppy loves these beef treats! Perfect size for puppies and the chewy texture helps with teething. Made with real beef which I appreciate. Great for potty training rewards.'
        },
        {
            title: 'Good for training',
            rating: 4,
            description: 'Using these for obedience training with great results. My dog is very motivated by these treats. The beef flavor is strong and appealing. Wish they were a bit smaller for training purposes.'
        },
        {
            title: 'Excellent quality beef treats',
            rating: 5,
            description: 'The quality is evident - real beef, not just flavoring. My puppy gets one after walks and training. They\'re soft enough for young teeth but chewy enough to be interesting. Great purchase!'
        },
        {
            title: 'Dogs love the taste',
            rating: 4,
            description: 'My two puppies fight over these treats! The beef flavor is definitely a hit. Good chewy consistency. Only complaint is they could be a bit more affordable for the quantity.'
        },
        {
            title: 'Perfect puppy treats',
            rating: 5,
            description: 'Been using these since my lab was 8 weeks old. Now at 6 months, still his favorite. The texture is perfect for puppies and the beef provides good protein. Highly recommend for puppy training.'
        }
    ],
    'DOTS250007': [ // Dental Chew Sticks
        {
            title: 'Great for dental health',
            rating: 4,
            description: 'My vet recommended dental chews and these work great. My dog\'s breath has improved and teeth look cleaner. The mint flavor is refreshing. He gets one daily after dinner. Good value for the pack size.'
        },
        {
            title: 'Effective and dogs love them',
            rating: 5,
            description: 'Been using these for 3 months and definitely see improvement in my dog\'s dental health. Less plaque buildup and fresher breath. My dog thinks it\'s a treat, not dental care! Win-win situation.'
        },
        {
            title: 'Helps with bad breath',
            rating: 4,
            description: 'My dog had terrible breath but these mint dental chews have helped significantly. Takes him about 10 minutes to finish one which is good for cleaning action. Will continue purchasing.'
        },
        {
            title: 'Good but not long-lasting',
            rating: 3,
            description: 'They do help with dental hygiene but my large dog finishes them too quickly. The mint flavor is nice and breath is fresher. Would prefer if they lasted longer for better cleaning action.'
        },
        {
            title: 'Vet approved and effective',
            rating: 5,
            description: 'My vet was impressed with my dog\'s dental improvement after using these for 2 months. The mint flavor is not overpowering. Good size for medium dogs. Definitely helps reduce tartar buildup.'
        }
    ],
    'DOTS250008': [ // Grain-Free Dental Treats
        {
            title: 'Perfect for allergic dogs',
            rating: 5,
            description: 'My dog has grain allergies and finding good dental treats was hard. These are perfect! The peanut butter flavor is loved by my dog and being grain-free means no allergic reactions. Teeth are definitely cleaner.'
        },
        {
            title: 'Dogs go crazy for peanut butter',
            rating: 5,
            description: 'The peanut butter flavor is a huge hit! My dog gets excited for his daily dental treat. I\'ve noticed less tartar and better breath. Love that they\'re grain-free and made with quality ingredients.'
        },
        {
            title: 'Expensive but worth it',
            rating: 4,
            description: 'These are pricier than regular dental treats but the grain-free formula is worth it for my sensitive dog. The peanut butter flavor is authentic and my dog\'s dental health has improved.'
        },
        {
            title: 'Great alternative to regular dental chews',
            rating: 5,
            description: 'My dog couldn\'t tolerate regular dental chews due to grain sensitivity. These solved the problem! Effective cleaning action and the peanut butter keeps him interested. Highly recommend for dogs with allergies.'
        },
        {
            title: 'Best grain-free dental option',
            rating: 5,
            description: 'Tried several grain-free dental treats and these are the best. My dog loves the taste and I love the results. Cleaner teeth, fresher breath, and no digestive issues. The 450g pack lasts about 3 weeks.'
        }
    ],
    'DOTS250009': [ // Nylon Chew Toy
        {
            title: 'Indestructible toy finally!',
            rating: 5,
            description: 'My German Shepherd destroys most toys but this nylon chew toy has lasted 2 months! Great for aggressive chewers. Helps keep teeth clean too. The size is perfect for large dogs. Best investment in a dog toy.'
        },
        {
            title: 'Durable and safe',
            rating: 4,
            description: 'Good quality nylon material that doesn\'t splinter. My dog chews on it daily and it\'s holding up well. Helps with his chewing needs without destroying furniture. Would recommend for heavy chewers.'
        },
        {
            title: 'Long-lasting chew toy',
            rating: 5,
            description: 'Finally found a toy that lasts! My lab has been using this for 3 months and it\'s still in good shape. Great for dental health too. Much better than constantly replacing destroyed toys.'
        },
        {
            title: 'Good for strong chewers',
            rating: 4,
            description: 'My pitbull is a power chewer and this toy has survived longer than any other. Some wear after a month but still functional. Keeps him occupied for hours. Good value for durability.'
        },
        {
            title: 'Perfect for teething',
            rating: 5,
            description: 'Bought this for my teething puppy and it\'s been a lifesaver. Durable enough to withstand puppy teeth but not too hard. Has saved my furniture and shoes! Highly recommend.'
        }
    ],
    'DOTS250010': [ // Rubber Chew Ball
        {
            title: 'Puppy\'s favorite toy',
            rating: 5,
            description: 'My golden retriever puppy is obsessed with this ball! Perfect size for puppies, bounces well, and durable rubber material. We play fetch daily and it\'s holding up great. The texture helps with teething too.'
        },
        {
            title: 'Great interactive toy',
            rating: 4,
            description: 'This ball bounces unpredictably which keeps my dog engaged. Good rubber quality, no strong chemical smell. My puppy carries it everywhere. Only wish it came in different sizes.'
        },
        {
            title: 'Durable and fun',
            rating: 5,
            description: 'Bought 2 months ago and still in perfect condition despite daily use. My puppy loves chasing and chewing it. The rubber is soft enough for puppy teeth but durable. Great for fetch games.'
        },
        {
            title: 'Good quality rubber ball',
            rating: 4,
            description: 'Better quality than pet store balls. Good bounce, right weight for throwing. My puppy enjoys both chewing and fetching with it. Has survived longer than expected with a teething puppy.'
        },
        {
            title: 'Perfect size for puppies',
            rating: 5,
            description: 'The size is ideal for my 3-month-old lab puppy. Not too big to carry, not small enough to swallow. The rubber texture helps clean teeth while playing. Best ball we\'ve bought so far.'
        }
    ],
    'DOTS250011': [ // Plush Squeaky Toy
        {
            title: 'Adorable and durable',
            rating: 5,
            description: 'This plush toy is so cute! My dog loves the squeaky sound and carries it everywhere. Surprisingly durable for a plush toy - survived 2 months so far. The size is perfect for cuddling and playing.'
        },
        {
            title: 'Dogs love the squeak',
            rating: 4,
            description: 'The squeaker is loud and gets my dog\'s attention immediately. Soft plush material is good for gentle play. My small dog uses it as a comfort toy too. Good quality for the price.'
        },
        {
            title: 'Great for all ages',
            rating: 5,
            description: 'Both my puppy and senior dog love this toy. The squeak isn\'t too annoying and the plush is soft. Has become my puppy\'s bedtime companion. Well-made with strong stitching.'
        },
        {
            title: 'Soft and squeaky fun',
            rating: 4,
            description: 'My dog gets excited every time he hears the squeak. The plush material is soft and safe. Has held up better than expected with moderate play. Good value squeaky toy.'
        },
        {
            title: 'Perfect comfort toy',
            rating: 5,
            description: 'My anxious dog loves this toy for comfort. The soft plush and gentle squeak calm him down. He sleeps with it every night. Great quality and the squeaker still works after months.'
        }
    ],
    'DOTS250012': [ // Interactive Squeaky Toy
        {
            title: 'Keeps dog entertained',
            rating: 5,
            description: 'This interactive toy is amazing for keeping my dog busy. Multiple squeakers create different sounds. The rubber material is durable and the design encourages play. My dog plays with it independently for long periods.'
        },
        {
            title: 'Great mental stimulation',
            rating: 5,
            description: 'Love how this toy engages my dog mentally. The different textures and sounds keep him interested. Perfect for rainy days when we can\'t go out. Built to last with quality materials.'
        },
        {
            title: 'Worth the price',
            rating: 4,
            description: 'More expensive than regular squeaky toys but the interactive features justify it. My border collie loves figuring out all the different sounds. Durable construction has survived heavy play.'
        },
        {
            title: 'Dogs stay engaged',
            rating: 5,
            description: 'Unlike regular toys, this keeps my dog\'s attention for extended periods. The varied squeakers and textures provide good stimulation. Great for intelligent breeds. Very satisfied with the purchase.'
        },
        {
            title: 'Best interactive toy',
            rating: 5,
            description: 'Bought many interactive toys but this is the favorite. My dog never gets bored of it. The rubber is thick and durable. Multiple squeakers still working after 3 months. Highly recommend!'
        }
    ],
    'DOTS250013': [ // Winter Dog Coat
        {
            title: 'Warm and stylish',
            rating: 5,
            description: 'This winter coat is perfect for cold morning walks. My dog stays warm and looks adorable. The fleece lining is so soft and the outer material is water-resistant. Easy to put on with velcro straps. Love it!'
        },
        {
            title: 'Great quality winter coat',
            rating: 5,
            description: 'The quality exceeded expectations for the price. Thick, warm material perfect for winter. My small dog loves wearing it. The sizing chart was accurate. Washes well too.'
        },
        {
            title: 'Keeps dog cozy',
            rating: 4,
            description: 'My senior dog feels the cold and this coat helps tremendously. Good insulation and covers well. The style is nice too. Only issue is it\'s a bit bulky for very active dogs.'
        },
        {
            title: 'Perfect for cold weather',
            rating: 5,
            description: 'Living in a cold climate, this coat is essential. My dog is comfortable even in freezing temperatures. The fleece lining is luxurious. Adjustable straps ensure good fit. Best winter purchase!'
        },
        {
            title: 'Worth every penny',
            rating: 5,
            description: 'Initially thought it was expensive but the quality is outstanding. My dog stays warm and dry. The coat has held up through an entire winter season. The polyester fleece combination works perfectly.'
        }
    ],
    'DOTS250014': [ // Rainproof Dog Jacket
        {
            title: 'Actually waterproof!',
            rating: 5,
            description: 'Finally found a truly waterproof jacket! My dog stays completely dry even in heavy rain. The material quality is excellent and the reflective strips are great for visibility. Hood is adjustable which is perfect.'
        },
        {
            title: 'Essential for rainy season',
            rating: 5,
            description: 'This jacket has made rainy walks enjoyable again. My dog stays dry and comfortable. Easy to clean - just wipe down. The bright color helps with visibility too. Excellent purchase!'
        },
        {
            title: 'High quality rain jacket',
            rating: 4,
            description: 'Good waterproofing and well-made. My dog doesn\'t mind wearing it which is a plus. The sizing runs slightly large. Great for keeping dry during walks. Would recommend for rainy climates.'
        },
        {
            title: 'Durable and effective',
            rating: 5,
            description: 'Used this jacket through monsoon season and it\'s still perfect. Completely waterproof and the material hasn\'t torn despite daily use. My dog stays dry and happy. Best rain jacket we\'ve owned.'
        },
        {
            title: 'Great investment',
            rating: 5,
            description: 'Expensive but worth it for dogs who need daily walks regardless of weather. The waterproofing is legitimate and it dries quickly. Reflective elements are very helpful for evening walks.'
        }
    ],
    'DOTS250015': [ // Cute Dog Sweater
        {
            title: 'Adorable and warm',
            rating: 5,
            description: 'This sweater is absolutely adorable on my puppy! The knit pattern is cute and the material is soft. Keeps him warm during chilly mornings. Easy to wash and maintains shape. Getting compliments everywhere!'
        },
        {
            title: 'Perfect fit for small dogs',
            rating: 4,
            description: 'Fits my small puppy perfectly. The wool-cotton blend is warm but breathable. Love the design and color options. My puppy seems comfortable wearing it. Good value for money.'
        },
        {
            title: 'Cozy and cute',
            rating: 5,
            description: 'My puppy looks so cute in this sweater! More importantly, it keeps him warm. The material is soft and doesn\'t irritate his skin. Stretchy enough for easy wearing. Will buy more colors!'
        },
        {
            title: 'Great for puppies',
            rating: 4,
            description: 'Bought for my 3-month-old puppy and it fits well. The sweater is warm without being too heavy. Nice quality for the price. Only issue is it pills slightly after washing.'
        },
        {
            title: 'Stylish and functional',
            rating: 5,
            description: 'This sweater is both fashionable and practical. My puppy stays warm and looks adorable. The quality is good and it\'s held up through multiple washes. Perfect for cold weather walks.'
        }
    ],
    'DOTS250016': [ // Knitted Dog Sweater
        {
            title: 'Beautiful hand-knitted quality',
            rating: 5,
            description: 'The hand-knitted quality is evident - beautiful stitching and attention to detail. My dog looks so distinguished wearing it! The wool-acrylic blend is perfect - warm but not itchy. Worth the extra cost.'
        },
        {
            title: 'Luxurious and warm',
            rating: 5,
            description: 'This is the most beautiful dog sweater I\'ve seen. The knitting is expertly done and the fit is perfect. My dog gets compliments constantly. Keeps him very warm in winter. Excellent quality!'
        },
        {
            title: 'High-end sweater',
            rating: 4,
            description: 'You can tell this is premium quality. The hand-knitted design is lovely and unique. My dog seems very comfortable in it. A bit pricey but the craftsmanship justifies it.'
        },
        {
            title: 'Gorgeous design',
            rating: 5,
            description: 'This sweater is a work of art! The knit pattern is intricate and beautiful. Fits my medium dog perfectly. The acrylic-wool blend is ideal for winter. So happy with this purchase!'
        },
        {
            title: 'Worth the investment',
            rating: 5,
            description: 'Initially hesitated due to price but so glad I bought it. The quality is exceptional and it looks amazing. My dog is warm and stylish. Has maintained shape and color after washing.'
        }
    ],
    'DOTS250017': [ // Adjustable Dog Collar
        {
            title: 'Perfect everyday collar',
            rating: 4,
            description: 'Good quality nylon collar for daily use. The adjustable feature is great as my dog is still growing. Buckle is secure and hasn\'t broken. The color hasn\'t faded after months of use. Good value.'
        },
        {
            title: 'Durable and adjustable',
            rating: 5,
            description: 'This collar has lasted longer than any other we\'ve tried. The adjustment range is excellent. The plastic buckle is surprisingly strong. My active dog hasn\'t managed to break it yet!'
        },
        {
            title: 'Great for growing puppies',
            rating: 5,
            description: 'Bought this for my puppy and the adjustability means I won\'t need to buy new collars as he grows. Good quality nylon and secure buckle. Comfortable for the dog. Excellent purchase!'
        },
        {
            title: 'Simple and effective',
            rating: 4,
            description: 'No-frills collar that does its job well. The nylon is thick and durable. Adjustment is easy and stays in place. My dog wears it 24/7 without any issues. Recommended for everyday use.'
        },
        {
            title: 'Good basic collar',
            rating: 4,
            description: 'Exactly what I needed - a simple, durable collar. The adjustable feature works well and the buckle is secure. Has survived swimming and rough play. Great value for the price.'
        }
    ],
    'DOTS250018': [ // Leather Dog Collar
        {
            title: 'Luxury collar worth the price',
            rating: 5,
            description: 'This leather collar is absolutely beautiful! The quality is exceptional - thick, genuine leather with solid metal hardware. My dog looks so distinguished. The leather has softened nicely with use. A worthwhile investment.'
        },
        {
            title: 'Premium quality leather',
            rating: 5,
            description: 'You can smell and feel the quality leather. The metal buckle is heavy-duty and the stitching is perfect. My dog seems more comfortable in this than synthetic collars. Gets better with age!'
        },
        {
            title: 'Stylish and durable',
            rating: 4,
            description: 'Beautiful leather collar that makes my dog look elegant. The craftsmanship is excellent. Metal buckle is very secure. Expensive but the quality justifies the price. Very satisfied.'
        },
        {
            title: 'Best collar investment',
            rating: 5,
            description: 'After going through multiple cheap collars, invested in this leather one. Best decision! It\'s wearing beautifully and will clearly last years. My dog looks handsome and it\'s very comfortable for him.'
        },
        {
            title: 'Classy and long-lasting',
            rating: 5,
            description: 'This collar elevates my dog\'s appearance! The leather quality is superb and the metal hardware is solid. Has developed a nice patina over months. Worth every penny for the durability and style.'
        }
    ],
    'DOTS250019': [ // Retractable Dog Leash
        {
            title: 'Freedom for dog, control for owner',
            rating: 5,
            description: 'This retractable leash is perfect for park walks. My dog gets freedom to explore while I maintain control. The retraction mechanism is smooth and the lock button works perfectly. Handle is comfortable even for long walks.'
        },
        {
            title: 'Great for trained dogs',
            rating: 4,
            description: 'Works wonderfully with my well-trained dog. The 5-meter length is perfect. Retraction is smooth and brake works instantly. Handle grip is comfortable. Not for dogs that pull excessively.'
        },
        {
            title: 'Convenient and reliable',
            rating: 5,
            description: 'Love the convenience of this retractable leash. My dog enjoys the extra freedom and I like the quick lock feature. Build quality is solid and it\'s survived daily use for months. Great purchase!'
        },
        {
            title: 'Good quality retractable',
            rating: 4,
            description: 'Better quality than cheaper alternatives. The mechanism hasn\'t jammed and the cord is strong. My medium-sized dog hasn\'t managed to break it. The handle could be more ergonomic but overall satisfied.'
        },
        {
            title: 'Perfect for open spaces',
            rating: 5,
            description: 'This leash is ideal for beach and park walks. My dog can roam while I keep control. The retraction is consistent and the brake is responsive. Has made walks more enjoyable for both of us!'
        }
    ],
    'DOTS250020': [ // Reflective Dog Leash
        {
            title: 'Safety first - excellent visibility',
            rating: 5,
            description: 'This reflective leash is a game-changer for evening walks! Cars can see us from far away. The reflective material is woven throughout, not just strips. Strong nylon construction. Feel much safer during night walks.'
        },
        {
            title: 'Bright and durable',
            rating: 5,
            description: 'The reflective material really works - lights up brilliantly when car headlights hit it. The leash itself is very strong and well-made. Perfect length for walking. Essential for anyone who walks dogs at night.'
        },
        {
            title: 'Great for early morning walks',
            rating: 4,
            description: 'I walk my dog before sunrise and this leash provides excellent visibility. The reflective material covers the entire length. Strong and durable construction. Slightly stiff initially but softens with use.'
        },
        {
            title: 'Safety and quality combined',
            rating: 5,
            description: 'Excellent quality leash with the added safety of reflective material. Has prevented several close calls with cyclists in the dark. The nylon is thick and strong. Handle is padded for comfort. Highly recommend!'
        },
        {
            title: 'Must-have for night walks',
            rating: 5,
            description: 'Cannot emphasize enough how much safer I feel with this reflective leash. The visibility is incredible. Quality is top-notch - strong clips and comfortable handle. Worth every penny for the peace of mind.'
        }
    ]
};

async function addReviews() {
    try {
        console.log('Starting to add reviews for dog products...');
        
        let totalReviewsAdded = 0;
        
        for (const [productId, reviews] of Object.entries(dogProductReviews)) {
            console.log(`\nAdding reviews for product ${productId}...`);
            
            for (let i = 0; i < reviews.length; i++) {
                const review = reviews[i];
                const user = reviewUsers[i % reviewUsers.length];
                
                // Random date within last 6 months
                const orderDate = new Date();
                orderDate.setDate(orderDate.getDate() - Math.floor(Math.random() * 180));
                
                const reviewDate = new Date(orderDate);
                reviewDate.setDate(reviewDate.getDate() + Math.floor(Math.random() * 30) + 1);
                
                const newReview = new Review({
                    user: user.id,
                    productId: productId,
                    productModel: 'DogProduct',
                    title: review.title,
                    rating: review.rating,
                    description: review.description,
                    userName: user.name,
                    userEmail: user.email,
                    userContact: user.contact,
                    orderDate: orderDate,
                    date: reviewDate,
                    images: [],
                    videos: []
                });
                
                await newReview.save();
                totalReviewsAdded++;
                console.log(`  ✓ Added review: "${review.title}" by ${user.name}`);
            }
        }
        
        console.log(`\n✅ Successfully added ${totalReviewsAdded} reviews for dog products!`);
        
    } catch (error) {
        console.error('Error adding reviews:', error);
    } finally {
        await mongoose.connection.close();
        console.log('Database connection closed.');
    }
}

// Run the script
addReviews();