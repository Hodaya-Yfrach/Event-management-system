import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import { Agent, setGlobalDispatcher, fetch } from 'undici';
import 'dotenv/config';
// --- הגדרות תשתית (נטפרי ו-SSL) ---
const dispatcher = new Agent({
    connect: { rejectUnauthorized: false },
    allowH2: false 
});
setGlobalDispatcher(dispatcher);
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

const app = express();
app.use(cors());
app.use(express.json());

// --- הגדרות מפתח AI (Hugging Face) ---
const HF_API_KEY = process.env.HF_API_KEY;
const HF_URL = "https://api-inference.huggingface.co/models/HuggingFaceH4/zephyr-7b-beta";

// --- חיבור למסד הנתונים MongoDB ---
mongoose.connect('mongodb://127.0.0.1:27017/eventsDB')
    .then(() => console.log('✅ MongoDB Connected'))
    .catch(err => console.error('❌ MongoDB Connection Error:', err));

// --- הגדרת סכימת האירוע (הסכימה המקורית והמלאה) ---
const eventSchema = new mongoose.Schema({
    title: { type: String, required: true },
    totalBudget: { type: Number, required: true },
    remainingBudget: { type: Number, required: true },
    date: { type: String, required: true },
    categoryBudgets: { type: Map, of: Number, default: {} },
    purchases: [{
        amount: Number,
        category: String,
        description: String,
        date: { type: Date, default: Date.now }
    }]
});
const Event = mongoose.model('Event', eventSchema);

// --- פונקציות ניהול אירועים (משוחזרות לגרסה המלאה שעבדה לך) ---

// 1. שליפת כל האירועים
app.get('/api/events', async (req, res) => {
    try {
        const events = await Event.find();
        res.json(events);
    } catch (err) {
        res.status(500).json({ error: 'שגיאה בשליפת אירועים' });
    }
});

// 2. יצירת אירוע חדש
app.post('/api/events', async (req, res) => {
    try {
        const newEvent = new Event(req.body);
        await newEvent.save();
        res.json(newEvent);
    } catch (err) {
        res.status(400).json({ error: 'שגיאה ביצירת אירוע' });
    }
});

// 3. עדכון אירוע (הפונקציה שביקשת להחזיר - כולל חישוב תקציב מחדש)
app.put('/api/events/:id', async (req, res) => {
    try {
        const eventData = req.body;
        // חישוב מחדש של התקציב הנותר במידה והתקציב הכולל השתנה
        const event = await Event.findById(req.params.id);
        if (event) {
            const totalSpent = event.purchases.reduce((sum, p) => sum + (p.amount || 0), 0);
            eventData.remainingBudget = eventData.totalBudget - totalSpent;
        }
        
        const updatedEvent = await Event.findByIdAndUpdate(
            req.params.id, 
            { $set: eventData }, 
            { new: true }
        );
        res.json(updatedEvent);
    } catch (err) {
        res.status(400).json({ error: 'שגיאה בעדכון הנתונים' });
    }
});

// 4. הוספת רכישה לאירוע ועדכון תקציב
app.post('/api/events/:id/purchase', async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);
        if (!event) return res.status(404).json({ error: 'אירוע לא נמצא' });

        event.purchases.push(req.body);
        const totalSpent = event.purchases.reduce((sum, p) => sum + (p.amount || 0), 0);
        event.remainingBudget = event.totalBudget - totalSpent;
        
        await event.save();
        res.json(event);
    } catch (err) {
        res.status(500).json({ error: 'שגיאה ברישום הרכישה' });
    }
});

// 5. מחיקת אירוע
app.delete('/api/events/:id', async (req, res) => {
    try {
        await Event.findByIdAndDelete(req.params.id);
        res.json({ message: 'האירוע נמחק בהצלחה' });
    } catch (err) {
        res.status(500).json({ error: 'שגיאה במחיקה' });
    }
});

// --- פונקציית ה-AI (נפרדת לחלוטין) ---
app.post('/api/chat', async (req, res) => {
    try {
        const { message } = req.body;
        const response = await fetch(HF_URL, {
            method: "POST",
            headers: { 
                "Authorization": `Bearer ${HF_API_KEY}`,
                "Content-Type": "application/json" 
            },
            body: JSON.stringify({ 
                inputs: `<|system|>\nAnswer in Hebrew kindly.</s>\n<|user|>\n${message}</s>\n<|assistant|>\n`,
                parameters: { max_new_tokens: 500, return_full_text: false }
            }),
        });

        const data = await response.json();
        
        if (data.error && data.error.includes("loading")) {
            return res.json({ reply: "המודל בטעינה... נסי שוב בעוד 10 שניות." });
        }

        let reply = "";
        if (Array.isArray(data) && data[0]) {
            reply = data[0].generated_text || data[0].text || "";
        } else if (data.generated_text) {
            reply = data.generated_text;
        }

        res.json({ reply: reply.trim() || "לא התקבלה תשובה, נסי שוב." });
    } catch (error) {
        res.status(500).json({ error: 'שגיאת AI' });
    }
});

app.listen(3000, () => console.log('🚀 Server is UP on http://localhost:3000'));