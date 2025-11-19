import express from "express";
import LessonRequest from "../models/LessonRequest.js";
import Chat from "../models/chat.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// Request a lesson
router.post("/request", protect, async (req, res) => {
  try {
    const { tutorId, topic, message } = req.body;
    const newRequest = new LessonRequest({
      tutorId,
      learnerId: req.user._id,
      topic,
      message,
      status: "pending",
    });
    await newRequest.save();

    if (req.io) {
      req.io.to(tutorId.toString()).emit("new-lesson-request", {
        lessonId: newRequest._id,
        learnerName: req.user.name,
        tutorId,
        topic,
        message,
        status: "pending",
      });
    }

    res.status(201).json(newRequest);
  } catch (error) {
    console.error("Error creating lesson request:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Tutor accepts
router.put("/accept/:id", protect, async (req, res) => {
  try {
    const lesson = await LessonRequest.findById(req.params.id)
      .populate("learnerId", "name email")
      .populate("tutorId", "name email");
    if (!lesson) return res.status(404).json({ message: "Lesson not found" });
    if (lesson.tutorId._id.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized" });

    lesson.status = "accepted";
    await lesson.save();

    let chat = await Chat.findOne({
      participants: { $all: [lesson.tutorId._id, lesson.learnerId._id] },
    });
    if (!chat) {
      chat = new Chat({
        participants: [lesson.tutorId._id, lesson.learnerId._id],
        messages: [],
      });
    }
    chat.messages = chat.messages || [];
    chat.messages.push({
      sender: lesson.tutorId._id,
      content: `✅ ${lesson.tutorId.name} accepted your lesson on "${lesson.topic}"`,
    });
    await chat.save();

    if (req.io) {
      req.io.to(lesson.learnerId._id.toString()).emit("lesson-accepted", {
        lessonId: lesson._id,
        tutorName: lesson.tutorId.name,
        learnerName: lesson.learnerId.name,
        topic: lesson.topic,
        message: lesson.message,
        chatId: chat._id,
        status: lesson.status,
      });
    }

    res.json({ lesson, chatId: chat._id });
  } catch (error) {
    console.error("Error accepting lesson:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Tutor rejects
router.put("/reject/:id", protect, async (req, res) => {
  try {
    const lesson = await LessonRequest.findById(req.params.id)
      .populate("learnerId", "name email")
      .populate("tutorId", "name email");
    if (!lesson) return res.status(404).json({ message: "Lesson not found" });
    if (lesson.tutorId._id.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized" });

    lesson.status = "rejected";
    await lesson.save();

    if (req.io) {
      req.io.to(lesson.learnerId._id.toString()).emit("lesson-rejected", {
        lessonId: lesson._id,
        tutorName: lesson.tutorId.name,
        learnerName: lesson.learnerId.name,
        topic: lesson.topic,
        message: lesson.message,
        status: lesson.status,
      });
    }

    res.json({ lesson });
  } catch (error) {
    console.error("Error rejecting lesson:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get notifications
router.get("/notifications", protect, async (req, res) => {
  try {
    const user = req.user;
    let notifications = [];
    if (user.isTutor) {
      notifications = await LessonRequest.find({ tutorId: user._id, status: "pending" })
        .populate("learnerId", "name email")
        .sort({ createdAt: -1 });
    } else {
      notifications = await LessonRequest.find({ learnerId: user._id, status: "accepted" })
        .populate("tutorId", "name email")
        .sort({ createdAt: -1 });
    }
    res.json(notifications);
  } catch (error) {
    console.error("Error fetching notifications:", error);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
