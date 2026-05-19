const { WebSocketServer } = require('ws');
const jwt = require('jsonwebtoken');
const Activity = require('../models/Activity');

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

    // Comprobamos si el usuario ya está conectado
    if (players[username]) {
      console.log(`[WS] Intento de clon bloqueado para: ${username}`);
      
      ws.send(JSON.stringify({
          type: 'session_error',
          message: 'Tu cuenta ya está activa en otro dispositivo.'
      }));
      
      // TRUCO MAGISTRAL: No cerramos el socket aquí. 
      // Dejamos que Godot lea el JSON con calma y cambie de escena él mismo.
      // Ponemos un seguro de 5 segundos solo por si la pestaña se cuelga.
      setTimeout(() => {
          if (ws.readyState === 1) ws.close(1008, 'Sesión duplicada');
      }, 5000);
      
      return; // Súper importante: evitamos que este clon entre a la lista 'players'
    }
    ws.username = username;
    console.log(`[WS] Conectado: ${username}`);

    // Guardamos datos del jugador incluyendo avatar
    players[username] = { ws, x: 0, y: 0, equipped: [], genero: 'hombre', role: userData.role };

    ws.send(JSON.stringify({ type: 'connected', yourId: username }));
    ws.send(JSON.stringify({ type: 'players', players: getPlayersState() }));
    broadcast({ type: 'players', players: getPlayersState() }, ws);

    ws.on('message', async (data) => {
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
        case 'new_activity': {
          const act = msg.actividad;
          // Guardamos en MongoDB
          await Activity.create({
            activityId:      act.activityId,
            pregunta:        act.pregunta,
            respuesta:       act.respuesta,
            asignatura:      act.asignatura      || '',
            porcentaje_nota: act.porcentaje_nota || 0,
            monedas_premio:  act.monedas_premio  || 0,
            pos_x:           act.pos_x,
            pos_y:           act.pos_y,
            creadoPor:       username,
          }).catch(e => console.error('[WS] Error guardando actividad:', e));

          // Broadcast a todos (incluido el profesor)
          broadcast({ type: 'new_activity', actividad: act });
          break;
        }

        case 'update_activity': {
          const act = msg.actividad;
          await Activity.updateOne(
            { activityId: act.activityId },
            {
              pregunta:        act.pregunta,
              respuesta:       act.respuesta,
              asignatura:      act.asignatura,
              porcentaje_nota: act.porcentaje_nota,
              monedas_premio:  act.monedas_premio,
            }
          ).catch(e => console.error('[WS] Error actualizando actividad:', e));

          broadcast({ type: 'activity_updated', actividad: act });
          break;
        }

        case 'delete_activity': {
          await Activity.deleteOne({ activityId: msg.activityId })
            .catch(e => console.error('[WS] Error borrando actividad:', e));

          broadcast({ type: 'delete_activity', activityId: msg.activityId });
          break;
        }

        case 'chat':
          broadcast({ type: 'chat', username, text: msg.text }, ws);
          break;
      }
    });

    ws.on('close', () => {
      // FIX: Solo borramos a Javi si el socket que se acaba de cerrar es el del Javi legítimo.
      if (players[username] && players[username].ws === ws) {
          console.log(`[WS] Desconectado: ${username}`);
          delete players[username];
          broadcast({ type: 'players', players: getPlayersState() });
      }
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