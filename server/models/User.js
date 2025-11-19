// models/User.js
import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  bio: { type: String, default: '' },
  isTutor: { type: Boolean, default: false },
  skills: { type: [String], default: [] },
  profilePic: { type: String, default: '' },
  credits: { type: Number, default: 0 },
  lessonsLearned: { type: Number, default: 0 },
  lessonsTaught: { type: Number, default: 0 },
  activity: { type: [String], default: [] },
});

// Create the model
const User = mongoose.model("User", UserSchema);

export default User;
