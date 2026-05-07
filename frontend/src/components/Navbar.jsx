import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getNavLinks = () => {
    switch (user.role) {
      case 'admin':
        return [
          { to: '/admin/dashboard', label: 'Dashboard' },
          { to: '/admin/users', label: 'Users' },
          { to: '/admin/stores', label: 'Stores' },
          { to: '/admin/add-user', label: 'Add User' },
          { to: '/admin/add-store', label: 'Add Store' },
        ];
      case 'user':
        return [
          { to: '/stores', label: 'Stores' },
        ];
      case 'store_owner':
        return [
          { to: '/store-owner/dashboard', label: 'Dashboard' },
        ];
      default:
        return [];
    }
  };

  return (
    <nav className="bg-dark-800 border-b border-neon-blue/20 shadow-lg shadow-neon-blue/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center space-x-8">
            <Link to="/" className="text-neon-cyan font-bold text-xl tracking-wider" style={{textShadow: '0 0 10px rgba(0,240,255,0.5)'}}>StoreRater</Link>
            <div className="hidden md:flex items-center space-x-4">
              {getNavLinks().map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="text-gray-300 hover:text-neon-cyan px-3 py-2 rounded-md text-sm font-medium transition-all duration-300 hover:shadow-[0_0_8px_rgba(0,240,255,0.3)]"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <Link
              to="/update-password"
              className="text-gray-400 hover:text-neon-cyan px-3 py-2 rounded-md text-sm font-medium transition-all duration-300"
            >
              Change Password
            </Link>
            <span className="text-neon-purple text-sm" style={{textShadow: '0 0 8px rgba(176,38,255,0.4)'}}>
              {user.name} ({user.role.replace('_', ' ')})
            </span>
            <button
              onClick={handleLogout}
              className="bg-dark-600 hover:bg-neon-pink/20 text-neon-pink border border-neon-pink/30 px-4 py-2 rounded-md text-sm font-medium transition-all duration-300 neon-btn-pink"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
