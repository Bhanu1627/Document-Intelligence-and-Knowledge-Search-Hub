import React, {useState} from 'react';
import api from '../services/api';

export default function Auth({onAuth}){
  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [err, setErr] = useState(null);

  async function submit(e){
    e.preventDefault();
    try{
      const fn = isSignup ? api.signup : api.login;
      const payload = isSignup ? {email,password,name} : {email,password};
      const res = await fn(payload);
      onAuth(res);
    }catch(e){ setErr(e.response?.data?.error || e.message); }
  }

  return (
    <div className="auth-card">
      <h2>{isSignup ? 'Create account' : 'Sign in'}</h2>
      {err && <div className="error">{err}</div>}
      <form onSubmit={submit}>
        {isSignup && (
          <input placeholder="Name" value={name} onChange={e=>setName(e.target.value)} />
        )}
        <br></br>
        <input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
        <br></br>
        <input placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        <br></br>
        <button className="btn-primary" type="submit">{isSignup ? 'Sign up' : 'Login'}</button>
      </form>
      <div className="muted">
        <button className="linkish" onClick={()=>setIsSignup(s=>!s)}>{isSignup ? 'Have an account? Sign in' : "Don't have an account? Create one"}</button>
      </div>
    </div>
  );
}
