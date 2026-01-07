const mongoose = require('mongoose');

const DocumentSchema = new mongoose.Schema({
  user: {type: mongoose.Schema.Types.ObjectId, ref: 'User', required:true},
  filename: String,
  originalName: String,
  content: String,
  status: {type:String, enum:['uploaded','processing','ready','error'], default:'uploaded'},
  uploadedAt: {type:Date, default:Date.now}
});

module.exports = mongoose.model('Document', DocumentSchema);
