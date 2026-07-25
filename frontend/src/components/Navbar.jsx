import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const linkClass = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive ? 'bg-brand-500 text-white' : 'text-gray-600 hover:bg-gray-100'
    }`;

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between sticky top-0 z-10">
      <div className="flex items-center gap-6">
        <span className="font-bold text-lg text-brand-700">QA Tracker</span>
        <div className="flex gap-1">
          <NavLink to="/" end className={linkClass}>Dashboard</NavLink>
          <NavLink to="/test-cases" className={linkClass}>Test Cases</NavLink>
          <NavLink to="/bugs" className={linkClass}>Bugs</NavLink>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-sm text-gray-500">{user.name} · {user.role}</span>
        <button onClick={handleLogout} className="btn-secondary text-sm py-1.5">Logout</button>
      </div>
    </nav>
  );
}
