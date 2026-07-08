const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Route de test
app.get('/', (req, res) => {
  res.send('API Smart Contract SaaS - Backend OK');
});

// Route pour créer un contrat (première version)
app.post('/contracts', (req, res) => {
  const contractData = req.body;
  res.json({
    message: 'Contrat recu',
    data: contractData
  });
});

// Ajout de la route pour tester la connexion à la base de données
const db = require('./db');

app.get('/test-db', (req, res) => {
  db.query('SELECT 1 + 1 AS solution', (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ solution: results[0].solution });
  });
});

app.listen(PORT, () => {
  console.log(`Serveur tourne sur le port ${PORT}`);
});
