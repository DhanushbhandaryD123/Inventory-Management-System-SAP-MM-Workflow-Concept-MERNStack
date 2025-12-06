import React, { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

export default function SignIn() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [err, setErr] = useState('');
  const nav = useNavigate();

  const onChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      const { data } = await axios.post(
        'http://localhost:5000/api/auth/login',
        form
      );
      localStorage.setItem('userToken', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      nav('/');
    } catch (e) {
      console.log(e.response?.data || e.message); // Debugging helper
      setErr(e.response?.data?.error || 'Login failed');
    }
  };

  return (
    <div className="auth-wrap" style={wrap}>
      <form onSubmit={onSubmit} style={card}>
        <h2>Sign In</h2>
        {err && <p style={error}>{err}</p>}
        <input
          style={input}
          name="email"
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={onChange}
          required
        />
        <input
          style={input}
          name="password"
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={onChange}
          required
        />
        <button style={btn} type="submit">
          Login
        </button>
        <p style={{ marginTop: 10 }}>
          New here? <Link to="/signup">Create an account</Link>
        </p>
      </form>
    </div>
  );
}

const wrap = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: '80vh',
  background: '#f6f8fb',
};
const card = {
  background: '#fff',
  padding: 24,
  borderRadius: 10,
  boxShadow: '0 8px 24px rgba(0,0,0,.08)',
  width: 360,
};
const input = {
  width: '90%',
  padding: '10px 12px',
  border: '1px solid #d1d5db',
  borderRadius: 8,
  margin: '8px 0',
};
const btn = {
  width: '100%',
  padding: '10px 12px',
  background: '#6c63ff',
  color: '#fff',
  border: 'none',
  borderRadius: 8,
  cursor: 'pointer',
};
const error = { color: 'crimson', marginBottom: 8 };
