import express from "express";
import { protect } from "../middleware/auth.js";
import Chat from "../models/chat.js";
import Message from "../models/Message.js";

const router = express.Router();

// Start or get chat
router.post("/start/:tutorId", protect, async (req, res) => {
  try {
    const userId = req.user._id;
    const tutorId = req.params.tutorId;

    let chat = await Chat.findOne({ participants: { $all: [userId, tutorId] } })
      .populate("participants", "name email");

    if (!chat) {
      chat = new Chat({ participants: [userId, tutorId], messages: [] });
      await chat.save();
      chat = await chat.populate("participants", "name email");
    }

    res.json(chat);
  } catch (err) {
    console.error("❌ Error starting chat:", err);
    res.status(500).json({ message: "Error starting chat" });
  }
});

// Send message
router.post("/:chatId/messages", protect, async (req, res) => {
  try {
    const { content } = req.body;
    const userId = req.user._id;

    const chat = await Chat.findById(req.params.chatId).populate("participants", "name email");
    if (!chat) return res.status(404).json({ message: "Chat not found" });

    const message = { sender: userId, content };
    chat.messages.push(message);
    await chat.save();

    if (req.io) {
      chat.participants.forEach((p) => {
        req.io.to(p._id.toString()).emit("new-message", {
          chatId: chat._id,
          message,
        });
      });
    }

    res.json(message);
  } catch (err) {
    console.error("❌ Error sending message:", err);
    res.status(500).json({ message: "Error sending message" });
  }
});

// Get chats
router.get("/", protect, async (req, res) => {
  try {
    const chats = await Chat.find({ participants: req.user._id })
      .populate("participants", "name email");
    res.json(chats);
  } catch (err) {
    console.error("❌ Error fetching chats:", err);
    res.status(500).json({ message: "Error fetching chats" });
  }
});

// Get chat messages
router.get("/:chatId/messages", protect, async (req, res) => {
  try {
    const chat = await Chat.findById(req.params.chatId).populate("messages.sender", "name email");
    if (!chat) return res.status(404).json({ message: "Chat not found" });
    res.json(chat.messages);
  } catch (err) {
    console.error("❌ Error fetching messages:", err);
    res.status(500).json({ message: "Error fetching messages" });
  }
});

export default router;
