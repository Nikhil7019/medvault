import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Activity } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { auth } from '../lib/firebase';

export default function Navbar() {
  const { user, profile, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
      <Link to="/" className="flex items-center gap-2">
        <div className="bg-brand-primary p-2 rounded-xl text-white">
          <Activity size={20} />
        </div>
        <span className="font-bold text-xl tracking-tight text-slate-900">MedVault</span>
      </Link>
      
      {user && (
        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-semibold text-slate-900">{profile?.name || 'User'}</p>
            <p className="text-xs text-slate-500 capitalize">{profile?.role}</p>
          </div>
          <button 
            onClick={handleLogout}
            className="p-2 text-slate-500 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
          >
            <LogOut size={20} />
          </button>
        </div>
      )}
    </nav>
  );
}
