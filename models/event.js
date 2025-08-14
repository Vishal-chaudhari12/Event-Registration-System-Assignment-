import mongoose from "mongoose";

const attendeeSchema = new mongoose.Schema({
  name: String,
  email: { type: String, lowercase: true },
});

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  date: { type: Date, required: true },
  capacity: { type: Number, required: true },
  attendees: [attendeeSchema],
  cancelled: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("Event", eventSchema);
