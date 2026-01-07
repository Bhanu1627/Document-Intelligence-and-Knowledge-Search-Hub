import React, {useEffect, useState} from 'react';
import api from '../services/api';

export default function History(){
  const [items, setItems] = useState([]);

  useEffect(()=>{ api.history().then(setItems).catch(console.error); }, []);

  return (
    <div className="history">
      <h2>Query History</h2>
      {items.length===0 && <div className="muted">No history yet.</div>}
      {items.map(i=> (
        <div className="hist-card" key={i._id}>
          <div className="hist-meta">{new Date(i.createdAt).toLocaleString()}</div>
          <div className="hist-q">Q: {i.question}</div>
          <div className="hist-a">A: {i.answer}</div>
          {i.sources && i.sources.length>0 && (
            <div className="hist-sources"><strong>Sources:</strong>
              <ul>{Array.from(new Set((i.sources||[]).map(s => typeof s === 'string' ? s : s.name))).map((name,idx)=>(<li key={idx}>{name}</li>))}</ul>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
