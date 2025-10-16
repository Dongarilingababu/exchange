require('dotenv').config();
const express = require('express');
const path = require('path');
const morgan = require('morgan');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();

// Middleware
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Home page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Data model (inline for simplicity)
const BookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    author: { type: String, trim: true },
    description: { type: String, trim: true },
    price: { type: Number, required: true, min: 0 },
    contact: { type: String, required: true, trim: true },
    condition: {
      type: String,
      enum: ['new', 'like_new', 'good', 'fair', 'poor'],
      default: 'good',
    },
    sold: { type: Boolean, default: false },
    soldAt: { type: Date },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        required: true,
      },
      coordinates: {
        type: [Number], // [lng, lat]
        required: true,
      },
    },
  },
  { timestamps: true }
);
BookSchema.index({ location: '2dsphere' });
const Book = mongoose.model('Book', BookSchema);

function parseNumber(value, fallback) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

// API routes
app.get('/api/books', async (req, res) => {
  try {
    const lat = parseNumber(req.query.lat, null);
    const lng = parseNumber(req.query.lng, null);
    const maxDistanceKm = parseNumber(req.query.maxDistanceKm, 10);
    const maxDistanceMeters = maxDistanceKm * 1000;

    const query = { sold: false };
    let cursor;
    if (lat != null && lng != null) {
      query.location = {
        $near: {
          $geometry: { type: 'Point', coordinates: [lng, lat] },
          $maxDistance: maxDistanceMeters,
        },
      };
      cursor = Book.find(query).limit(50);
    } else {
      cursor = Book.find(query).sort({ createdAt: -1 }).limit(50);
    }
    const docs = await cursor.lean();
    res.json(docs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to list books' });
  }
});

app.post('/api/books', async (req, res) => {
  try {
    const { title, author, description, price, contact, condition } = req.body;
    const lat = parseNumber(req.body.lat, null);
    const lng = parseNumber(req.body.lng, null);
    if (lat == null || lng == null) {
      return res.status(400).json({ message: 'lat and lng are required' });
    }
    const created = await Book.create({
      title,
      author,
      description,
      price: parseNumber(price, 0),
      contact,
      condition,
      location: { type: 'Point', coordinates: [lng, lat] },
    });
    res.status(201).json(created);
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: err.message || 'Failed to create book' });
  }
});

app.get('/api/books/:id', async (req, res) => {
  try {
    const doc = await Book.findById(req.params.id).lean();
    if (!doc) return res.status(404).json({ message: 'Not found' });
    res.json(doc);
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: 'Invalid id' });
  }
});

app.patch('/api/books/:id', async (req, res) => {
  try {
    const updates = {};
    const allowed = ['title', 'author', 'description', 'price', 'contact', 'condition'];
    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        updates[key] = key === 'price' ? parseNumber(req.body[key], 0) : req.body[key];
      }
    }
    const lat = parseNumber(req.body.lat, null);
    const lng = parseNumber(req.body.lng, null);
    if (lat != null && lng != null) {
      updates.location = { type: 'Point', coordinates: [lng, lat] };
    }
    const updated = await Book.findByIdAndUpdate(req.params.id, updates, { new: true }).lean();
    if (!updated) return res.status(404).json({ message: 'Not found' });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: err.message || 'Update failed' });
  }
});

app.patch('/api/books/:id/sold', async (req, res) => {
  try {
    const updated = await Book.findByIdAndUpdate(
      req.params.id,
      { sold: true, soldAt: new Date() },
      { new: true }
    ).lean();
    if (!updated) return res.status(404).json({ message: 'Not found' });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: 'Failed to mark sold' });
  }
});

app.delete('/api/books/:id', async (req, res) => {
  try {
    const deleted = await Book.findByIdAndDelete(req.params.id).lean();
    if (!deleted) return res.status(404).json({ message: 'Not found' });
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: 'Delete failed' });
  }
});

const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/bookexchange';

mongoose
  .connect(MONGO_URI)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB:', err.message);
    process.exit(1);
  });