// admin.js (Backend)

const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const inventoryModel = require('../models/inventoryModel');
const Order = require('../models/Order');
const Message = require('../models/Message');
const adminRouter = express.Router();

// Secret key for JWT
const JWT_SECRET = 'your_jwt_secret_key';  // Change this to a more secure secret

// Hardcoded Admin credentials
const adminUsername = '123';
const adminPassword = '123';  // Plaintext password (to hash before comparing)

const hashedPassword = bcrypt.hashSync(adminPassword, 10); // Hash the password before using it

// Admin Login Route
adminRouter.post('/login', async (req, res) => {
  const { username, password } = req.body;

  try {
    // Check if the username matches
    if (username !== adminUsername) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Compare the provided password with the stored hashed password
    const isMatch = await bcrypt.compare(password, hashedPassword);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Generate a JWT token
    const token = jwt.sign({ userId: 'admin123' }, JWT_SECRET, { expiresIn: '1h' });

    // Send the token in the response
    res.json({
      message: 'Login successful',
      token,  // Send the token to the frontend
      adminId: 'admin123', // Example of an admin ID
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

adminRouter.get("/stats", async (req, res) => {
  try {
    const products = await inventoryModel.countDocuments();
    const orders = await Order.countDocuments();




    const lowStockProducts = await inventoryModel.find({ quantity: { $lt: 10 } });
    const messages = {
      count: lowStockProducts.length,
      products: lowStockProducts,

    }



    res.json({ products, orders, messages });
  } catch (err) {
    console.error("Error fetching stats:", err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = adminRouter;
