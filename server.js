const express = require("express");
const cors = require("cors");
const app = express();
app.use(cors());
app.use(express.json());

const messages = [];
const onlineUsers = new Map(); // userId -> lastSeen timestamp
let nextId = 1;

// Clean up users who haven't pinged in 30 seconds
setInterval(() => {
    const now = Date.now();
    for (const [userId, lastSeen] of onlineUsers.entries()) {
        if (now - lastSeen > 30000) onlineUsers.delete(userId);
    }
}, 10000);

app.post("/send", (req, res) => {
    const msg = req.body;
    if (!msg || !msg.userId) return res.json({ ok: false });
    
    // Track online users (skip ping-only packets)
    onlineUsers.set(String(msg.userId), Date.now());
    
    // Don't store ping packets as messages
    if (msg.type === "ping" || !msg.message || msg.message === "") {
        return res.json({ ok: true, onlineCount: onlineUsers.size });
    }

    msg.serverId = nextId++;
    messages.push(msg);
    if (messages.length > 200) messages.shift();

    res.json({ ok: true, onlineCount: onlineUsers.size });
});

app.get("/poll", (req, res) => {
    const after = parseInt(req.query.after) || 0;
    const newMsgs = messages.filter(m => m.serverId > after);
    res.json({
        messages: newMsgs,
        onlineCount: onlineUsers.size,
        latestId: nextId - 1
    });
});

app.get("/", (req, res) => res.send("Bradar Chat Online"));

app.listen(process.env.PORT || 3000);
