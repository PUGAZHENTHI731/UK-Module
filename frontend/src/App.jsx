// Main App component with routing
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import MembershipForm from './MembershipForm';
import AdminLogin from './AdminLogin';
import AdminPanel from './AdminPanel';
import './styles.css';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<MembershipForm />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/panel" element={<AdminPanel />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;

