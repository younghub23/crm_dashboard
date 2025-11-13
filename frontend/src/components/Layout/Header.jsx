import { LogOut, Search } from 'lucide-react';
import useAuthStore from '../../store/authStore';

const Header = () => {
  const { user, logout } = useAuthStore();

  return (
    <header className="h-16 bg-white border-b border-silver-200 flex items-center justify-between px-6">
      {/* Search Bar */}
      <div className="flex-1 max-w-2xl">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-silver-500" />
          <input
            type="text"
            placeholder="Search contacts, meetings, or follow-ups..."
            className="w-full pl-10 pr-4 py-2 border border-silver-300 rounded-lg focus:border-primary-500 focus:ring-2 focus:ring-primary-500"
          />
        </div>
      </div>

      {/* User Menu */}
      <div className="flex items-center space-x-4 ml-6">
        {/* User Info */}
        <div className="text-right">
          <p className="text-sm font-medium text-gray-900">
            {user?.firstName} {user?.lastName}
          </p>
          <p className="text-xs text-silver-600">{user?.email}</p>
        </div>

        {/* Logout Button */}
        <button
          onClick={logout}
          className="p-2 text-silver-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-all duration-200"
          title="Logout"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
};

export default Header;
