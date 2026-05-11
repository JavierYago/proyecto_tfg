const mongoose = require('mongoose');

const EquippedSchema = new mongoose.Schema(
  {
    slot: { type: String, required: true },
    itemId: { type: String, required: true },
  },
  { _id: false }
);

const InventorySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    genero: {
      type: String,
      enum: ['hombre', 'mujer'],
      default: 'hombre',
    },
    ownedItems: {
      type: [String],
      default: [],
    },
    equipped: {
      type: [EquippedSchema],
      default: [],
    },
    crowns: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Inventory', InventorySchema);