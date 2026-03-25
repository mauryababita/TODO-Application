// backend/src/server.js
const express    = require('express');
const mongoose   = require('mongoose');
const cors       = require('cors');
const morgan     = require('morgan');
const dotenv     = require('dotenv');
const taskRoutes = require('./routes/taskRoutes');

dotenv.config();
const app  = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: '*' }));
app.use(express.json());
app.use(morgan('dev'));

app.use('/api/tasks', taskRoutes);
app.get('/api/health', (req, res) => res.json({ success: true, message: 'taskOS Pro API running ✅' }));
app.get('/', (req, res) => res.send(`
  <body style="font-family:sans-serif; text-align:center; padding:50px; background:#f8f5ff;">
    <h1>🚀 Maurya Babita TaskOS Pro</h1>
    <p>The backend is running, but you requested a <b>frontend-only (no database)</b> version!</p>
    <p>All 90 tasks are integrated into <b>frontend/index.html</b>.</p>
    <h2 style="color:#6366f1;">TO START:</h2>
    <p>Go to your file explorer and open: <b>frontend/index.html</b> in your browser.</p>
    <p><i>Everything is ready for you!</i></p>
  </body>
`));

app.use((req, res) => res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` }));
app.use((err, req, res, next) => res.status(500).json({ success: false, message: err.message }));

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected');
    app.listen(PORT, () => console.log(`🚀 Server → http://localhost:${PORT}`));
  })
  .catch(err => { console.error('❌ MongoDB failed:', err.message); process.exit(1); });
