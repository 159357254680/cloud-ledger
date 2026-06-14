import { useEffect, useState } from 'react';
import api from '../services/api';

function CategoryTag({ name }) {
  return <span className={`tag cat-${name}`}>{name}</span>;
}

export default function RecordsPage() {
  const [records, setRecords] = useState([]);
  const [category, setCategory] = useState('');

  const load = async () => {
    const res = await api.get('/records', { params: { category: category || undefined } });
    setRecords(res.data.data);
  };

  useEffect(() => {
    load();
  }, [category]);

  const remove = async (id) => {
    await api.delete(`/records/${id}`);
    load();
  };

  return (
    <>
      <header className="page-head">
        <h1>账单</h1>
        <p>所有消费记录，可按分类筛选</p>
      </header>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2 style={{ margin: 0 }}>全部记录</h2>
          <select value={category} onChange={(e) => setCategory(e.target.value)} style={{ width: 'auto' }}>
            <option value="">全部分类</option>
            <option value="餐饮">餐饮</option>
            <option value="交通">交通</option>
            <option value="娱乐">娱乐</option>
            <option value="学习">学习</option>
            <option value="其他">其他</option>
          </select>
        </div>
        {records.length ? (
          <table className="table">
            <thead>
              <tr>
                <th>日期</th>
                <th>描述</th>
                <th>分类</th>
                <th>金额</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r.id}>
                  <td>{String(r.record_date).slice(0, 10)}</td>
                  <td>{r.description}</td>
                  <td><CategoryTag name={r.category} /></td>
                  <td>¥{Number(r.amount).toFixed(2)}</td>
                  <td><button type="button" className="danger" onClick={() => remove(r.id)}>删除</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="muted">还没有账单，去「记一笔」添加第一笔吧</p>
        )}
      </div>
    </>
  );
}
