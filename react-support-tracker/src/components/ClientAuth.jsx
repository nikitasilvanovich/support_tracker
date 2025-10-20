import { useState } from 'react';
import apiService from '../services/api';
import '../index.css';

export default function ClientAuth({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!username || !password) {
      setErrorMsg('Enter username and password');
      return;
    }

    setLoading(true);
    try {
      let response;
      if (isLogin) {
        response = await apiService.login(username, password);
      } else {
        response = await apiService.register(username, password);
      }

      if (response.user.role === 'admin') {
        setErrorMsg('Admins use /admin');
        apiService.logout();
        return;
      }

      onLogin && onLogin(response.user);
    } catch (err) {
      setErrorMsg(err.message || (isLogin ? 'Login failed' : 'Register failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-box">
        <h2>{isLogin ? 'Client Login' : 'Create Account'}</h2>
        <p className="auth-sub">
          {isLogin ? 'Login to manage your tickets' : 'Register to create tickets'}
        </p>

        {errorMsg && <div className="auth-error">{errorMsg}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          <button type="submit" className="login-btn" disabled={loading}>
            {loading
              ? isLogin
                ? 'Logging in...'
                : 'Registering...'
              : isLogin
              ? 'Login'
              : 'Register'}
          </button>
        </form>

        <div className="auth-toggle">
          <button
            type="button"
            className="link-btn"
            onClick={() => {
              setIsLogin(!isLogin);
              setUsername('');
              setPassword('');
              setErrorMsg('');
            }}
            disabled={loading}
          >
            {isLogin ? "Don't have an account?" : 'Already have an account?'}
          </button>
        </div>

        <div className="auth-footer">
          <p>
            Admin? <a href="/admin">Login here</a>
          </p>
        </div>
      </div>
    </div>
  );
}
