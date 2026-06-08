require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const path = require('path');
const { logger } = require('./config/logger');
const db = require('./config/db');
const app = express();
app.set('trust proxy', 1);
app.use(cors());
const generalLimiter = rateLimit({ windowMs: 15*60*1000, max: 100 });
const authLimiter = rateLimit({ windowMs: 15*60*1000, max: 5 });
app.use('/api/', generalLimiter);
app.use('/api/auth/login', authLimiter);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('combined', { stream: { write: msg => logger.info(msg.trim()) } }));
app.use(express.static(path.join(__dirname, '../public')));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/admin', require('./routes/admin'));
app.get('/health', async (req, res) => {
  try { await db.query('SELECT 1'); res.json({ status: 'healthy', database: 'connected', uptime: process.uptime().toFixed(1) }); }
  catch (err) { res.status(503).json({ status: 'unhealthy', database: 'disconnected' }); }
});
app.get('*', (req, res) => { res.sendFile(path.join(__dirname, '../public/index.html')); });
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => { console.log('GovindTech running at http://localhost:' + PORT); });
module.exports = app;
