const { WebSocketServer } = require('ws');
const jwt = require('jsonwebtoken');

const players = {};

function initWebSocket(server) {
  const wss = new WebSocketServer({ server });

  wss.on('connection', (ws, req) => {
    const url = new URL(req.url, 'http://localhost:3000');
    const token = url.searchParams.get('token');

    let userData;
    try {
      userData = jwt.verify(token, process.env.JWT_SECRET);
    } catch (e) {
      ws.close(1008, 'Token inválido');
      return;
    }

    const username = userData.username;
    ws.username = username;
    console.log(`[WS] Conectado: ${username}`);

    // Guardamos datos del jugador incluyendo avatar
    players[username] = { ws, x: 0, y: 0, equipped: [], genero: 'hombre', role: userData.role };

    ws.send(JSON.stringify({ type: 'connected', yourId: username }));
    ws.send(JSON.stringify({ type: 'players', players: getPlayersState() }));
    broadcast({ type: 'players', players: getPlayersState() }, ws);

    ws.on('message', (data) => {
      let msg;
      try { msg = JSON.parse(data); } catch { return; }

      switch (msg.type) {
        case 'init':
          // El cliente nos manda su avatar al conectarse
          players[username].equipped = msg.equipped || [];
          players[username].genero = msg.genero || 'hombre';
          // Avisamos a todos del avatar actualizado
          broadcast({ type: 'players', players: getPlayersState() });
          break;

        case 'move':
          players[username].x = msg.x;
          players[username].y = msg.y;
          players[username].direccion = msg.direccion || 'idle';
          broadcast({
            type: 'move',
            username,
            x: msg.x,
            y: msg.y,
            direccion: msg.direccion || 'idle'
          }, ws);
          break;
        case 'new_activity':
          console.log(`[WS] ${username} creó actividad. Jugadores conectados: ${Object.keys(players).join(', ')}`);
          // Retransmitimos la nueva actividad a TODOS los jugadores (incluyendo al profesor)
          broadcast({
            type: 'new_activity',
            actividad: msg.actividad   // { pregunta, respuesta, pos_x, pos_y, ... }
          }, ws);
          break;

        case 'delete_activity':
          broadcast({ type: 'delete_activity', pos_x: msg.pos_x, pos_y: msg.pos_y }, ws);
          break;

        case 'chat':
          broadcast({ type: 'chat', username, text: msg.text }, ws);
          break;
      }
    });

    ws.on('close', () => {
      console.log(`[WS] Desconectado: ${username}`);
      delete players[username];
      broadcast({ type: 'players', players: getPlayersState() });
    });
  });

  console.log('[WS] Servidor WebSocket iniciado');
}

function getPlayersState() {
  const state = {};
  for (const [name, data] of Object.entries(players)) {
    state[name] = {
      x: data.x,
      y: data.y,
      equipped: data.equipped,
      genero: data.genero,
      role: data.role
    };
  }
  return state;
}

function broadcast(message, exclude = null) {
  const text = JSON.stringify(message);
  for (const data of Object.values(players)) {
    if (data.ws !== exclude && data.ws.readyState === 1) {
      data.ws.send(text);
    }
  }
}

module.exports = { initWebSocket };