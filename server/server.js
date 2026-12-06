require("dotenv").config(); // loads values from .env
const express = require("express");
const connectDB = require("./config/db");
const userRoutes = require("./routes/userRoutes");

const app = express();

app.use(express.json()); // lets Express read JSON sent by the frontend
app.use("/api/users", userRoutes); // every /api/users request goes to userRoutes

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});
