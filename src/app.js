import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import humanizeRoutes from './routes/humanizeRoutes.js';

// Load environment variables from your .env file
dotenv.config();

const app = express();
app.use(cors());
const PORT = process.env.PORT || 3000;

// Middleware to parse incoming JSON payloads (for raw text submissions)
app.use(express.json());

// Middleware to parse URL-encoded data
app.use(express.urlencoded({ extended: true }));

// Link our humanizer routes to the API path
// Your Flutter app will make requests to: http://<your-server-ip>:3000/api/humanize
app.use('/api', humanizeRoutes);

// Simple health-check route to verify the server is running
app.get('/health', (req, res) => {
    res.json({ status: 'healthy', message: 'AI Humanizer Backend is running perfectly!' });
});

// Start the server
app.listen(PORT, () => {
    console.log(`🚀 Server is flying high on http://localhost:${PORT}`);
});