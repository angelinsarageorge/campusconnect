const express = require('express');
const mongoose = require('mongoose');
const Event = require('../models/Event');

const router = express.Router();

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// GET /api/events - List all events sorted by upcoming date
router.get('/', async (req, res) => {
  try {
    const events = await Event.find().sort({ date: 1, createdAt: -1 });
    res.json(events);
  } catch (error) {
    console.error('Error fetching events:', error.message);
    res.status(500).json({ error: 'Failed to fetch events.' });
  }
});

// GET /api/events/:id - Get a single event with its details and registrations
router.get('/:id', async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid event ID.' });
  }

  try {
    const event = await Event.findById(id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found.' });
    }
    res.json(event);
  } catch (error) {
    console.error('Error fetching event:', error.message);
    res.status(500).json({ error: 'Failed to fetch event details.' });
  }
});

// POST /api/events - Create a new campus event
router.post('/', async (req, res) => {
  const { title, description, date, venue, category } = req.body || {};

  if (!title || !description || !date || !venue || !category) {
    return res.status(400).json({
      error: 'Please provide title, description, date, venue, and category.'
    });
  }

  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) {
    return res.status(400).json({ error: 'Please provide a valid event date.' });
  }

  try {
    const newEvent = await Event.create({
      title: String(title).trim(),
      description: String(description).trim(),
      date: parsedDate,
      venue: String(venue).trim(),
      category: String(category).trim()
    });

    res.status(201).json(newEvent);
  } catch (error) {
    console.error('Error creating event:', error.message);
    res.status(400).json({ error: error.message || 'Failed to create event.' });
  }
});

// DELETE /api/events/:id - Delete an event
router.delete('/:id', async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid event ID.' });
  }

  try {
    const deletedEvent = await Event.findByIdAndDelete(id);
    if (!deletedEvent) {
      return res.status(404).json({ error: 'Event not found.' });
    }
    res.json({ message: 'Event deleted successfully.', id: deletedEvent._id });
  } catch (error) {
    console.error('Error deleting event:', error.message);
    res.status(500).json({ error: 'Failed to delete event.' });
  }
});

// POST /api/events/:id/register - Register a student for an event
router.post('/:id/register', async (req, res) => {
  const { id } = req.params;
  const { name, email } = req.body || {};

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid event ID.' });
  }

  const cleanName = name ? String(name).trim() : '';
  const cleanEmail = email ? String(email).trim().toLowerCase() : '';

  if (!cleanName || !cleanEmail) {
    return res.status(400).json({ error: 'Student name and email are required.' });
  }

  if (!emailRegex.test(cleanEmail)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  try {
    const event = await Event.findById(id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found.' });
    }

    const alreadyRegistered = event.registrations.some(
      (reg) => reg.email.toLowerCase() === cleanEmail
    );
    if (alreadyRegistered) {
      return res.status(409).json({
        error: 'This email is already registered for this event.'
      });
    }

    event.registrations.push({
      name: cleanName,
      email: cleanEmail
    });
    await event.save();

    res.status(201).json({
      message: `Successfully registered ${cleanName} for "${event.title}".`,
      event
    });
  } catch (error) {
    console.error('Error registering student:', error.message);
    res.status(500).json({ error: 'Failed to register for event.' });
  }
});

module.exports = router;
