import React, {useState} from 'react';
import api from '../services/api';

export default function UploadDoc({onUploaded}){
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);

  async function submit(e){
    e.preventDefault();
    if(!file) return setMsg('Select a file');
    const fd = new FormData();
    fd.append('file', file);
    setLoading(true); setMsg(null);
    try{
      await api.upload(fd);
      setMsg('Uploaded — processing started');
      setFile(null);
      onUploaded && onUploaded();
    }catch(e){ setMsg(e.response?.data?.error || e.message); }
    setLoading(false);
  }

  return (
    <div className="upload-card">
      <h3>Upload Document</h3>
      <form onSubmit={submit}>
        <input type="file" onChange={e=>setFile(e.target.files[0])} />
        <div className="actions">
          <button className="btn-primary" type="submit" disabled={loading}>{loading ? 'Uploading...' : 'Upload'}</button>
        </div>
      </form>
      {msg && <div className="muted">{msg}</div>}
    </div>
  );
}
