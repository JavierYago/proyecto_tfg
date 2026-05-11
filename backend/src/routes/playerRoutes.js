const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/authMiddleware');
const {
  getProfile,
  updatePosition,
  updateInventory,
  updateStats,
} = require('../controllers/playerController');

// Todas las rutas del jugador requieren token JWT válido
router.use(verifyToken);

router.get('/profile', getProfile);
router.put('/position', updatePosition);
router.put('/inventory', updateInventory);
router.put('/stats', updateStats);

module.exports = router;