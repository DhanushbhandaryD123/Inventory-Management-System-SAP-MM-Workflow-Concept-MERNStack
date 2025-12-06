const mongoose = require("mongoose");

const inventorySchema = new mongoose.Schema({
  name: { type: String, required: true },
  quantity: { type: Number, required: true },
  price: { type: Number, required: true },
  description: { type: String },
  image: { type: String }, // ✅ New field to store image filename
});

module.exports = mongoose.model("Inventory", inventorySchema);
