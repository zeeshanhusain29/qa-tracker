import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Register() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'QA' });
  const [error, setError] = useState('');

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const res = await register(form.name, form.email, form.password, form.role);
    if (res.ok) navigate('/');
    else setError(res.message);
  }

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4">
      <div className="card w-full max-w-sm">
        <h1 className="text-2xl font-bold text-brand-700 mb-1">Create Account</h1>
        <p className="text-sm text-gray-500 mb-6">Set up your QA Tracker account</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700">Full Name</label>
            <input required className="input-field mt-1" value={form.name}
              onChange={(e) => update('name', e.target.value)} placeholder="Zeeshan Husain" />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Email</label>
            <input type="email" required className="input-field mt-1" value={form.email}
              onChange={(e) => update('email', e.target.value)} placeholder="you@example.com" />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Password</label>
            <input type="password" required minLength={6} className="input-field mt-1" value={form.password}
              onChange={(e) => update('password', e.target.value)} placeholder="At least 6 characters" />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Role</label>
            <select className="input-field mt-1" value={form.role} onChange={(e) => update('role', e.target.value)}>
              <option value="QA">QA</option>
              <option value="Developer">Developer</option>
              <option value="Admin">Admin</option>
            </select>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>
        <p className="text-sm text-gray-500 mt-4 text-center">
          Already have an account? <Link to="/login" className="text-brand-600 font-medium">Log in</Link>
        </p>
      </div>
    </div>
  );
}
