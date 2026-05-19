const mongoose = require('mongoose');

const ActivitySchema = new mongoose.Schema({
  activityId: { type: String, required: true, unique: true },
  pregunta:   { type: String, required: true },
  respuesta:  { type: String, required: true },
  asignatura: { type: String, default: '' },
  porcentaje_nota: { type: Number, default: 10 },
  monedas_premio:  { type: Number, default: 10 },
  pos_x: { type: Number, required: true },
  pos_y: { type: Number, required: true },
  creadoPor: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Activity', ActivitySchema);