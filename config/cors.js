const origins = (process.env.CLIENT_URL || 'http://localhost:3000').split(',').map((s) => s.trim());

const corsOptions = {
  origin: (origin, cb) => (!origin || origins.includes(origin) ? cb(null, true) : cb(new Error('Not allowed by CORS'))),
};

module.exports = { origins, corsOptions };