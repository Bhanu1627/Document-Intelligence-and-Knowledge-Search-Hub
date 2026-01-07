import React, {useEffect, useState, useRef} from 'react';
import api from '../services/api';
import UploadDoc from './UploadDoc';

export default function Dashboard(){
  const [docs, setDocs] = useState([]);
  const pollingRef = useRef(null);

  async function load(){
    try{ const d = await api.listDocs(); setDocs(d); }catch(e){ console.error(e); }
  }

  useEffect(()=>{ load(); }, []);

  useEffect(()=>{
    // start polling while any document is processing
    if(pollingRef.current) return;
    pollingRef.current = setInterval(async ()=>{
      try{
        const d = await api.listDocs();
        setDocs(d);
      }catch(e){ console.error(e); }
    }, 5000);
    return ()=>{ clearInterval(pollingRef.current); pollingRef.current = null; };
  }, []);

  return (
    <div className="dashboard">
      <div className="dash-left">
        <UploadDoc onUploaded={load} />
        <h3>Your Documents</h3>
        <div className="doc-list">
          {docs.length===0 && <div className="muted">No documents yet.</div>}
          {docs.map(d=> (
            <div className="doc-card" key={d._id}>
              <div>
                <div className="doc-title">{d.originalName}</div>
                <div className="doc-meta">Status: <strong>{d.status}</strong></div>
                <div className="doc-meta">Uploaded: {new Date(d.uploadedAt).toLocaleString()}</div>
              </div>
              <div style={{display:'flex', gap:8}}>
                <button className="btn-ghost" onClick={async ()=>{
                  if(!window.confirm('Delete this document? This removes it from your account and deletes the uploaded file.')) return;
                  try{
                    await api.deleteDoc(d._id);
                    load();
                  }catch(e){ console.error(e); alert(e.response?.data?.error || e.message); }
                }}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
      <aside className="dash-right">
        <h4>Tips</h4>
        <ul>
          <li>Upload PDF or text files.</li>
          <li>Processing may take a few seconds.</li>
          <li>Use the Chat to ask questions about your documents.</li>
        </ul>
      </aside>
    </div>
  );
}
