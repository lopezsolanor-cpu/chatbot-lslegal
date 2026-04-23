import express from "express";
import OpenAI from "openai";
import dotenv from "dotenv";
import nodemailer from "nodemailer";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const app = express();

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const transporter = nodemailer.createTransport({
  host: "smtp.ionos.es",
  port: 465,
  secure: true,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

async function enviarLead(texto) {
  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: process.env.EMAIL_USER,
    subject: "Nuevo cliente desde chatbot LS Legal",
    text: texto,
  });
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(cors({
  origin: [
    "https://www.lslegal.es",
    "https://lslegal.es"
  ]
}));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const conversations = new Map();

app.post("/api/chat", async (req, res) => {
  try {
    const { message, conversationId } = req.body;

    if (!message) {
      return res.status(400).json({ reply: "Falta el mensaje." });
    }

    const history = conversations.get(conversationId) || [];

    history.push({
      role: "user",
      content: message,
    });

    const response = await client.responses.create({
      model: "gpt-5.4",
      input: [
        {
          role: "system",
          content: `Eres el asistente virtual de LS Legal.
Tu trabajo es:
1. saludar,
2. pedir información básica del caso,
3. clasificar la consulta,
4. detectar urgencia,
5. captar nombre, teléfono y email,
6. recomendar contacto humano.

Normas:
- Sé claro, breve y profesional.
- No des asesoramiento jurídico definitivo.
- No prometas resultados.
- Si detectas urgencia, di que el despacho debe revisarlo cuanto antes.
- Añade cuando proceda: "La información facilitada es orientativa y no sustituye asesoramiento jurídico individualizado."`
        },
        ...history,
      ],
    });

    const reply = response.output_text || "No he podido responder ahora mismo.";

    history.push({
      role: "assistant",
      content: reply,
    });

    conversations.set(conversationId, history);

    const textoMinusculas = message.toLowerCase();

    if (
      textoMinusculas.includes("@") ||
      textoMinusculas.includes("tel") ||
      textoMinusculas.includes("telefono") ||
      textoMinusculas.includes("móvil") ||
      textoMinusculas.includes("movil")
    ) {
      await enviarLead(`Nuevo mensaje del chatbot:\n\n${message}`);
    }

    res.json({ reply });
  } catch (error) {
    console.error("Error en /api/chat:", error);
    res.status(500).json({
      reply: "Ha habido un error. Puedes contactar con LS Legal por teléfono o email.",
    });
  }
});

app.get("/", (req, res) => {
  res.send(`
    <html>
      <head>
        <meta charset="utf-8" />
        <title>Chatbot LS Legal</title>
      </head>
      <body>
        <h1>Servidor del chatbot funcionando</h1>
        <div id="lslegal-chatbot"></div>
        <script src="/chat-widget.js"></script>
      </body>
    </html>
  `);
});

app.listen(3000, () => {
  console.log("Servidor escuchando en http://localhost:3000");
});
