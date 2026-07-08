// Migration script: Copy 'hours' to 'days' in all rentals, then remove 'hours' field
const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const Rental = require('./models/Rental');

async function migrateHoursToDays() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/equipmentdb', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });
  console.log('Connected to MongoDB');

  const rentals = await Rental.find({ hours: { $exists: true } });
  let updated = 0;
  let skipped = 0;
  for (const rental of rentals) {
    if (typeof rental.hours === 'number' && !isNaN(rental.hours)) {
      rental.days = rental.hours;
      rental.hours = undefined;
      try {
        await rental.save();
        updated++;
      } catch (err) {
        console.error(`Failed to update rental ${rental._id}:`, err.message);
        skipped++;
      }
    } else {
      console.warn(`Skipping rental ${rental._id}: invalid or missing 'hours' value.`);
      skipped++;
    }
  }
  console.log(`Migration complete. Updated: ${updated}, Skipped: ${skipped}`);
  await mongoose.disconnect();
}

migrateHoursToDays().catch(err => {
  console.error('Migration failed:', err);
  process.exit(1);
}); 