import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Calendar,
  Bell,
  User,
} from 'lucide-react';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Contacts', href: '/contacts', icon: Users },
  { name: 'Meetings', href: '/meetings', icon: Calendar },
  { name: 'Follow-ups', href: '/follow-ups', icon: Bell },
  { name: 'Profile', href: '/profile', icon: User },
];

const Sidebar = () => {
  return (
    <div className="w-64 bg-white border-r border-silver-200 flex flex-col">
      {/* Logo */}
      <div className="h-16 flex items-center px-6 border-b border-silver-200">
        <h1 className="text-2xl font-bold text-primary-500">CRM Platform</h1>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-1">
        {navigation.map((item) => (
          <NavLink
            key={item.name}
            to={item.href}
            className={({ isActive }) =>
              `flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200 ${
                isActive
                  ? 'bg-primary-50 text-primary-700 border-l-4 border-primary-500'
                  : 'text-gray-700 hover:bg-silver-100'
              }`
            }
          >
            <item.icon className="w-5 h-5 mr-3" />
            {item.name}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-silver-200">
        <p className="text-xs text-silver-600 text-center">
          CRM Platform v1.0
        </p>
      </div>
    </div>
  );
};

export default Sidebar;
