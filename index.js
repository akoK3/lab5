const express = require("express");
const Datastore = require("nedb-promises");
const path = require("path");

const app = express();
const db = Datastore.create({ filename: "data.db", autoload: true });
const port = process.env.PORT || 3000;

// IMPORTANT: middleware
app.use(express.json());


app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.url}`);
  next();
});


app.use(express.static(path.join(__dirname, "public")));

// Insert
app.post("/insert", async (req, res) => {
  try {
    const doc = req.body;

    if (!doc || typeof doc !== "object" || Array.isArray(doc)) {
      return res.status(400).json({ error: "Insert body must be a JSON object." });
    }

    const inserted = await db.insert(doc);
    return res.json(inserted);
  } catch (err) {
    return res.status(500).json({ error: err.message || "Insert failed." });
  }
});

// Search (POST with JSON body)
app.post("/search", async (req, res) => {
  try {
    const query = req.body;

    if (!query || typeof query !== "object" || Array.isArray(query)) {
      return res.status(400).json({ error: "Search body must be a JSON object." });
    }

    const results = await db.find(query);
    return res.json(results);
  } catch (err) {
    return res.status(500).json({ error: err.message || "Search failed." });
  }
});


app.get("/search", async (req, res) => {
  try {
    const results = await db.find(req.query);
    return res.json(results);
  } catch (err) {
    return res.status(500).json({ error: err.message || "Search failed." });
  }
});


app.use((req, res, next) => {
  if (req.path.startsWith("/insert") || req.path.startsWith("/search")) {
    return res.status(404).json({ error: `No route for ${req.method} ${req.path}` });
  }
  next();
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});