require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname)));

const dataFile = path.join(__dirname, 'data.json');

const defaultData = {
    coins: 120,
    themes: ['theme-default'],
    activeTheme: 'theme-default',
    tasks: [
        {
            id: 1,
            text: 'Review Web Design Trends',
            priority: 'medium',
            time: '10:00',
            completed: true,
            locked: false,
        },
        {
            id: 2,
            text: 'Build HTML structure',
            priority: 'high',
            time: '11:30',
            completed: true,
            locked: false,
        },
        {
            id: 3,
            text: 'Implement JavaScript Logic',
            priority: 'high',
            time: '14:00',
            completed: false,
            locked: true,
        },
        {
            id: 4,
            text: 'Prepare presentation',
            priority: 'low',
            time: '17:00',
            completed: false,
            locked: false,
        },
    ],
    focus_hours: 12.5,
    habits: [
        {
            id: 1,
            name: 'Drink 3L Water',
            category: 'health',
            target: 7,
            history: [true, true, false, true, false, false, false],
        },
        {
            id: 2,
            name: 'Daily Meditation',
            category: 'mind',
            target: 5,
            history: [true, true, true, true, true, false, false],
        },
        {
            id: 3,
            name: 'Study Coding',
            category: 'work',
            target: 5,
            history: [false, true, true, false, true, true, false],
        },
    ],
    notes: [
        {
            id: 1,
            title: 'Project Research Notes',
            body: 'Researching visual elements for FocusRoom dashboard. The dashboard will feature custom glassmorphic styling, responsive side nav drawer, and full front-end SPA logic.',
            category: 'work',
            date: '2026-05-18',
        },
        {
            id: 2,
            title: 'Weekly Goals',
            body: '1. Meditate 15m daily\n2. Complete JavaScript capstone project\n3. Walk 10k steps every evening',
            category: 'personal',
            date: '2026-05-17',
        },
        {
            id: 3,
            title: 'App Expansion Ideas',
            body: 'Idea 1: Habit consistency widgets.\nIdea 2: Integrations for Spotify playlists.\nIdea 3: Full background sound generator.',
            category: 'ideas',
            date: '2026-05-15',
        },
    ],
};

if (!fs.existsSync(dataFile)) {
    fs.writeFileSync(dataFile, JSON.stringify(defaultData, null, 2));
}

function readData() {
    try {
        const raw = fs.readFileSync(dataFile);
        return JSON.parse(raw);
    } catch (err) {
        return { ...defaultData };
    }
}

function writeData(data) {
    fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
}

app.get('/api/data', (req, res) => {
    res.json(readData());
});

app.post('/api/coins', (req, res) => {
    const { coins } = req.body;
    const data = readData();
    data.coins = coins;
    writeData(data);
    res.json({ success: true, coins: data.coins });
});

app.post('/api/themes', (req, res) => {
    const { themes, activeTheme } = req.body;
    const data = readData();
    if (themes) data.themes = themes;
    if (activeTheme) data.activeTheme = activeTheme;
    writeData(data);
    res.json({ success: true, themes: data.themes, activeTheme: data.activeTheme });
});

app.post('/api/tasks', (req, res) => {
    const { tasks } = req.body;
    const data = readData();
    data.tasks = tasks;
    writeData(data);
    res.json({ success: true, tasks: data.tasks });
});

app.post('/api/focus-hours', (req, res) => {
    const { focus_hours } = req.body;
    const data = readData();
    data.focus_hours = focus_hours;
    writeData(data);
    res.json({ success: true, focus_hours: data.focus_hours });
});

app.post('/api/habits', (req, res) => {
    const { habits } = req.body;
    const data = readData();
    data.habits = habits;
    writeData(data);
    res.json({ success: true, habits: data.habits });
});

app.post('/api/notes', (req, res) => {
    const { notes } = req.body;
    const data = readData();
    data.notes = notes;
    writeData(data);
    res.json({ success: true, notes: data.notes });
});

const multer = require('multer');
const pdfParse = require('pdf-parse');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const upload = multer({ storage: multer.memoryStorage() });

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'MOCK_KEY');

async function generateAIResponse(prompt) {
    if (!process.env.GEMINI_API_KEY) {
        return `(Mock AI Response) I received your request: "${prompt}". To get real AI answers, please set your GEMINI_API_KEY environment variable.`;
    }

    // Try multiple models in case some are deprecated or unavailable for this API key
    const modelsToTry = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash', 'gemini-pro'];
    let lastError = null;

    for (const modelName of modelsToTry) {
        try {
            const model = genAI.getGenerativeModel({ model: modelName });
            const result = await model.generateContent(prompt);
            return result.response.text();
        } catch (error) {
            console.warn(`[Fallback] Model ${modelName} failed:`, error.message);
            lastError = error;
        }
    }

    console.error('All AI models failed:', lastError);
    return `Sorry, I encountered an error while processing your request. Details: ${lastError?.message || 'Unknown error'}`;
}

app.post('/api/ai/chat', async (req, res) => {
    const { message, context } = req.body;
    const prompt = `You are an AI study assistant for the FocusRoom app. Your job is to help students solve questions, summarize notes, and assist with their studies. \n\nStudent says: ${message}\nContext: ${context || 'None'}`;

    const reply = await generateAIResponse(prompt);
    res.json({ success: true, reply });
});

app.post('/api/ai/upload', upload.single('document'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, error: 'No file uploaded.' });
        }

        let fileText = '';
        if (req.file.mimetype === 'application/pdf') {
            const pdfData = await pdfParse(req.file.buffer);
            fileText = pdfData.text;
        } else {
            fileText = req.file.buffer.toString('utf-8');
        }

        const taskType = req.body.taskType || 'summarize';
        let instructions = 'Summarize the following document.';
        if (taskType === 'slide_deck')
            instructions = 'Create an outline for a slide deck based on this document.';
        if (taskType === 'hand_notes')
            instructions =
                'Convert the core concepts of this document into concise hand-written style bullet points.';

        const prompt = `You are an AI study assistant. ${instructions}\n\nDocument Content (first 5000 chars):\n${fileText.substring(0, 5000)}`;

        const reply = await generateAIResponse(prompt);
        res.json({ success: true, reply });
    } catch (error) {
        console.error('Upload Error:', error);
        res.status(500).json({ success: false, error: 'Failed to process file.' });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
