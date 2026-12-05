
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
require("dotenv").config();
const db = require("./database/db");
const authRoutes = require("./routes/auth");
const profileRoutes = require("./routes/profile");
const recordsRoutes = require("./routes/records");
const qrRoutes = require("./routes/qr");
const extractRoutes = require("./routes/extract");
const accessRoutes = require("./routes/access");
const app = express();

// Middleware
app.use(cors());
app.use(helmet());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/records", recordsRoutes);
app.use("/api/qr", qrRoutes);
app.use("/api/records/extract", extractRoutes);
app.use("/api/access", accessRoutes);
// Test route
app.get("/", (req, res) => {
    res.send("MediVault 360 Backend is Running!");
});

// Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`MediVault Backend running on port ${PORT}`);
});
