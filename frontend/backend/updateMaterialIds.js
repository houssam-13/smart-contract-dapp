const mongoose = require('mongoose');
require('dotenv').config();

if (!process.env.MONGO_URI) {
  console.error('Set MONGO_URI in your .env (see .env.example) before running this migration.');
  process.exit(1);
}

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const Equipment = require('./models/Equipment');

async function updateMaterialIds() {
  const all = await Equipment.find().sort({ createdAt: 1 });
  let i = 1;
  for (const doc of all) {
    doc.materialId = i++;
    await doc.save();
    console.log(`Updated ${doc._id} with materialId ${doc.materialId}`);
  }
  mongoose.disconnect();
}

updateMaterialIds(); 