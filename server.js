const express = require("express");
const mongoose = require("mongoose");
const morgan = require("morgan");
const bodyParser = require("body-parser");
const dotenv = require("dotenv");

dotenv.config();

const app = express();
app.use(morgan("dev"));
app.use(bodyParser.json());

const PORT = process.env.PORT || 3000;
const MONGO_URI =
  process.env.MONGO_URI || "mongodb://localhost:27017/user_role_db";

// Routes
const userRoutes = require("./routes/users");
const roleRoutes = require("./routes/roles");

app.use("/users", userRoutes);
app.use("/roles", roleRoutes);

app.get("/", (req, res) => res.json({ message: "User-Role API running" }));

mongoose
  .connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => {
    console.log("Connected to MongoDB");
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("MongoDB connection error", err);
  });
