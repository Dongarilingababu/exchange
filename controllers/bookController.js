const Book = require('../models/Book');

function parseNumber(value, fallback) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

exports.createBook = async (req, res) => {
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
};

exports.listBooks = async (req, res) => {
  try {
    const lat = parseNumber(req.query.lat, null);
    const lng = parseNumber(req.query.lng, null);
    const maxDistanceKm = parseNumber(req.query.maxDistanceKm, 10);
    const maxDistanceMeters = maxDistanceKm * 1000;

    let query = { sold: false };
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
};

exports.getBookById = async (req, res) => {
  try {
    const doc = await Book.findById(req.params.id).lean();
    if (!doc) return res.status(404).json({ message: 'Not found' });
    res.json(doc);
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: 'Invalid id' });
  }
};

exports.updateBook = async (req, res) => {
  try {
    const updates = {};
    const allowed = ['title', 'author', 'description', 'price', 'contact', 'condition'];
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = key === 'price' ? parseNumber(req.body[key], 0) : req.body[key];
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
};

exports.markBookSold = async (req, res) => {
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
};

exports.deleteBook = async (req, res) => {
  try {
    const deleted = await Book.findByIdAndDelete(req.params.id).lean();
    if (!deleted) return res.status(404).json({ message: 'Not found' });
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: 'Delete failed' });
  }
};
