const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const morgan = require('morgan');


app.use(morgan('dev'));

// Cabeceras críticas para Godot 4 (SharedArrayBuffer)
app.use((req, res, next) => {
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
  next();
});

app.use(cors());
app.use(express.json());

// Servir el juego exportado
app.use(express.static(path.join(__dirname, '..', '..', 'frontend')));

// Rutas API (las iremos añadiendo)
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/player', require('./routes/playerRoutes'));

module.exports = app;