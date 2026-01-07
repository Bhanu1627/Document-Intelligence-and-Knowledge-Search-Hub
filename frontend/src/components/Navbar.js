import React from 'react';
import { Link } from 'react-router-dom';

export default function Navbar({user, onLogout}){
  return (
    <header className="navbar">
      <div className="nav-left">
        <Link to="/" className="brand">Document Hub</Link>
      </div>
      <nav className="nav-right">
        <Link to="/">Dashboard</Link>
        <Link to="/chat">Chat</Link>
        <Link to="/history">History</Link>
        {user ? (
          <button className="btn-ghost" onClick={onLogout}>Logout</button>
        ) : (
          <Link to="/login">Login</Link>
        )}
      </nav>
    </header>
  );
}
