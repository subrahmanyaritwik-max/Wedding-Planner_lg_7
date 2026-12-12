require("dotenv").config();

const express = require("express");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const coupleRoutes = require("./routes/coupleRoutes");
const vendorRoutes = require("./routes/vendorRoutes");
const weddingRoutes = require("./routes/weddingRoutes");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Wedding Planner API is running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/couples", coupleRoutes);
app.use("/api/vendors", vendorRoutes);
app.use("/api/weddings", weddingRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server could not start:", error.message);
    process.exit(1);
  }
}

startServer();
