require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const authRoutes = require('./routes/auth');
const docsRoutes = require('./routes/docs');
const qaRoutes = require('./routes/qa');
const historyRoutes = require('./routes/history');

const app = express();
app.use(cors());
app.use(bodyParser.json());

app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/docs', docsRoutes);
app.use('/api/qa', qaRoutes);
app.use('/api/history', historyRoutes);

const PORT = process.env.PORT || 4000;

async function start(){
  const mongo = process.env.MONGO_URI || 'mongodb://localhost:27017/document_hub';
  await mongoose.connect(mongo, {useNewUrlParser:true, useUnifiedTopology:true});
  console.log('Connected to MongoDB');
  app.listen(PORT, ()=> console.log('Server listening on', PORT));
}

start().catch(err=>{
  console.error(err);
  process.exit(1);
});
