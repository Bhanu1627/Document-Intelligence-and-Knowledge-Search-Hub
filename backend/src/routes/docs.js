const express = require('express');
const router = express.Router();
const multer = require('multer');
const fs = require('fs').promises;
const path = require('path');
const pdfParse = require('pdf-parse');
// dynamic-import helper for ESM-only SDK
const openRouterPromise = require('../lib/openrouter');

const Document = require('../models/Document');
const Passage = require('../models/Passage');
const auth = require('../middleware/auth');

const uploadDir = path.join(__dirname, '../uploads');
// ensure upload directory exists
const fsSync = require('fs');
if(!fsSync.existsSync(uploadDir)) fsSync.mkdirSync(uploadDir, {recursive:true});
const storage = multer.diskStorage({
  destination: function(req,file,cb){
    cb(null, uploadDir);
  },
  filename: function(req,file,cb){
    cb(null, Date.now()+'-'+file.originalname);
  }
});
const upload = multer({storage});

// using OpenRouter SDK to proxy OpenAI-compatible endpoints
let openai = null; // will be set to the resolved OpenRouter client when needed

router.post('/upload', auth, upload.single('file'), async (req,res)=>{
  try{
    const userId = req.user._id;
    if(!userId) return res.status(401).json({error:'Missing auth token'});
    const file = req.file;
    const doc = await Document.create({user:userId, filename:file.filename, originalName:file.originalname, status:'processing'});
    const filePath = path.join(uploadDir, file.filename);
    let text = '';
    if(file.mimetype === 'application/pdf' || file.originalname.endsWith('.pdf')){
      const data = await fs.readFile(filePath);
      const parsed = await pdfParse(data);
      text = parsed.text;
    } else {
      text = await fs.readFile(filePath, 'utf8');
    }
    await Document.findByIdAndUpdate(doc._id, {content:text, status:'processing'});

    // split into passages
    const passages = [];
    const chunkSize = 800; // characters
    for(let i=0;i<text.length;i+=chunkSize){
      const chunk = text.slice(i, i+chunkSize);
      passages.push(chunk);
    }

    // create embeddings in batches
    const openRouter = await openRouterPromise;
    openai = openRouter; // alias for existing code paths
    const embeddings = [];
    for(const p of passages){
      const resp = await openai.embeddings.generate({model:'text-embedding-3-small', input: p});
      const emb = resp.data[0].embedding;
      embeddings.push({text:p, embedding:emb});
    }

    for(const e of embeddings){
      const excerpt = e.text.slice(0,200);
      await Passage.create({document: doc._id, text: e.text, excerpt, embedding: e.embedding});
    }

    await Document.findByIdAndUpdate(doc._id, {status:'ready'});
    res.json({ok:true, docId:doc._id});
  }catch(err){
    console.error(err);
    res.status(500).json({error: String(err)});
  }
});

router.get('/list', auth, async (req,res)=>{
  const userId = req.user._id;
  const docs = await Document.find({user:userId}).sort({uploadedAt:-1});
  res.json(docs);
});

router.delete('/:id', auth, async (req,res)=>{
  try{
    const userId = req.user._id;
    const id = req.params.id;
    const doc = await Document.findById(id);
    if(!doc) return res.status(404).json({error:'Document not found'});
    if(String(doc.user) !== String(userId)) return res.status(403).json({error:'Not authorized'});

    // delete passages
    await Passage.deleteMany({document: doc._id});

    // delete file from disk
    const filePath = path.join(uploadDir, doc.filename);
    try{ await fs.unlink(filePath); }catch(e){ /* ignore if missing */ }

    // delete document record
    await Document.findByIdAndDelete(doc._id);

    res.json({ok:true});
  }catch(err){
    console.error(err);
    res.status(500).json({error: String(err)});
  }
});

module.exports = router;
