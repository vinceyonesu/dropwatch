require("dotenv").config();
const express = require("express");
const cors = require("cors");
const cron = require("node-cron");
const db = require("./database");
const { scrapePrice } = require("./scraper");
const { sendAlert } = require("./mailer");

const app = express();
app.use(cors());
app.use(express.json());

// GET all tracked products
app.get("/products", (req, res) => {
  db.all("SELECT * FROM products", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// POST a new product to track
app.post("/products", (req, res) => {
  const { url, targetPrice, email } = req.body;
  if (!url || !targetPrice || !email)
    return res.status(400).json({ error: "Missing fields" });

  db.run(
    "INSERT INTO products (url, targetPrice, email, currentPrice, status) VALUES (?, ?, ?, ?, ?)",
    [url, targetPrice, email, null, "tracking"],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID, url, targetPrice, email, status: "tracking" });
    }
  );
});

// DELETE a tracked product
app.delete("/products/:id", (req, res) => {
  db.run("DELETE FROM products WHERE id = ?", [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ deleted: this.changes });
  });
});

// Check prices every 3 hours
cron.schedule("0 */3 * * *", async () => {
  console.log("⏰ Checking prices...");
  db.all("SELECT * FROM products WHERE status = 'tracking'", [], async (err, rows) => {
    if (err) return console.error(err);
    for (const product of rows) {
      const currentPrice = await scrapePrice(product.url);
      if (!currentPrice) continue;

      db.run("UPDATE products SET currentPrice = ? WHERE id = ?", [currentPrice, product.id]);

      if (currentPrice <= product.targetPrice) {
        await sendAlert(product.email, product.url, currentPrice, product.targetPrice);
        db.run("UPDATE products SET status = 'alerted' WHERE id = ?", [product.id]);
        console.log(`🎉 Price drop! Alerted ${product.email}`);
      }
    }
  });
});

app.listen(3001, () => console.log("🚀 Server running on port 3001"));