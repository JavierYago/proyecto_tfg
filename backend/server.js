require('dotenv').config();
const http = require('http');
const app = require('./src/app');
const connectDB = require('./src/config/db');
const { initWebSocket } = require('./src/socket/wsServer');

const PORT = process.env.PORT || 3000;

connectDB().then(() => {
  // Creamos el servidor HTTP a partir de Express
  const server = http.createServer(app);

  // Iniciamos WebSocket sobre el mismo servidor
  initWebSocket(server);

  server.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
  });
});