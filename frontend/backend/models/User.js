const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  walletAddress: { type: String, unique: true, sparse: true }, // optional for wallet users
  email: { type: String, unique: true, sparse: true }, // optional for wallet users
  password: { type: String }, // hashed password for email/password users
  name: { type: String },
  phone: { type: String },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', UserSchema); 