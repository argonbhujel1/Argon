// ================= IMPORTS =================
const express = require("express");
const http = require("http");
const socketIo = require("socket.io");
const nodemailer = require("nodemailer");
const axios = require("axios");
require("dotenv").config();

// ================= APP INIT =================
const app = express();
const server = http.createServer(app);
const io = socketIo(server);

app.use(express.json());
app.use(express.static("public"));

// ================= MEMORY STORAGE =================
let messages = [];

// ================= TELEGRAM =================
function sendTelegram(text) {
  // FIX: correct env variable names
  if (!process.env.BOT_TOKEN || !process.env.CHAT_ID) {
    console.log("Telegram ENV missing");
    return;
  }

  axios.post(
    `https://api.telegram.org/bot${process.env.BOT_TOKEN}/sendMessage`,
    {
      chat_id: process.env.CHAT_ID,
      text: text
    }
  ).catch(err => console.log("Telegram error:", err.message));
}

// ================= EMAIL =================
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_PASS
  },
  tls: {
    rejectUnauthorized: false
  }
});

// ================= CONTACT API =================
app.post("/api/messages", async (req, res) => {
  const { name, email, message, subject, priority, whatsapp, address } = req.body;

  const msg = {
    id: Date.now(),
    name,
    email,
    message,
    subject,
    priority,
    whatsapp,
    address,
    reply: ""
  };

  messages.push(msg);

  // ================= EMAIL =================
  try {
    await transporter.sendMail({
      from: process.env.GMAIL_USER,
      to: process.env.GMAIL_USER,
      subject: `New Message: ${subject || "No Subject"}`,
      text: `
Name: ${name}
Email: ${email}
WhatsApp: ${whatsapp}
Subject: ${subject}
Priority: ${priority}
Address: ${address}

Message:
${message}
      `
    });
  } catch (e) {
    console.log("Email error:", e.message);
  }

  // ================= TELEGRAM ALERT =================
  try {
    sendTelegram(
      `📩 New Contact Message\n\nName: ${name}\nEmail: ${email}\nWhatsApp: ${whatsapp}\nSubject: ${subject}\nPriority: ${priority}\n\nMessage:\n${message}`
    );
  } catch (err) {
    console.log("Telegram send failed:", err.message);
  }

  res.json({ success: true });
});

// ================= GET MESSAGES =================
app.get("/api/messages", (req, res) => {
  res.json(messages);
});

// ================= AI (GROQ FREE) =================
app.post("/api/ai", async (req, res) => {
  const { message } = req.body;

  try {
    const response = await axios.post(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        model: "llama-3.1-8b-instant",
        messages: [
          {
            role: "system",
            content: `
You are Argon AI Assistant for Argon Bhujel portfolio website.

You help visitors with:
- Website pricing
- Services
- Contact information
- ISP systems
- Web development
- Networking
- Automation tools

Pricing:
Basic Website = NPR 5,000+
Business Website = NPR 15,000+
Advanced System = NPR 50,000+

Contact:
Phone: +9779712031505
Email: argonbhujel1@gmail.com

Always reply professionally and short.
`
          },
          {
            role: "user",
            content: message
          }
        ]
      },
      {
        headers: {
          "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
          "Content-Type": "application/json"
        }
      }
    );

    const reply = response.data.choices[0].message.content;
    res.json({ reply });

  } catch (err) {
    console.log("AI ERROR:", err.response?.data || err.message);

    res.json({
      reply: "🤖 AI is temporarily unavailable."
    });
  }
});

// ================= SOCKET.IO CHAT =================
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.emit("chat-history", messages);

  socket.on("send-message", (data) => {
    messages.push(data);
    io.emit("new-message", data);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected");
  });
});

// ================= ROUTES =================
app.get("/", (req, res) => {
  res.send("SERVER RUNNING SUCCESSFULLY 🚀");
});

app.get("/admin", (req, res) => {
  res.sendFile(__dirname + "/public/admin.html");
});

// ================= START SERVER =================
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log("=================================");
  console.log("SERVER RUNNING SUCCESSFULLY");
  console.log(`http://localhost:${PORT}`);
  console.log(`http://localhost:${PORT}/admin`);
  console.log("=================================");
});
