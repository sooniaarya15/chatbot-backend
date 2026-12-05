require('dotenv').config();
const http = require('http');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const connectDB = require('./config/db');
const initSocket = require('./socket');
const { corsOptions } = require('./config/cors');
const { apiLimiter, authLimiter, chatLimiter } = require('./middleware/rateLimiter');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const compression = require('compression');

const app = express();
app.set('trust proxy', 1); // needed behind Render/Railway proxies for correct rate limiting
app.use(helmet());
app.use(compression());
app.use(cors(corsOptions));
app.use(express.json({ limit: '10kb' }));

app.get('/api/health', (req, res) =>
  res.json({
    status: 'ok',
    aiConfigured: !!process.env.OPENAI_API_KEY,
    aiBaseUrl: process.env.AI_BASE_URL || 'default (OpenAI)',
    model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
  })
);

app.use('/api', apiLimiter);
app.use('/api/auth', authLimiter, require('./routes/auth'));
app.use('/api/chat', chatLimiter, require('./routes/chat'));
app.use('/api/user', require('./routes/user'));
app.use('/api/admin', require('./routes/admin'));

app.use(notFound);
app.use(errorHandler);

const server = http.createServer(app);
initSocket(server);

const PORT = process.env.PORT || 5000;
connectDB().then(() => server.listen(PORT, () => console.log(`Server running on port ${PORT}`)));