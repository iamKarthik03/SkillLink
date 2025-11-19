import mongoose from "mongoose";

const ChatMessageSchema = new mongoose.Schema(
  {
    chatId: { type: String, required: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    content: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.model("ChatMessage", ChatMessageSchema);
