import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import http from "http";
import { Server } from "socket.io";

import userRoutes from "./routes/userRoutes.js";
import authRoutes from "./routes/auth.js";
import chatRoutes from "./routes/chatroutes.js";
import lessonRoutes from "./routes/lessonRoutes.js";

import ChatMessage from "./models/ChatMessage.js"; // New model for messages

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/users", userRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/lessons", lessonRoutes);

// MongoDB connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) =>
    console.error("❌ MongoDB connection error:", err.message)
  );

// Socket.io setup
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

// Add io to req
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Socket connection
io.on("connection", (socket) => {
  console.log("🔌 New client connected:", socket.id);

  socket.on("join", (userId) => {
    if (userId) socket.join(userId);
  });

  socket.on("send-message", async ({ chatId, senderId, content }) => {
    try {
      // Save message to MongoDB
      const message = await ChatMessage.create({ chatId, sender: senderId, content });

      // Emit to participants
      io.to(chatId).emit("new-message", { chatId, message });
    } catch (err) {
      console.error("Socket send-message error:", err.message);
    }
  });

  socket.on("disconnect", () => console.log("Client disconnected:", socket.id));
});

server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
