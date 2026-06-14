import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import HomePage from './pages/HomePage';
import RecordsPage from './pages/RecordsPage';
import DashboardPage from './pages/DashboardPage';
import PlanPage from './pages/PlanPage';
import ChatPage from './pages/ChatPage';
import { isLoggedIn } from './utils/auth';

function PrivateRoute({ children }) {
  return isLoggedIn() ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={(
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        )}
      >
        <Route index element={<HomePage />} />
        <Route path="records" element={<RecordsPage />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="plan" element={<PlanPage />} />
        <Route path="chat" element={<ChatPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
