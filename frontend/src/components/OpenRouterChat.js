import React, { useState } from 'react';
import api from '../services/api';

export default function OpenRouterChat() {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState(null);
  const [loading, setLoading] = useState(false);

  const send = async () => {
    if (!question) return;
    setLoading(true);
    try {
      const res = await api.ask(question);
      setAnswer(res.answer || res);
    } catch (err) {
      setAnswer('Error: ' + String(err));
    }
    setLoading(false);
  };

  return (
    <div style={{maxWidth:600, margin:'0 auto'}}>
      <h3>Ask (OpenRouter via backend)</h3>
      <textarea
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        rows={4}
        style={{width:'100%'}}
        placeholder="Type your question here"
      />
      <div style={{marginTop:8}}>
        <button onClick={send} disabled={loading}>
          {loading ? 'Sending...' : 'Send'}
        </button>
      </div>
      {answer && (
        <div style={{marginTop:12, whiteSpace:'pre-wrap'}}>
          <strong>Answer:</strong>
          <div>{answer}</div>
        </div>
      )}
    </div>
  );
}
