const mongoose = require('mongoose');

const RentalSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // reference to user
  walletAddress: { type: String, required: true },
  materialId: { type: Number, required: true },
  days: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'approved', 'returned', 'rejected'], default: 'pending' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  contractRentalId: { type: Number, unique: true, sparse: true },
});

module.exports = mongoose.model('Rental', RentalSchema); 