const Order = require('../models/Order');
const Cart = require('../models/Cart');
const User = require('../models/User');  
const nodemailer = require('nodemailer');
const CatProduct = require('../models/CatProduct');
const DogProduct = require('../models/DogProduct');
const FishProduct = require('../models/FishProduct');
const PetAccessory = require('../models/PetAccessory');
const PetHealth = require('../models/PetHealth');
const PetSupply = require('../models/PetSupply');

const findProductById = async (productId, productModel) => {
    let product;
    switch (productModel) {
        case 'CatProduct':
            product = await CatProduct.findOne({ ProductID: productId });
            break;
        case 'DogProduct':
            product = await DogProduct.findOne({ ProductID: productId });
            break;
        case 'FishProduct':
            product = await FishProduct.findOne({ ProductID: productId });
            break;
        case 'PetAccessory':
            product = await PetAccessory.findOne({ ProductID: productId });
            break;
        case 'PetHealth':
            product = await PetHealth.findOne({ ProductID: productId });
            break;
        case 'PetSupply':
            product = await PetSupply.findOne({ ProductID: productId });
            break;
        default:
            throw new Error('Unknown product model');
    }
    return product;
};


const sendOrderConfirmationEmail = async (order, userEmail) => {
    console.log('EMAIL DEBUG - Attempting to send email to:', userEmail);
    console.log('EMAIL DEBUG - Using email user:', process.env.EMAIL_USER);
    
    const transporter = nodemailer.createTransport({
        service: 'Gmail',
        auth: {
            user: process.env.EMAIL_USER || 'vijayshankar871992@gmail.com',
            pass: process.env.EMAIL_PASS || 'lcwk sizj llav sgcy',
        },
    });

    const mailOptions = {
        from: process.env.EMAIL_USER || 'vijayshankar871992@gmail.com',
        to: userEmail,
        subject: 'Order Confirmation',
        html: `<h1>Thank you for your order!</h1><p>Your order ID is <strong>${order._id}</strong>.</p><p>Total Price: Rs. ${order.totalPrice}</p><p>We will deliver your order soon.</p>`,
    };

    await transporter.sendMail(mailOptions);
};

exports.createOrder = async (req, res) => {
    console.log('ORDER DEBUG - Create order request received');
    console.log('ORDER DEBUG - User ID:', req.user?.id);
    console.log('ORDER DEBUG - Request body:', req.body);
    
    try {
        const { items, totalPrice, paymentMethod, fromCart } = req.body;
        const userId = req.user.id;
        
        console.log('ORDER DEBUG - Processing order for user:', userId);
        console.log('ORDER DEBUG - Items:', items?.length || 0);
        console.log('ORDER DEBUG - Total price:', totalPrice);
        console.log('ORDER DEBUG - Payment method:', paymentMethod);

        const orderItems = await Promise.all(items.map(async item => {
            const product = await findProductById(item.productId, item.productModel);
            if (!product) {
                throw new Error(`Product not found for ProductID: ${item.productId}`);
            }

            const image = product.Images && product.Images.length > 0 ? product.Images[0] : null;
            if (!image) {
                throw new Error(`Image not found for ProductID: ${item.productId}`);
            }

            return {
                productId: product._id,
                ProductName: product.ProductName,
                Price: product.Price,
                Weight: product.Weight,
                quantity: item.quantity,
                image: image,
                productModel: item.productModel
            };
        }));

        const calculatedTotalPrice = orderItems.reduce((total, item) => {
            return total + (item.Price * item.quantity);
        }, 0);

        if (totalPrice !== calculatedTotalPrice) {
            return res.status(400).json({ msg: 'Total price mismatch' });
        }

        const order = new Order({
            user: userId,
            items: orderItems,
            totalPrice: calculatedTotalPrice,
            paymentMethod,
            status: 'Processing',
            orderDate: new Date()
        });

        await order.save();

        if (fromCart) {
            await Cart.findOneAndUpdate(
                { user: userId },
                { $set: { items: [] } },
                { new: true }
            );
        }

        console.log('ORDER DEBUG - Order created successfully, attempting to send email');
        const user = await User.findById(userId);
        if (user && user.email) {
            try {
                await sendOrderConfirmationEmail(order, user.email);
                console.log('ORDER DEBUG - Email sent successfully');
            } catch (emailError) {
                console.error('ORDER DEBUG - Email sending failed, but order created:', emailError.message);
            }
        }

        console.log('ORDER DEBUG - Order creation completed, sending response');
        res.status(201).json(order);
    } catch (err) {
        console.error('ORDER DEBUG - Error creating order:', err.message);
        console.error('ORDER DEBUG - Error stack:', err.stack);
        res.status(500).send('Server Error');
    }
};

exports.getOrderHistory = async (req, res) => {
    try {
        const userId = req.user.id;
        const orders = await Order.find({ user: userId }).populate('items.productId');

        if (!orders) {
            return res.status(404).json({ msg: 'No orders found' });
        }

        res.status(200).json(orders);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

exports.getOrderById = async (req, res) => {
    try {
        const orderId = req.params.id;
        const order = await Order.findById(orderId).populate({
            path: 'items.productId',
            select: 'ProductName weight' 
        });

        if (!order) {
            return res.status(404).json({ msg: 'Order not found' });
        }

        res.status(200).json(order);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

exports.updateOrderStatus = async (req, res) => {
    try {
        const { orderId, status } = req.body;

        const order = await Order.findById(orderId);

        if (!order) {
            return res.status(404).json({ msg: 'Order not found' });
        }

        order.status = status;
        await order.save();

        res.status(200).json(order);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};
