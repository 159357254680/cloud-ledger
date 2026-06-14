import { useState } from 'react';
import api from '../services/api';

function CategoryTag({ name }) {
  return <span className={`tag cat-${name}`}>{name}</span>;
}

export default function HomePage() {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await api.post('/records', {
        description,
        amount: Number(amount),
      });
      setResult(res.data.data);
      setDescription('');
      setAmount('');
    } catch (err) {
      setError(err.response?.data?.message || '记账失败');
    }
  };

  return (
    <>
      <header className="page-head">
        <h1>记一笔</h1>
        <p>写下花了什么，系统会自动帮你归类</p>
      </header>

      <div className="grid-2">
        <div className="card">
          <h2>今日消费</h2>
          <p className="muted" style={{ marginBottom: 16 }}>描述里带上吃了什么、买了什么就行</p>
          <form onSubmit={submit}>
            <div className="form-row">
              <label>花了什么</label>
              <input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="午饭黄焖鸡、地铁充值、电影票…"
                required
              />
            </div>
            <div className="form-row">
              <label>金额（元）</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                required
              />
            </div>
            {error && <p className="error-text">{error}</p>}
            <button type="submit">记入账本</button>
          </form>
        </div>

        <div className="card">
          <h2>刚刚记下</h2>
          {!result ? (
            <p className="muted" style={{ marginTop: 24 }}>记完一笔后，分类结果会显示在这里</p>
          ) : (
            <div>
              <p className="stat-label">金额</p>
              <p className="stat-value">¥{Number(result.record.amount).toFixed(2)}</p>
              <p style={{ margin: '16px 0 8px' }}>{result.record.description}</p>
              <p>归入 <CategoryTag name={result.record.category} /></p>
              {result.confidence != null && (
                <p className="muted" style={{ marginTop: 12 }}>
                  分类把握 {(result.confidence * 100).toFixed(0)}%
                </p>
              )}
              <p className="success" style={{ marginTop: 16 }}>已写入账单</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
