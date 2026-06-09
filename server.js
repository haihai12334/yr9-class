const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

const app = express();

app.use(cors());
app.use(express.json());

// -------------------- MONGODB --------------------
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

// -------------------- USER MODEL --------------------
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
      time: { type: Date, default: Date.now }
    }
  ]
});

const User = mongoose.model("User", UserSchema);

// -------------------- MESSAGE MODEL --------------------
const MessageSchema = new mongoose.Schema({
  username: String,
  message: String,
  time: { type: Date, default: Date.now }
});

const Message = mongoose.model("Message", MessageSchema);

// -------------------- API ROUTES --------------------

// GET USERS
app.get("/api/users", async (req, res) => {
  const users = await User.find();
  res.json(users);
});

// CREATE USER
app.post("/api/users", async (req, res) => {
  const user = new User(req.body);
  await user.save();
  res.json(user);
});

// ADD COMMENT (MATCH FRONTEND)
app.post("/api/users/:id/comment", async (req, res) => {
  const user = await User.findById(req.params.id);

  user.comments.push(req.body);

  await user.save();

  res.json(user);
});

// GET MESSAGES (for reload persistence if needed later)
app.get("/api/messages", async (req, res) => {
  const messages = await Message.find().sort({ time: 1 });
  res.json(messages);
});

// -------------------- SERVER + SOCKET --------------------
server.listen(PORT, () => {
  console.log("Server running on port " + PORT);
});const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});
// online users
let onlineUsers = {};

io.on("connection", (socket) => {

  console.log("User connected");

  // ONLINE USERS
  socket.on("user_online", (username) => {
    onlineUsers[socket.id] = username;
    io.emit("online_users", Object.values(onlineUsers));
  });

  socket.on("disconnect", () => {
    delete onlineUsers[socket.id];
    io.emit("online_users", Object.values(onlineUsers));
  });

  // CHAT
  socket.on("send_message", async (data) => {

    const msg = new Message(data);
    await msg.save();

    io.emit("receive_message", data);
  });

});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log("Server running on port " + PORT);
});const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

