require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const Event = require('./models/Event');
const eventsRouter = require('./routes/events');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/campusconnect';

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/api/health', (req, res) => {
  const dbStates = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  const dbStatus = dbStates[mongoose.connection.readyState] || 'unknown';
  res.json({
    status: 'ok',
    service: 'CampusConnect API',
    database: dbStatus,
    timestamp: new Date().toISOString()
  });
});

// Event routes
app.use('/api/events', eventsRouter);

// GET /api/registrations - List all registrations across all events
app.get('/api/registrations', async (req, res) => {
  try {
    const events = await Event.find()
      .select('title date venue category registrations')
      .sort({ date: 1 });

    const registrations = [];
    for (const event of events) {
      for (const reg of event.registrations) {
        registrations.push({
          id: reg._id,
          eventId: event._id,
          eventTitle: event.title,
          eventDate: event.date,
          eventVenue: event.venue,
          eventCategory: event.category,
          name: reg.name,
          email: reg.email,
          registeredAt: reg.registeredAt
        });
      }
    }

    registrations.sort((a, b) => new Date(b.registeredAt) - new Date(a.registeredAt));
    res.json(registrations);
  } catch (error) {
    console.error('Error fetching registrations:', error.message);
    res.status(500).json({ error: 'Failed to fetch registrations.' });
  }
});

// 404 handler for unknown API routes
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Connect to MongoDB and start the server
async function startServer() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`CampusConnect API running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  }
}

startServer();
