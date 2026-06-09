 require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

const app = express();

app.use(cors());
app.use(express.json());

// =====================
// MONGODB
// =====================

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB Connected");
  })
  .catch((err) => {
    console.log(err);
  });

// =====================
// USER MODEL
// =====================

const UserSchema = new mongoose.Schema({

  name: String,

  phone: String,

  pfp: String,

  likes: [String],

  dislikes: [String],

  hobbies: [String]

});

const User = mongoose.model("User", UserSchema);

// =====================
// ROUTES
// =====================

// Home

app.get("/", (req, res) => {

  res.send("YR9 Backend Running");

});

// Save User

app.post("/api/users", async (req, res) => {

  try {

    const user = new User(req.body);

    await user.save();

    res.json({
      success: true
    });

  } catch (err) {

    res.status(500).json({
      success: false
    });

  }

});

// Get Users

app.get("/api/users", async (req, res) => {

  const users = await User.find().sort({

    _id: -1

  });

  res.json(users);

});

// =====================
// SOCKET.IO
// =====================

const server = http.createServer(app);

const io = new Server(server, {

  cors: {

    origin: "*",

    methods: ["GET", "POST"]

  }

});

io.on("connection", (socket) => {

  console.log("🟢 User Connected");

  socket.on("send_message", (data) => {

    io.emit("receive_message", data);

  });

  socket.on("disconnect", () => {

    console.log("🔴 User Disconnected");

  });

});

// =====================
// START SERVER
// =====================

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {

  console.log("🚀 Server running on port " + PORT);

});
