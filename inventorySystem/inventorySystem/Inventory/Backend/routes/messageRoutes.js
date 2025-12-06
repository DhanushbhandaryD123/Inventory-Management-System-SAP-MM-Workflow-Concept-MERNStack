const express = require("express");
const Message = require("../models/Message");

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    // console.log("Incoming message:", req.body);   // 👀 log what comes
    const newMessage = new Message(req.body);
    await newMessage.save();
    // console.log("Message saved to DB:", newMessage);  // 👀 log after save
    res.status(201).json({ success: true, message: "Message saved" });
  } catch (error) {
    console.error("Error saving message:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});


// Get all messages
router.get("/", async (req, res) => {
  try {
    const messages = await Message.find().sort({ createdAt: -1 });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
