// synergia-server.js

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

// ✅ 1. Connect to MongoDB
mongoose.connect("mongodb+srv://Adithishetty:adithi22@cluster0.wchaarp.mongodb.net/?appName=Cluster0")
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// ✅ 2. Define Schemas & Models
const eventSchema = new mongoose.Schema({
  name: { type: String, required: true },
  date: String,
  location: String,
  description: String,
  organizer: String,
});

const bookingSchema = new mongoose.Schema({
  participant: String,
  eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event' },
  bookedAt: { type: Date, default: Date.now }
});

const Event = mongoose.model('Event', eventSchema);
const Booking = mongoose.model('Booking', bookingSchema);

// ✅ 3. Event Routes

// Get all events
app.get('/events', async (req, res) => {
  try {
    const events = await Event.find();
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add new event
app.post('/events/add', async (req, res) => {
  try {
    const { name, date, location, description, organizer } = req.body;
    const newEvent = new Event({ name, date, location, description, organizer });
    await newEvent.save();
    res.json({ message: '✅ Event added successfully', event: newEvent });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get event by ID
app.get('/event/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: '❌ Event not found' });
    res.json(event);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update event
app.put('/event/:id', async (req, res) => {
  try {
    const { name, date, location, description, organizer } = req.body;
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      { name, date, location, description, organizer },
      { new: true }
    );
    if (!event) return res.status(404).json({ message: '❌ Event not found' });
    res.json({ message: '✅ Event updated successfully', event });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete event
app.delete('/event/:id', async (req, res) => {
  try {
    const deleted = await Event.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: '❌ Event not found' });
    res.json({ message: '🗑️ Event deleted successfully', deleted });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ✅ 4. Booking Routes

// Get all bookings
app.get('/api/bookings', async (req, res) => {
  try {
    const bookings = await Booking.find().populate('eventId');
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create booking
app.post('/api/bookings', async (req, res) => {
  try {
    const { participant, eventId } = req.body;
    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ message: '❌ Event not found' });

    const newBooking = new Booking({ participant, eventId });
    await newBooking.save();
    res.json({ message: '✅ Booking created successfully', booking: newBooking });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get booking by ID
app.get('/api/bookings/:id', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('eventId');
    if (!booking) return res.status(404).json({ message: '❌ Booking not found' });
    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update booking
app.put('/api/bookings/:id', async (req, res) => {
  try {
    const { participant } = req.body;
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { participant },
      { new: true }
    );
    if (!booking) return res.status(404).json({ message: '❌ Booking not found' });
    res.json({ message: '✅ Booking updated successfully', booking });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete booking
app.delete('/api/bookings/:id', async (req, res) => {
  try {
    const deleted = await Booking.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: '❌ Booking not found' });
    res.json({ message: '🗑️ Booking cancelled successfully', deleted });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ✅ 5. Default Route
app.get('/', (req, res) => {
  res.send('🎉 Welcome to the Synergia Event Booking API');
});

// ✅ 6. Start Server
app.listen(3000, () => {
  console.log('🚀 Synergia Event Booking API running at http://localhost:3000');
});
