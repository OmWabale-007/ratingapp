import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Signup from './pages/Signup';
import AdminDashboard from './pages/AdminDashboard';
import AdminUsers from './pages/AdminUsers';
import AdminStores from './pages/AdminStores';
import AdminAddUser from './pages/AdminAddUser';
import AdminAddStore from './pages/AdminAddStore';
import UserStores from './pages/UserStores';
import UpdatePassword from './pages/UpdatePassword';
import StoreOwnerDashboard from './pages/StoreOwnerDashboard';

function ProtectedRoute({ children, roles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" />;
  return children;
}

function DefaultRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (user.role === 'admin') return <Navigate to="/admin/dashboard" />;
  if (user.role === 'store_owner') return <Navigate to="/store-owner/dashboard" />;
  return <Navigate to="/stores" />;
}

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark-900">
        <div className="animate-pulse text-xl text-neon-cyan">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-900">
      {user && <Navbar />}
      <Routes>
        <Route path="/" element={<DefaultRedirect />} />
        <Route path="/login" element={user ? <DefaultRedirect /> : <Login />} />
        <Route path="/signup" element={user ? <DefaultRedirect /> : <Signup />} />
        <Route path="/admin/dashboard" element={
          <ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>
        } />
        <Route path="/admin/users" element={
          <ProtectedRoute roles={['admin']}><AdminUsers /></ProtectedRoute>
        } />
        <Route path="/admin/stores" element={
          <ProtectedRoute roles={['admin']}><AdminStores /></ProtectedRoute>
        } />
        <Route path="/admin/add-user" element={
          <ProtectedRoute roles={['admin']}><AdminAddUser /></ProtectedRoute>
        } />
        <Route path="/admin/add-store" element={
          <ProtectedRoute roles={['admin']}><AdminAddStore /></ProtectedRoute>
        } />
        <Route path="/stores" element={
          <ProtectedRoute roles={['user']}><UserStores /></ProtectedRoute>
        } />
        <Route path="/store-owner/dashboard" element={
          <ProtectedRoute roles={['store_owner']}><StoreOwnerDashboard /></ProtectedRoute>
        } />
        <Route path="/update-password" element={
          <ProtectedRoute roles={['admin', 'user', 'store_owner']}><UpdatePassword /></ProtectedRoute>
        } />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;
