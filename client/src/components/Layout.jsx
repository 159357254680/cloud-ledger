import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { clearAuth, getUser } from '../utils/auth';

const NAV = [
  { to: '/', label: '记一笔', icon: '✎', end: true },
  { to: '/records', label: '账单', icon: '☰' },
  { to: '/dashboard', label: '统计', icon: '◔' },
  { to: '/plan', label: '规划', icon: '◎' },
  { to: '/chat', label: '问助手', icon: '?' },
];

export default function Layout() {
  const navigate = useNavigate();
  const user = getUser();

  const logout = () => {
    clearAuth();
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">账</span>
          <div>
            <div className="brand-name">轻记账</div>
            <div className="brand-sub">大学生花销本</div>
          </div>
        </div>

        <nav className="side-nav">
          {NAV.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className="side-link">
              <span className="side-icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-foot">
          <div className="user-chip">{user?.username}</div>
          <button type="button" className="btn-ghost" onClick={logout}>退出</button>
        </div>
      </aside>

      <div className="main-wrap">
        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
