// src/pages/SignUp.jsx
import React, { useState } from 'react';

import axios from 'axios';
import {
  Link,
  useNavigate,
} from 'react-router-dom';

export default function SignUp() {
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [err, setErr] = useState('');
  const nav = useNavigate();

  const onChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      const { data } = await axios.post('http://localhost:5000/api/auth/register', form);
      localStorage.setItem('userToken', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      nav('/');
    } catch (e) {
      setErr(e.response?.data?.error || 'Registration failed');
    }
  };

  return (
    <div className="auth-wrap" style={wrap}>
      <form onSubmit={onSubmit} style={card}>
        <h2>Create Account</h2>
        {err && <p style={error}>{err}</p>}
        <input style={input} name="username" placeholder="Username" value={form.username} onChange={onChange} required />
        <input style={input} name="email" type="email" placeholder="Email" value={form.email} onChange={onChange} required />
        <input style={input} name="password" type="password" placeholder="Password" value={form.password} onChange={onChange} required />
        <button style={btn} type="submit">Sign Up</button>
        <p style={{ marginTop: 10 }}>Already have an account? <Link to="/signin">Sign in</Link></p>
      </form>
    </div>
  );
}

const wrap = { display:'flex',alignItems:'center',justifyContent:'center',minHeight:'80vh',background:'#f6f8fb' };
const card = { background:'#fff', padding:24, borderRadius:10, boxShadow:'0 8px 24px rgba(0,0,0,.08)', width:360 };
const input = { width:'90%', padding:'10px 12px', border:'1px solid #d1d5db', borderRadius:8, margin:'8px 0' };
const btn = { width:'100%', padding:'10px 12px', background:'#6c63ff', color:'#fff', border:'none', borderRadius:8, cursor:'pointer' };
const error = { color:'crimson', marginBottom:8 };
