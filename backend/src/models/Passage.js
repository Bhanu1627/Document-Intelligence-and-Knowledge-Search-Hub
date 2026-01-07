const mongoose = require('mongoose');

const PassageSchema = new mongoose.Schema({
  document: {type: mongoose.Schema.Types.ObjectId, ref: 'Document', required:true},
  text: String,
  excerpt: String,
  embedding: {type: [Number], index: '2d'},
  createdAt: {type:Date, default:Date.now}
});

module.exports = mongoose.model('Passage', PassageSchema);
