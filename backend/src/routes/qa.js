const express = require('express');
const router = express.Router();
const Document = require('../models/Document');
const Passage = require('../models/Passage');
const QueryHistory = require('../models/QueryHistory');
const auth = require('../middleware/auth');
// dynamic-import helper for ESM-only SDK
const openRouterPromise = require('../lib/openrouter');

function cosine(a,b){
  let dot=0, na=0, nb=0;
  for(let i=0;i<a.length;i++){dot+=a[i]*b[i]; na+=a[i]*a[i]; nb+=b[i]*b[i];}
  return dot/ (Math.sqrt(na)*Math.sqrt(nb) + 1e-10);
}

router.post('/', auth, async (req,res)=>{
  try{
    const userId = req.user._id;
    const {question} = req.body;
    if(!question) return res.status(400).json({error:'Missing question'});

    const docs = await Document.find({user:userId, status:'ready'}).select('_id originalName');
    const docIds = docs.map(d=>d._id);
    const passages = await Passage.find({document: {$in: docIds}}).limit(1000).lean();

    const openRouter = await openRouterPromise;
    const qEmbResp = await openRouter.embeddings.generate({model:'text-embedding-3-small', input: question});
    const qEmb = qEmbResp.data[0].embedding;

    const scored = passages.map(p=>({p, score: cosine(qEmb, p.embedding)}));
    scored.sort((a,b)=>b.score - a.score);
    const top = scored.slice(0,8);

    let contextText = '';
    const sources = [];
    for(const t of top){
      const doc = docs.find(d=>String(d._id) === String(t.p.document));
      const tag = doc ? doc.originalName : String(t.p.document);
      contextText += `Source: ${tag}\nExcerpt: ${t.p.excerpt}\nText: ${t.p.text}\n---\n`;
      sources.push(tag);
    }

    // deduplicate while preserving order
    const uniqueSources = Array.from(new Set(sources));

    const system = `You are a helpful assistant. Answer the question using ONLY the provided sources. For each factual statement, include a short reference like [DocumentName]. If you cannot find the answer in the sources, say you don't know.`;
    const messages = [
      {role:'system', content: system},
      {role:'user', content: `Context:\n${contextText}\nQuestion: ${question}`}
    ];

    const chat = await openRouter.chat.send({model:'openai/gpt-3.5-turbo', messages, stream:false, max_tokens:800});
    const answer = chat.choices[0].message.content;

    await QueryHistory.create({user:userId, question, answer, sources: uniqueSources});

    res.json({answer, sources: uniqueSources});
  }catch(err){
    console.error(err);
    res.status(500).json({error: String(err)});
  }
});

module.exports = router;
