const socket = require("socket.io");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const { Chat } = require("../models/chat");
const ConnectionRequest = require("../models/connectionRequest");
const User = require("../models/user");

const getSecretRoomId = (userId, targetUserId) => {
  return crypto
    .createHash("sha256")
    .update([userId, targetUserId].sort().join("$"))
    .digest("hex");
};

const getTokenFromCookies = (cookieHeader = "") => {
  const tokenCookie = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith("token="));
  return tokenCookie ? decodeURIComponent(tokenCookie.slice(6)) : null;
};

const areUsersConnected = async (userId, targetUserId) => {
  return ConnectionRequest.findOne({
    status: "accepted",
    $or: [
      { fromUserId: userId, toUserId: targetUserId },
      { fromUserId: targetUserId, toUserId: userId },
    ],
  });
};

const initializeSocket = (server) => {
  const io = socket(server, {
    cors: {
      origin: "http://localhost:5173",
      credentials: true,
    },
  });

  io.use(async (socket, next) => {
    try {
      const token = getTokenFromCookies(socket.handshake.headers.cookie);
      if (!token) {
        return next(new Error("Unauthorized: Please login"));
      }
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded._id).select(
        "firstName lastName"
      );
      if (!user) {
        return next(new Error("Unauthorized: User not found"));
      }
      socket.user = user;
      next();
    } catch (err) {
      next(new Error("Unauthorized: Invalid token"));
    }
  });

  io.on("connection", (socket) => {
    socket.on("joinChat", async ({ targetUserId }) => {
      try {
        const userId = socket.user._id.toString();
        const isConnected = await areUsersConnected(userId, targetUserId);
        if (!isConnected) return;

        const roomId = getSecretRoomId(userId, targetUserId);
        console.log(socket.user.firstName + " joined Room : " + roomId);
        socket.join(roomId);
      } catch (err) {
        console.log(err);
      }
    });

    socket.on("sendMessage", async ({ targetUserId, text }) => {
      // Save messages to the database
      try {
        if (!text || !text.trim()) return;

        const userId = socket.user._id.toString();
        const { firstName, lastName } = socket.user;

        const isConnected = await areUsersConnected(userId, targetUserId);
        if (!isConnected) return;

        const roomId = getSecretRoomId(userId, targetUserId);
        console.log(firstName + " " + text);

        let chat = await Chat.findOne({
          participants: { $all: [userId, targetUserId] },
        });

        if (!chat) {
          chat = new Chat({
            participants: [userId, targetUserId],
            messages: [],
          });
        }

        chat.messages.push({
          senderId: userId,
          text,
        });

        await chat.save();
        io.to(roomId).emit("messageReceived", {
          senderId: userId,
          firstName,
          lastName,
          text,
        });
      } catch (err) {
        console.log(err);
      }
    });

    socket.on("disconnect", () => {});
  });
};

module.exports = initializeSocket;
