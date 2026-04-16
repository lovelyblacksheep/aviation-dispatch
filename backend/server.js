const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

app.use('/api/trips', require('./routes/trips'));
app.use('/api/aircraft', require('./routes/aircraft'));
app.use('/api/crew', require('./routes/crew'));
app.use('/api/dispatch', require('./routes/dispatch'));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Aivation Dispatch API → http://localhost:${PORT}`);
});
