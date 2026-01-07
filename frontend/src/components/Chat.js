import React, {useState, useRef} from 'react';
import api from '../services/api';

export default function Chat(){
  const [messages, setMessages] = useState([]);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const boxRef = useRef();

  async function send(e){
    e.preventDefault();
    if(!prompt.trim()) return;
    const userMsg = {from:'user', text: prompt};
    setMessages(m=>[...m, userMsg]);
    setLoading(true);
    try{
      const res = await api.ask(prompt);
      const bot = {from:'bot', text: res.answer, sources: res.sources};
      setMessages(m=>[...m, bot]);
      setPrompt('');
      setTimeout(()=> boxRef.current?.scrollIntoView({behavior:'smooth', block:'end'}),50);
    }catch(e){
      setMessages(m=>[...m, {from:'bot', text: 'Error: '+(e.response?.data?.error||e.message)}]);
    }
    setLoading(false);
  }

  return (
    <div className="chat">
      <div className="chat-window">
        {messages.map((m,i)=> (
          <div key={i} className={`msg ${m.from}`}>
            <div className="msg-text">{m.text}</div>
            {m.sources && m.sources.length>0 && (
              <div className="sources">
                <strong>Sources:</strong>
                <ul>
                  {Array.from(new Set((m.sources||[]).map(s => typeof s === 'string' ? s : s.name))).map((name,idx)=>(<li key={idx}>{name}</li>))}
                </ul>
              </div>
            )}
          </div>
        ))}
        <div ref={boxRef} />
      </div>

      <form className="chat-input" onSubmit={send}>
        <input value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="Ask a question about your documents..." />
        <button className="btn-primary" disabled={loading}>{loading ? 'Thinking...' : 'Send'}</button>
      </form>
    </div>
  );
}
