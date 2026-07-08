import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { LockClosedIcon, EnvelopeIcon, UserIcon, PhoneIcon } from '@heroicons/react/24/outline';

function Login() {
  const { login, register } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ email: '', password: '', name: '', phone: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (isRegister) {
        await register(form.email, form.password, form.name, form.phone);
      } else {
        await login(form.email, form.password);
      }
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.response?.data?.error || 'Login/Register failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-100 via-blue-100 to-purple-100 relative overflow-hidden">
      {/* Glassmorphism Card */}
      <div className="relative z-10 w-full max-w-md mx-auto p-8 rounded-3xl shadow-2xl border border-white/30 bg-white/60 backdrop-blur-lg">
        <h2 className="text-3xl font-extrabold text-indigo-900 mb-6 text-center drop-shadow-lg">
          {isRegister ? 'Create Account' : 'Sign In'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-5">
          {isRegister && (
            <>
              <div>
                <label className="block mb-1 font-semibold text-indigo-700">Name</label>
                <div className="relative">
                  <UserIcon className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-indigo-300" />
                  <input type="text" name="name" value={form.name} onChange={handleChange} className="w-full pl-10 border border-indigo-200 focus:border-indigo-400 px-3 py-2 rounded-xl bg-white/70 focus:bg-white/90 transition" required />
                </div>
              </div>
              <div>
                <label className="block mb-1 font-semibold text-indigo-700">Phone</label>
                <div className="relative">
                  <PhoneIcon className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-indigo-300" />
                  <input type="text" name="phone" value={form.phone} onChange={handleChange} className="w-full pl-10 border border-indigo-200 focus:border-indigo-400 px-3 py-2 rounded-xl bg-white/70 focus:bg-white/90 transition" required />
                </div>
              </div>
            </>
          )}
          <div>
            <label className="block mb-1 font-semibold text-indigo-700">Email</label>
            <div className="relative">
              <EnvelopeIcon className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-indigo-300" />
              <input type="email" name="email" value={form.email} onChange={handleChange} className="w-full pl-10 border border-indigo-200 focus:border-indigo-400 px-3 py-2 rounded-xl bg-white/70 focus:bg-white/90 transition" required />
            </div>
          </div>
          <div>
            <label className="block mb-1 font-semibold text-indigo-700">Password</label>
            <div className="relative">
              <LockClosedIcon className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-indigo-300" />
              <input type="password" name="password" value={form.password} onChange={handleChange} className="w-full pl-10 border border-indigo-200 focus:border-indigo-400 px-3 py-2 rounded-xl bg-white/70 focus:bg-white/90 transition" required />
            </div>
          </div>
          {error && <div className="text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-center">{error}</div>}
          <button type="submit" className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-bold shadow-lg hover:from-indigo-600 hover:to-purple-600 transition text-lg">
            {isRegister ? 'Register' : 'Login'}
          </button>
        </form>
        <div className="mt-6 text-center">
          <button className="text-indigo-700 font-semibold underline hover:text-purple-600 transition" onClick={() => setIsRegister(!isRegister)}>
            {isRegister ? 'Already have an account? Login' : "Don't have an account? Register"}
          </button>
        </div>
      </div>
      {/* Decorative blurred circles */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-purple-200 rounded-full filter blur-3xl opacity-40 z-0"></div>
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-indigo-200 rounded-full filter blur-3xl opacity-40 z-0"></div>
    </div>
  );
}

export default Login; 