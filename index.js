// import library
import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { GoogleGenAI } from '@google/genai'
import path from 'path'
import { fileURLToPath } from 'url'


// import style
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// define express variable
const app = express()

//get gemini access with API KEY
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
const GEMINI_MODEL = 'models/gemini-2.5-flash'

// CORS library for API access
app.use(cors())
app.use(express.json())

// middleware
app.use(express.static(path.join(__dirname, 'public')))

//define port 
const PORT = 3000
app.listen(PORT, () => console.log(`Server running on port ${PORT}`))

function extractText(resp) {
    try {
        const text =
            resp?.response?.candidates?.[0]?.content?.parts?.[0]?.text ??
            resp?.candidates?.[0]?.content?.parts?.[0]?.text ??
            resp?.response?.candidates?.[0]?.content?.text;

        return text ?? JSON.stringify(resp, null, 2);
    } catch (err) {
        console.error("Error extracting text:", err);
        return JSON.stringify(resp, null, 2);
    }
}


// API CHAT
app.post('/api/chat', async (req, res) => {
    try {
      const { messages } = req.body;
      if (!Array.isArray(messages)) throw new Error("messages must be an array");
  
      const contents = messages.map(msg => ({
        role: msg.role,
        parts: [{ text: msg.content }]
      }));
  
      const resp = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents
      });
  
      res.json({ result: extractText(resp) });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });
