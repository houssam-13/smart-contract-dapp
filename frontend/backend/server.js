const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/equipmentdb', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const db = mongoose.connection;
db.on('error', console.error.bind(console, 'MongoDB connection error:'));
db.once('open', () => {
  console.log('Connected to MongoDB');
});

const Equipment = require('./models/Equipment');
const User = require('./models/User');
const Rental = require('./models/Rental');
const JWT_SECRET = process.env.JWT_SECRET || 'changeme';

// Test route
app.get('/', (req, res) => {
  res.send('API is running');
});

// Add new equipment
app.post('/equipment', async (req, res) => {
  try {
    const { name, description, ipfsHash, filename, price } = req.body;
    // Find the max materialId and increment
    const lastEquipment = await Equipment.findOne().sort({ materialId: -1 });
    const nextMaterialId = lastEquipment ? lastEquipment.materialId + 1 : 1;
    const equipment = new Equipment({ materialId: nextMaterialId, name, description, ipfsHash, filename, price });
    await equipment.save();
    res.status(201).json(equipment);
  } catch (err) {
    res.status(500).json({ error: 'Failed to add equipment' });
  }
});

// Get all equipment
app.get('/equipment', async (req, res) => {
  try {
    const equipment = await Equipment.find().sort({ createdAt: -1 });
    res.json(equipment);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch equipment' });
  }
});

// Delete equipment by materialId
app.delete('/equipment/:materialId', async (req, res) => {
  try {
    const { materialId } = req.params;
    const result = await Equipment.deleteOne({ materialId: Number(materialId) });
    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'Equipment not found' });
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete equipment' });
  }
});

// Update equipment by materialId
app.put('/equipment/:materialId', async (req, res) => {
  try {
    const { materialId } = req.params;
    const update = req.body;
    const equipment = await Equipment.findOneAndUpdate(
      { materialId: Number(materialId) },
      update,
      { new: true }
    );
    if (!equipment) {
      return res.status(404).json({ error: 'Equipment not found' });
    }
    res.json(equipment);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update equipment' });
  }
});

// Register (email/password)
app.post('/register', async (req, res) => {
  try {
    const { email, password, name, phone } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ error: 'Email already registered' });
    const hash = await bcrypt.hash(password, 10);
    const user = new User({ email, password: hash, name, phone });
    await user.save();
    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user });
  } catch (err) {
    res.status(500).json({ error: 'Failed to register' });
  }
});

// Login (email/password)
app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: 'Invalid credentials' });
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(400).json({ error: 'Invalid credentials' });
    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user });
  } catch (err) {
    res.status(500).json({ error: 'Failed to login' });
  }
});

// Wallet login/register
app.post('/wallet-login', async (req, res) => {
  try {
    const { walletAddress, name, email, phone } = req.body;
    if (!walletAddress) return res.status(400).json({ error: 'Wallet address required' });
    let user = await User.findOne({ walletAddress });
    if (!user) {
      user = new User({ walletAddress, name, email, phone });
      await user.save();
    }
    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user });
  } catch (err) {
    res.status(500).json({ error: 'Failed to login with wallet' });
  }
});

// Auth middleware
function auth(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ error: 'No token' });
  const token = header.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}

// Get current user
app.get('/me', auth, async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user);
});

// Admin check middleware
function adminOnly(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin only' });
  }
  next();
}

// Create a rental (user must be logged in)
app.post('/rentals', auth, async (req, res) => {
  try {
    const { materialId, days, contractRentalId, walletAddress } = req.body;
    console.log('Received rental request:', { materialId, days, contractRentalId, walletAddress, userId: req.user.id });

    const user = await User.findById(req.user.id);
    if (!user) return res.status(401).json({ error: 'User not found' });

    const rental = new Rental({
      user: user._id,
      walletAddress: walletAddress,
      materialId,
      days,
      status: 'pending',
      contractRentalId
    });
    console.log('Attempting to save rental to DB:', rental);

    await rental.save();
    console.log('Rental saved successfully:', rental);

    res.status(201).json(rental);
  } catch (err) {
    console.error('Error creating rental:', err);
    res.status(500).json({ error: 'Failed to create rental' });
  }
});

// Get all rentals (admin only)
app.get('/rentals', auth, adminOnly, async (req, res) => {
  try {
    const rentals = await Rental.find().populate('user');
    res.json(rentals);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch rentals' });
  }
});

// Get rentals for current user
app.get('/my-rentals', auth, async (req, res) => {
  try {
    const rentals = await Rental.find({ user: req.user.id }).populate('user');
    res.json(rentals);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch user rentals' });
  }
});

// Update rental status (admin only)
app.put('/rentals/:id/status', auth, adminOnly, async (req, res) => {
  try {
    const { status } = req.body;
    const rental = await Rental.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!rental) return res.status(404).json({ error: 'Rental not found' });
    res.json(rental);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update rental status' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
}); 