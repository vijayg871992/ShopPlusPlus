/**
 * User Model
 * Defines the MongoDB schema for user authentication and profile data
 */
const mongoose = require('mongoose');
const { Schema } = mongoose;

/**
 * Address schema for user delivery addresses
 */
const addressSchema = new Schema({
  fullname: { type: String, required: true },
  contactNo: { type: String, required: true },
  address: { type: String, required: true },
  pincode: { type: String, required: true }
});

/**
 * User schema with authentication fields and address management
 */
const userSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  mobile: { type: String, required: false },
  password: { type: String, required: false },
  googleId: { type: String, required: false, unique: true, sparse: true },
  addresses: [addressSchema]
});

const User = mongoose.model('User', userSchema);

module.exports = User;
