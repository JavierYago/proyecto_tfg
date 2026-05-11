const User = require('../models/User');
const Inventory = require('../models/Inventory');
const Stats = require('../models/Stats');

// ─── GET /api/player/profile ─────────────────────────────────────────────────
// Devuelve el perfil completo del jugador (inventario + stats)
const getProfile = async (req, res) => {
  try {
    const userId = req.user.userId;

    const inventory = await Inventory.findOne({ userId });
    const stats = await Stats.findOne({ userId });
    const user = await User.findById(userId).select('-passwordHash');

    if (!inventory || !stats) {
      return res.status(404).json({ message: 'Perfil no encontrado' });
    }

    res.status(200).json({ user, inventory, stats });

  } catch (error) {
    console.error('Error en getProfile:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// ─── PUT /api/player/position ─────────────────────────────────────────────────
// Guarda la última posición del jugador en el mapa
const updatePosition = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { x, y } = req.body;

    if (x === undefined || y === undefined) {
      return res.status(400).json({ message: 'Faltan coordenadas x e y' });
    }

    await User.findByIdAndUpdate(userId, { lastPosition: { x, y } });

    res.status(200).json({ message: 'Posición actualizada' });

  } catch (error) {
    console.error('Error en updatePosition:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// ─── PUT /api/player/inventory ────────────────────────────────────────────────
// Actualiza el inventario completo (ropa equipada + items + coronas)
const updateInventory = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { ownedItems, equipped, crowns, genero } = req.body;

    const updated = await Inventory.findOneAndUpdate(
      { userId },
      {
        ...(ownedItems !== undefined && { ownedItems }),
        ...(equipped !== undefined && { equipped }),
        ...(crowns !== undefined && { crowns }),
        ...(genero !== undefined && { genero }),
      },
      { new: true } // Devuelve el documento ya actualizado
    );

    if (!updated) {
      return res.status(404).json({ message: 'Inventario no encontrado' });
    }

    res.status(200).json({ message: 'Inventario actualizado', inventory: updated });

  } catch (error) {
    console.error('Error en updateInventory:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// ─── PUT /api/player/stats ────────────────────────────────────────────────────
// Actualiza las notas de una asignatura concreta al acertar una pregunta
const updateStats = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { subject, scoreEarned, maxPossible, correct } = req.body;

    // Validación
    const validSubjects = ['matematicas', 'lengua', 'ciencias'];
    if (!subject || !validSubjects.includes(subject)) {
      return res.status(400).json({ message: 'Asignatura no válida' });
    }

    const stats = await Stats.findOne({ userId });
    if (!stats) {
      return res.status(404).json({ message: 'Stats no encontradas' });
    }

    // Buscamos si ya existe entrada para esa asignatura
    const index = stats.subjectStats.findIndex(s => s.subject === subject);

    if (index === -1) {
      // Primera actividad de esta asignatura
      stats.subjectStats.push({
        subject,
        totalScore: correct ? scoreEarned : 0,
        maxScore: maxPossible,
        activitiesCompleted: correct ? 1 : 0,
        activitiesFailed: correct ? 0 : 1,
      });
    } else {
      // Ya existe, acumulamos
      stats.subjectStats[index].maxScore += maxPossible;
      if (correct) {
        stats.subjectStats[index].totalScore += scoreEarned;
        stats.subjectStats[index].activitiesCompleted += 1;
      } else {
        stats.subjectStats[index].activitiesFailed += 1;
      }
    }

    await stats.save();

    res.status(200).json({ message: 'Stats actualizadas', stats });

  } catch (error) {
    console.error('Error en updateStats:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

module.exports = { getProfile, updatePosition, updateInventory, updateStats };