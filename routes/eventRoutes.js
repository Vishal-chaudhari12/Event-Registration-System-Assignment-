import express from "express";
import Event from "../models/event.js";

const router = express.Router();

// Create event
router.post("/", async (req, res) => {
  try {
    const { title, date, capacity } = req.body;
    if (new Date(date) <= new Date()) {
      return res.status(400).json({ message: "Event date must be in the future" });
    }
    const event = new Event({ title, date, capacity });
    await event.save();
    res.json(event);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get events with filter, sort, search, pagination
router.get("/", async (req, res) => {
  try {
    let { search, sortBy = "date", order = "asc", page = 1, limit = 5 } = req.query;
    const query = {};
    if (search) {
      query.title = { $regex: search, $options: "i" };
    }
    const events = await Event.find(query)
      .sort({ [sortBy]: order === "asc" ? 1 : -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /events/:id
router.put('/events/:id', async (req, res) => {
  try {
    const eventId = req.params.id;
    const updatedData = req.body;

    const event = await Event.findByIdAndUpdate(eventId, updatedData, { new: true });

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    res.json({
      message: "Event updated successfully",
      event
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// Register attendee
router.post("/:id/register", async (req, res) => {
  try {
    const { name, email } = req.body;
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    if (event.cancelled) return res.status(400).json({ message: "Event is cancelled" });
    if (event.attendees.some(a => a.email === email.toLowerCase())) {
      return res.status(400).json({ message: "Email already registered" });
    }
    if (event.attendees.length >= event.capacity) {
      return res.status(400).json({ message: "Event is full" });
    }
    event.attendees.push({ name, email });
    await event.save();
    res.json(event);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Cancel event
router.post("/:id/cancel", async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    event.cancelled = true;
    await event.save();
    res.json({ message: "Event cancelled" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Event statistics
router.get("/:id/stats", async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json({
      totalAttendees: event.attendees.length,
      remainingSeats: event.capacity - event.attendees.length,
      cancelled: event.cancelled
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


export default router;
