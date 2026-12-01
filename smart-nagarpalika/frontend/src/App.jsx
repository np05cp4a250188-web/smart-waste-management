import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from '@/components/ProtectedRoute';
import DashboardLayout from '@/components/DashboardLayout';
import Landing from '@/pages/Landing';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import Overview from '@/pages/dashboard/Overview';
import Users from '@/pages/dashboard/Users';
import Wards from '@/pages/dashboard/Wards';
import RoutesPage from '@/pages/dashboard/Routes';
import Complaints from '@/pages/dashboard/Complaints';
import Tasks from '@/pages/dashboard/Tasks';
import Profile from '@/pages/dashboard/Profile';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/dashboard" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
        <Route index element={<Overview />} />
        <Route path="users" element={<ProtectedRoute roles={['admin']}><Users /></ProtectedRoute>} />
        <Route path="wards" element={<ProtectedRoute roles={['admin']}><Wards /></ProtectedRoute>} />
        <Route path="routes" element={<RoutesPage />} />
        <Route path="tasks" element={<ProtectedRoute roles={['admin', 'driver']}><Tasks /></ProtectedRoute>} />
        <Route path="profile" element={<Profile />} />
        <Route path="complaints" element={<ProtectedRoute roles={['admin', 'citizen']}><Complaints /></ProtectedRoute>} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
