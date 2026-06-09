require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

const app = express();

app.use(cors());
app.use(express.json());

// ===========================
// MONGODB
// ===========================

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.log(err));

// ===========================
// USER MODEL
// ===========================

const UserSchema = new mongoose.Schema({
  name: String,
  phone: String,
  pfp: String,
  likes: [String],
  dislikes: [String],
  hobbies: [String],
  comments: [
    {
      username: String,
      text: String,
      createdAt: {
        type: Date,
        default: Date.now
      }
    }
  ]
});

const User = mongoose.model("User", UserSchema);

// ===========================
// MESSAGE MODEL
// ===========================

const MessageSchema = new mongoose.Schema({
  username: String,
  message: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Message = mongoose.model("Message", MessageSchema);

// ===========================
// API ROUTES
// ===========================

// Home

app.get("/", (req, res) => {
  res.send("YR9 Backend Running");
});

// Get Users

app.get("/api/users", async (req, res) => {
  const users = await User.find().sort({ _id: -1 });
  res.json(users);
});

// Create User

app.post("/api/users", async (req, res) => {
  const user = new User(req.body);

  await user.save();

  res.json(user);
});

// Add Comment

app.post("/api/users/:id/comment", async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return res.status(404).json({
      message: "User not found"
    });
  }

  user.comments.push(req.body);

  await user.save();

  res.json(user);
});

// Get Chat History

app.get("/api/messages", async (req, res) => {
  const messages = await Message.find().sort({
    createdAt: 1
  });

  res.json(messages);
});

// ===========================
// HTTP SERVER
// ===========================

const server = http.createServer(app);

// ===========================
// SOCKET.IO
// ===========================

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const onlineUsers = {};

// Connection

io.on("connection", (socket) => {
  console.log("🟢 User Connected");

// Online users

  socket.on("user_online", (username) => {
    onlineUsers[socket.id] = username;

    io.emit(
      "online_users",
      Object.values(onlineUsers)
    );
  });

// Chat

  socket.on("send_message", async (data) => {

    const message = new Message({
      username: data.username,
      message: data.message
    });

    await message.save();

    io.emit("receive_message", data);

  });

// Disconnect

  socket.on("disconnect", () => {

    delete onlineUsers[socket.id];

    io.emit(
      "online_users",
      Object.values(onlineUsers)
    );

    console.log("🔴 User Disconnected");

  });

});

// ===========================
// START SERVER
// ===========================

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
