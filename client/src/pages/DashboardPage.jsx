import { useEffect, useState } from 'react';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, CartesianGrid,
} from 'recharts';
import api from '../services/api';

const COLORS = ['#b84a32', '#3d6b52', '#5b3d6e', '#1e4a6e', '#8a8175'];

export default function DashboardPage() {
  const [overview, setOverview] = useState(null);
  const [byCategory, setByCategory] = useState([]);
  const [trend, setTrend] = useState([]);
  const [compare, setCompare] = useState(null);

  useEffect(() => {
    Promise.all([
      api.get('/stats/overview'),
      api.get('/stats/by-category'),
      api.get('/stats/trend', { params: { months: 6 } }),
      api.get('/stats/compare'),
    ]).then(([a, b, c, d]) => {
      setOverview(a.data.data);
      setByCategory(b.data.data);
      setTrend(c.data.data);
      setCompare(d.data.data);
    });
  }, []);

  return (
    <>
      <header className="page-head">
        <h1>统计</h1>
        <p>这个月钱花在哪儿，一眼看清</p>
      </header>

      <div className="stat-cards">
        <div className="stat-card">
          <p className="stat-label">本月支出</p>
          <p className="stat-value">¥{overview?.total?.toFixed(2) || '0.00'}</p>
          <p className="muted">{overview?.count || 0} 笔消费</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">环比上月</p>
          {compare ? (
            <>
              <p className="stat-value" style={{ fontSize: 24 }}>
                {compare.diff >= 0 ? '+' : ''}{compare.diff}
              </p>
              <p className="muted">
                上月 ¥{compare.previousTotal} → 本月 ¥{compare.currentTotal}
              </p>
            </>
          ) : (
            <p className="muted">加载中…</p>
          )}
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3>分类占比</h3>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={byCategory} dataKey="total" nameKey="category" outerRadius={88} label={({ category }) => category}>
                  {byCategory.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => `¥${Number(v).toFixed(2)}`} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3>近半年趋势</h3>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <LineChart data={trend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ddd4c4" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => `¥${Number(v).toFixed(2)}`} />
                <Line type="monotone" dataKey="total" stroke="#b84a32" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </>
  );
}
