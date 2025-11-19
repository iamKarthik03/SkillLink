// controllers/chatController.js
import Chat from "../models/chat.js";

// Start or get existing chat
export const startChat = async (req, res) => {
  try {
    const userId = req.user.id;
    const tutorId = req.params.tutorId;

    let chat = await Chat.findOne({
      participants: { $all: [userId, tutorId] },
    });

    if (!chat) {
      chat = new Chat({ participants: [userId, tutorId], messages: [] });
      await chat.save();
    }

    res.json(chat);
  } catch (err) {
    res.status(500).json({ message: "Error starting chat" });
  }
};

// Send a message
export const sendMessage = async (req, res) => {
  try {
    const { text } = req.body;
    const userId = req.user.id;
    const chat = await Chat.findById(req.params.chatId);

    if (!chat) return res.status(404).json({ message: "Chat not found" });

    const message = { sender: userId, text };
    chat.messages.push(message);
    await chat.save();

    // Emit socket event to all participants
    req.io
      .to(chat.participants.map((id) => id.toString()))
      .emit("newMessage", {
        chatId: chat._id,
        message,
      });

    res.json(chat);
  } catch (err) {
    res.status(500).json({ message: "Error sending message" });
  }
};

// Get all chats for logged-in user
export const getChats = async (req, res) => {
  try {
    const userId = req.user.id;
    const chats = await Chat.find({ participants: userId })
      .populate("participants", "name email")
      .populate("messages.sender", "name");
    res.json(chats);
  } catch (err) {
    res.status(500).json({ message: "Error fetching chats" });
  }
};
