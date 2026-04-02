const express = require("express");
const cors = require("cors");
const app = express();
app.use(cors());
app.use(express.json());

const messages = [];
const onlineUsers = new Set();

app.post("/send", (req, res) => {
  const msg = req.body;
  msg.timestamp = Math.floor(Date.now() / 1000);
  messages.push(msg);
  if (messages.length > 100) messages.shift();
  if (msg.userId) onlineUsers.add(msg.userId);
  res.json({ ok: true });
});

app.get("/poll", (req, res) => {
  const since = parseInt(req.query.since) || 0;
  const newMsgs = messages.filter(m => m.timestamp > since);
  if (newMsgs.length > 0) {
    newMsgs[newMsgs.length - 1].onlineCount = onlineUsers.size;
  }
  res.json(newMsgs);
});

app.get("/", (req, res) => res.send("Bradar Chat Online"));

app.listen(process.env.PORT || 3000);
