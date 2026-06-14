import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { setAuth } from '../utils/auth';

export default function LoginPage() {
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const path = isRegister ? '/auth/register' : '/auth/login';
      const res = await api.post(path, { username, password });
      if (isRegister) {
        setIsRegister(false);
        setError('注册成功，请登录');
      } else {
        setAuth(res.data.data.token, res.data.data.user);
        navigate('/');
      }
    } catch (err) {
      setError(err.response?.data?.message || '请求失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand">
          <span className="brand-mark">账</span>
          <div>
            <h2 style={{ margin: 0 }}>{isRegister ? '注册' : '登录'}</h2>
            <p className="muted" style={{ margin: '4px 0 0' }}>轻记账 · 大学生花销本</p>
          </div>
        </div>
        <form onSubmit={submit}>
          <div className="form-row">
            <label>用户名</label>
            <input value={username} onChange={(e) => setUsername(e.target.value)} required />
          </div>
          <div className="form-row">
            <label>密码</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          {error && <p className="error-text">{error}</p>}
          <button type="submit" disabled={loading} style={{ width: '100%', marginTop: 4 }}>
            {loading ? '处理中...' : isRegister ? '注册' : '进入账本'}
          </button>
        </form>
        <button
          type="button"
          className="secondary"
          style={{ width: '100%', marginTop: 10 }}
          onClick={() => setIsRegister(!isRegister)}
        >
          {isRegister ? '已有账号，去登录' : '没有账号，注册一个'}
        </button>
      </div>
    </div>
  );
}
