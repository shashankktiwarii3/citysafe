import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import { GoogleGenerativeAI } from '@google/generative-ai';

const app = express();
const port = 3001; // We'll run the backend on a different port

app.use(cors());
app.use(express.json());

// Initialize Gemini
if (!process.env.GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY is not defined in the .env file");
}
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ 
  model: "gemini-pro",
  generationConfig: {
    response_mime_type: "application/json",
  }
});

/**
 * Endpoint to analyze an area based on coordinates.
 */
app.post('/api/analyze-area', async (req, res) => {
  const { lat, lng } = req.body;

  if (!lat || !lng) {
    return res.status(400).json({ error: 'Latitude and longitude are required.' });
  }

  // In a real application, you would fetch nearby events from your database here.
  // For this demo, we'll use a hardcoded context.
  const areaContext = `
    Area Coordinates: Latitude ${lat.toFixed(4)}, Longitude ${lng.toFixed(4)}.
    Recent events in this area include reports of 'petty theft', 'active community watch', and 'low traffic incidents'.
  `;

  const prompt = `
    Analyze the provided area context.
    The summary should be a concise, one-sentence analysis of the area's general state.
    The positives and negatives should be short, bullet-point-style phrases.
    
    Context:
    ${areaContext}

    Generate a JSON object with three keys: "positives" (an array of strings), "negatives" (an array of strings), and "summary" (a string).
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    const parsedResponse = JSON.parse(text);
    res.json({ ...parsedResponse, location: { lat, lng } });

  } catch (error) {
    console.error('Error calling Gemini API:', error);
    res.status(500).json({ error: 'Failed to get analysis from AI model.' });
  }
});

app.listen(port, () => {
  console.log(`City Pulse backend server listening on http://localhost:${port}`);
});