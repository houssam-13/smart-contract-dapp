const mongoose = require('mongoose');

const EquipmentSchema = new mongoose.Schema({
  materialId: { type: Number, required: true, unique: true },
  name: { type: String, required: true },
  description: { type: String, required: true },
  ipfsHash: { type: String, required: true },
  filename: { type: String, required: true },
  price: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Equipment', EquipmentSchema); 