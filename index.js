const express = require("express"); // import express
const mongoose = require("mongoose"); // import mongoose for DB
const cors = require("cors"); // import cors for cross-origin

const jwt = require("jsonwebtoken"); // import JWT

const app = express(); // create server app

app.use(express.json()); // convert JSON to JS object app.use(cors()); // allow frontend connection

// CONNECT DATABASE

mongoose.connect(
  "mongodb+srv://luna:maha3103@cluster0.x5ja8ko.mongodb.net/?appName=Cluster0"
); // connect to MongoDB Atlas then(() => console.log("MongoDB Connected")) // success message.catch((err) => console.log("err", err)); // error handling

//SCHEMA

const UserSchema = new mongoose.Schema({
  email: String, // define email field
});

//MODEL

const User = mongoose.model("User", UserSchema); // create collection

//LOGIN API (AUTHENTICATION)
app.post("/login", async (req, res) => {
  const { email } = req.body; // get email from request

  const user = new User({ email }); // create user object
  await user.save(); // save in DB.

  const token = jwt.sign(
    { email: email }, // payload
    "secretkey", // secret key
    { expiresin: "1h" }
  ); // expiry time

  res.json({ token }); // send token
});

//TOKEN VERIFY MIDDLEWARE

const verifyToken = (req, res, next) => {
  const authHeader = req.headers["authorization"]; // get header

  const token = authHeader && authHeader.split(" ")[1]; // extract token

  if (!token) return res.send("No Token"); // check token

  try {
    const verified = jwt.verify(token, "secretkey"); // verify token
    req.user = verified; // attach user data
    next(); // move to next
  } catch {
    res.send("Invalid Token"); // error
  }
};
// PROTECTED ROUTE (AUTHORIZATION)
app.get("/profile", verifyToken, (req, res) => {
  res.send("Welcome ${req.user.email}"); // send response
});

// START SERVER

app.listen(3000, () => {
  console.log("Server running on port 3000"); // server start
});
