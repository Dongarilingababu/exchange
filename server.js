const express = require("express");
const path = require("path");
const fs = require("fs");
const app = express();
const DATA_FILE = path.join(__dirname, "data.json");

app.use(express.json());

function readData() {
  try {
    const raw = fs.readFileSync(DATA_FILE, "utf8");
    return JSON.parse(raw);
  } catch (err) {
    return { books: [] };
  }
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// List books
app.get("/api/books", (req, res) => {
  const data = readData();
  res.json(data.books);
});

// Add book
app.post("/api/books", (req, res) => {
  const { title, price, contact } = req.body || {};
  if (!title || !price || !contact) {
    return res.status(400).json({ error: "title, price, contact are required" });
  }
  const data = readData();
  const book = {
    id: Date.now().toString(),
    title,
    price,
    contact,
    sold: false,
    createdAt: new Date().toISOString(),
  };
  data.books.push(book);
  writeData(data);
  res.status(201).json(book);
});

// Mark as sold
app.patch("/api/books/:id/sold", (req, res) => {
  const { id } = req.params;
  const data = readData();
  const book = data.books.find((b) => b.id === id);
  if (!book) {
    return res.status(404).json({ error: "Book not found" });
  }
  book.sold = true;
  writeData(data);
  res.json(book);
});

// Delete book
app.delete("/api/books/:id", (req, res) => {
  const { id } = req.params;
  const data = readData();
  const index = data.books.findIndex((b) => b.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Book not found" });
  }
  const [removed] = data.books.splice(index, 1);
  writeData(data);
  res.json(removed);
});

app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});