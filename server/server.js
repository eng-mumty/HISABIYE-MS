require("dotenv").config(); 
const express = require("express");
const connectDB = require("./config/db");
const userRoutes = require("./routes/userRoutes");
const customerRoutes = require("./routes/customerRoutes");

const app = express();

app.use(express.json({ limit: "10kb" })); 
app.use("/api/users", userRoutes);
app.use("/api/customers", customerRoutes); 


app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Invalid JSON." });
  }
  res.status(500).json({ message: "Server error." });
});

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});