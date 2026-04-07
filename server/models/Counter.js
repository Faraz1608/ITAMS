import mongoose from 'mongoose';

/**
 * Counter model — tracks the last-used sequential number per device type
 * so that serial numbers like LAP-0001, DSK-0002, etc. can be generated.
 */
const counterSchema = new mongoose.Schema({
  deviceType: {
    type: String,
    required: true,
    unique: true,
    enum: ['Laptop', 'Desktop', 'Monitor', 'Printer', 'Phone', 'Tablet', 'Other'],
  },
  seq: {
    type: Number,
    default: 0,
  },
});

/**
 * Atomically increment the counter for the given device type and return the
 * full serial number string.
 *
 * @param {string} deviceType — one of the enum values above
 * @returns {Promise<string>} e.g. "LAP-0001"
 */
counterSchema.statics.getNextSerialNumber = async function (deviceType) {
  const prefixMap = {
    Laptop: 'LAP',
    Desktop: 'DSK',
    Monitor: 'MON',
    Printer: 'PRT',
    Phone: 'PHN',
    Tablet: 'TAB',
    Other: 'OTH',
  };

  const prefix = prefixMap[deviceType] || 'OTH';

  // findOneAndUpdate with upsert guarantees atomicity even under concurrency
  const counter = await this.findOneAndUpdate(
    { deviceType },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );

  const padded = String(counter.seq).padStart(4, '0');
  return `${prefix}-${padded}`;
};

const Counter = mongoose.model('Counter', counterSchema);
export default Counter;
