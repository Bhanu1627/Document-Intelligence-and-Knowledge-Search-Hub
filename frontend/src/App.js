import React, {useEffect, useState} from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import Chat from './components/Chat';
import History from './components/History';
import Navbar from './components/Navbar';
import api from './services/api';

export default function App(){
  const [user, setUser] = useState(()=>{
    const raw = localStorage.getItem('dh_user');
    return raw ? JSON.parse(raw) : null;
  });
  const navigate = useNavigate();

  useEffect(()=>{
    if(!user) navigate('/login');
  }, [user, navigate]);

  function handleLogin(userObj){
    setUser(userObj);
    localStorage.setItem('dh_user', JSON.stringify(userObj));
    api.setToken(userObj.token);
    navigate('/');
  }

  function handleLogout(){
    setUser(null);
    localStorage.removeItem('dh_user');
    api.setToken(null);
    navigate('/login');
  }

  useEffect(()=>{ if(user) api.setToken(user.token); }, [user]);

  return (
    <div className="app-root">
      <Navbar user={user} onLogout={handleLogout} />
      <main className="container">
        <Routes>
          <Route path="/login" element={<Auth onAuth={handleLogin} />} />
          <Route path="/" element={<Dashboard user={user} />} />
          <Route path="/chat" element={<Chat user={user} />} />
          <Route path="/history" element={<History user={user} />} />
        </Routes>
      </main>
    </div>
  );
}
