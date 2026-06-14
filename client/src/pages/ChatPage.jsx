import { useState } from 'react';
import api from '../services/api';

const WELCOME = `你好，我是花销助手。

我能帮你看本月花了多少、预测下月花销、给预算建议，也能提醒你本月会不会超支。

不确定问什么？先点「你能干什么」看看。`;

const QUICK = [
  '你能干什么？',
  '我这个月花了多少钱？',
  '餐饮花了多少？',
  '下个月要花多少？',
  '会不会超支？',
  '和上个月比怎么样？',
];

export default function ChatPage() {
  const [messages, setMessages] = useState([{ role: 'bot', text: WELCOME }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const ask = async (question) => {
    if (!question.trim()) return;
    setMessages((prev) => [...prev, { role: 'user', text: question }]);
    setInput('');
    setLoading(true);
    try {
      const res = await api.post('/chat/ask', { question });
      const { answer } = res.data.data;
      setMessages((prev) => [...prev, { role: 'bot', text: answer }]);
    } catch (err) {
      setMessages((prev) => [...prev, { role: 'bot', text: err.response?.data?.message || '请求失败，请稍后再试' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <header className="page-head">
        <h1>问助手</h1>
        <p>用平时说话的方式问花销，不用记命令</p>
      </header>

      <div className="card chat-panel">
        <div className="quick-btns">
          {QUICK.map((q) => (
            <button key={q} type="button" className="secondary" onClick={() => ask(q)}>{q}</button>
          ))}
        </div>

        <div className="chat-messages">
          {messages.map((m, i) => (
            <div key={i} className={`chat-bubble ${m.role}`}>{m.text}</div>
          ))}
          {loading && <div className="chat-bubble bot muted">正在查账本…</div>}
        </div>

        <form
          className="chat-input-row"
          onSubmit={(e) => {
            e.preventDefault();
            ask(input);
          }}
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="例如：我这个月花了多少？"
          />
          <button type="submit" disabled={loading}>发送</button>
        </form>
      </div>
    </>
  );
}
