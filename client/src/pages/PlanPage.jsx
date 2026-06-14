import { useEffect, useState } from 'react';
import api from '../services/api';

export default function PlanPage() {
  const [prediction, setPrediction] = useState(null);
  const [advice, setAdvice] = useState([]);
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    Promise.all([
      api.post('/model/predict'),
      api.post('/model/budget-advice'),
      api.get('/model/alert'),
    ]).then(([p, a, al]) => {
      setPrediction(p.data.data);
      setAdvice(a.data.data);
      setAlert(al.data.data);
    });
  }, []);

  return (
    <>
      <header className="page-head">
        <h1>规划</h1>
        <p>根据历史花销，帮你想接下来怎么花</p>
      </header>

      {alert && (
        <div className={alert.isAlert ? 'alert' : 'success'} style={{ marginBottom: 16 }}>
          {alert.message}
        </div>
      )}

      <div className="grid-2">
        <div className="card">
          <p className="stat-label">下月预计支出</p>
          <p className="stat-value">¥{prediction?.total?.nextMonthTotal?.toFixed(2) || '—'}</p>
          <p className="muted">{prediction?.total?.message}</p>
        </div>

        <div className="card">
          <p className="stat-label">本月进度</p>
          <p style={{ margin: '8px 0' }}>已花 <strong>¥{alert?.spent?.toFixed(2) || '0'}</strong></p>
          <p style={{ margin: '8px 0' }}>预算 <strong>¥{alert?.budget?.toFixed(2) || '0'}</strong></p>
          <p className="muted">按当前节奏，月底约 ¥{alert?.projected?.toFixed(2) || '0'}</p>
        </div>
      </div>

      <div className="card">
        <h2>各类别预算建议</h2>
        <table className="table">
          <thead>
            <tr>
              <th>分类</th>
              <th>历史月均</th>
              <th>建议预算</th>
              <th>参考区间</th>
            </tr>
          </thead>
          <tbody>
            {advice.map((item) => (
              <tr key={item.category}>
                <td>{item.category}</td>
                <td>¥{item.average.toFixed(2)}</td>
                <td>¥{item.suggested}</td>
                <td>¥{item.range[0]} – ¥{item.range[1]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
