const mongoose = require('mongoose');

// Counter Schema for tracking sequences
const counterSchema = new mongoose.Schema({
  _id: { type: String, required: true }, // sequence name
  seq: { type: Number, default: 200 }    // ✅ starting point (200 so next = 201)
});

const Counter = mongoose.model('Counter', counterSchema);

// Inventory Item Schema
const itemSchema = new mongoose.Schema({
  itemId: {
    type: String,
    unique: true
  },
  itemName: {
    type: String,
    required: true
  },
  description: String,
  category: String,
  quantity: {
    showroomA: { type: Number, default: 0 },
    showroomB: { type: Number, default: 0 }
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  performedBy: {
    type: String,
    default: null
  },
  role: {
    type: String,
    default: null
  },
  action: {
    type: String,
    enum: ['Add', 'Transfer', 'Damage'],
    default: 'Add'
  },
  initialPrice: { type: Number, required: true },
soldPrice: { type: Number, default: 0 },
totalSale: { type: Number, default: 0 },
profit: { type: Number, default: 0 },
}, { timestamps: true });

// Pre-save middleware to generate incremental itemId
itemSchema.pre('save', async function (next) {
  if (!this.itemId) {
    try {
      // Make sure counter exists
      let counter = await Counter.findById('itemId');

      if (!counter) {
        // If no counter, create starting at 200
        counter = await Counter.create({ _id: 'itemId', seq: 200 });
      }

      // Increment counter atomically
      counter = await Counter.findByIdAndUpdate(
        { _id: 'itemId' },
        { $inc: { seq: 1 } },
        { new: true }
      );

      // Assign formatted ID
      this.itemId = `ITEM-${String(counter.seq).padStart(4, '301')}`;
    } catch (err) {
      return next(err);
    }
  }
  next();
});

module.exports = mongoose.model('InventoryItem', itemSchema);

/*const mongoose = require('mongoose');

// Counter Schema for tracking sequences
const counterSchema = new mongoose.Schema({
  _id: { type: String, required: true }, // sequence name
  seq: { type: Number, default: 200 }    // default starting point
});

const Counter = mongoose.model('Counter', counterSchema);

// Inventory Item Schema
const itemSchema = new mongoose.Schema({
  itemId: {
    type: String,
    unique: true
  },
  itemName: {
    type: String,
    required: true
  },
  description: String,
  category: String,
  quantity: {
    showroomA: { type: Number, default: 0 },
    showroomB: { type: Number, default: 0 }
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  performedBy: {
    type: String,
    default: null
  },
  role: {
    type: String,
    default: null
  },
  action: {
    type: String,
    enum: ['Add', 'Transfer', 'Damage'],
    default: 'Add'
  }
}, { timestamps: true });

// Pre-save middleware to generate incremental itemId safely
itemSchema.pre('save', async function (next) {
  if (!this.itemId) {
    try {
      // Ensure counter is synced with the highest existing item
      let counter = await Counter.findById('itemId');

      if (!counter) {
        // Find the item with the highest itemId
        const lastItem = await this.constructor
          .findOne({ itemId: { $exists: true } })
          .sort({ itemId: -1 }) // highest itemId string
          .exec();

        let lastNumber = 200; // ✅ start at 200 if no items exist

        if (lastItem && lastItem.itemId) {
          const match = lastItem.itemId.match(/ITEM-(\d+)/);
          if (match) {
            lastNumber = parseInt(match[1], 10);
          }
        }

        // Initialize counter with the lastNumber found
        counter = await Counter.create({ _id: 'itemId', seq: lastNumber });
      }

      // Atomically increment sequence
      counter = await Counter.findByIdAndUpdate(
        { _id: 'itemId' },
        { $inc: { seq: 1 } },
        { new: true }
      );

      this.itemId = `ITEM-${String(counter.seq).padStart(4, '0')}`;
    } catch (err) {
      return next(err);
    }
  }
  next();
});

module.exports = mongoose.model('InventoryItem', itemSchema);
*/