import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotifications, NotificationBell } from '../notifications/NotificationSystem';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { 
  Shield, 
  LogOut, 
  User, 
  Settings, 
  Zap,
  Activity,
  Bell,
  Search
} from 'lucide-react';

const Header = () => {
  const { user, logout } = useAuth();
  const { inAppNotifications, markAsRead, markAllAsRead } = useNotifications();
  const location = useLocation();
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => {
    if (path === '/dashboard' && location.pathname === '/') return true;
    return location.pathname.startsWith(path);
  };

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', active: isActive('/dashboard') || location.pathname === '/' },
    { path: '/assessments', label: 'Assessments', active: isActive('/assessments') },
    { path: '/evidence', label: 'Evidence', active: isActive('/evidence') },
    { path: '/remediation', label: 'Remediation', active: isActive('/remediation') },
    { path: '/analytics', label: 'Analytics', active: isActive('/analytics') },
    { path: '/reports', label: 'Reports', active: isActive('/reports') },
    { path: '/framework', label: 'Framework', active: isActive('/framework') }
  ];

  return (
    <header className="bg-white border-b border-gray-200 shadow-sm" role="banner">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Brand */}
          <Link 
            to="/dashboard" 
            className="flex items-center space-x-4 group focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 rounded-lg"
            aria-label="DAAKYI CompaaS - Go to Dashboard"
          >
            <div className="flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
              <img 
                src="/daakyi-logo-official.png" 
                alt="DAAKYI CompaaS Logo" 
                className="h-10 w-auto"
              />
            </div>
            <div className="hidden sm:block">
              <div className="text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors duration-200">
                DAAKYI
              </div>
              <div className="text-xs text-gray-500 -mt-1">
                CompaaS Platform
              </div>
            </div>
          </Link>

          {/* Navigation */}
          <nav 
            className="hidden md:flex items-center space-x-1" 
            role="navigation" 
            aria-label="Main navigation"
            id="navigation"
          >
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${
                  item.active
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'text-gray-600 hover:text-slate-900 hover:bg-gray-100'
                }`}
                aria-current={item.active ? 'page' : undefined}
                aria-label={`${item.label} ${item.active ? '(current page)' : ''}`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right Side Actions */}
          <div className="flex items-center space-x-4">
            {/* Notification Bell */}
            {/*
            <NotificationBell 
              notifications={inAppNotifications}
              onMarkAsRead={markAsRead}
              onMarkAllAsRead={markAllAsRead}
            />
            */}
            
            {/* User Info & Menu */}
            <div className="flex items-center space-x-3">
              <div className="hidden md:block text-right">
                <div className="text-sm font-medium text-slate-900">{user.name}</div>
                <div className="text-xs text-gray-500">{user.role}</div>
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="ghost" 
                    className="relative h-10 w-10 rounded-full hover:bg-gray-100 transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                    aria-label={`User menu for ${user.name}`}
                    aria-expanded="false"
                    aria-haspopup="true"
                  >
                    <Avatar className="h-10 w-10 border-2 border-blue-200 hover:border-blue-400 transition-colors duration-200">
                      <AvatarImage src={user.avatar} alt={`${user.name}'s profile picture`} />
                      <AvatarFallback className="bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold">
                        {user.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent 
                  className="w-56 bg-white border border-gray-200 shadow-lg" 
                  align="end"
                  forceMount
                  role="menu"
                  aria-label="User account menu"
                >
                  <DropdownMenuLabel className="text-slate-900">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium">{user.name}</p>
                      <p className="text-xs text-gray-500">{user.email}</p>
                      <p className="text-xs text-blue-600 font-medium">{user.role}</p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-gray-200" />
                  <DropdownMenuItem 
                    className="text-gray-700 hover:text-slate-900 hover:bg-gray-50 cursor-pointer focus:bg-gray-50 focus:text-slate-900"
                    role="menuitem"
                  >
                    <User className="mr-2 h-4 w-4" aria-hidden="true" />
                    <span>Profile</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    className="text-gray-700 hover:text-slate-900 hover:bg-gray-50 cursor-pointer focus:bg-gray-50 focus:text-slate-900"
                    role="menuitem"
                  >
                    <Settings className="mr-2 h-4 w-4" aria-hidden="true" />
                    <span>Settings</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    className="md:hidden text-gray-700 hover:text-slate-900 hover:bg-gray-50 cursor-pointer focus:bg-gray-50 focus:text-slate-900"
                    role="menuitem"
                  >
                    <Bell className="mr-2 h-4 w-4" aria-hidden="true" />
                    <span>Notifications</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-gray-200" />
                  <DropdownMenuItem 
                    className="text-red-600 hover:text-red-700 hover:bg-red-50 cursor-pointer focus:bg-red-50 focus:text-red-700" 
                    onClick={handleLogout}
                    role="menuitem"
                    aria-label="Sign out of your account"
                  >
                    <LogOut className="mr-2 h-4 w-4" aria-hidden="true" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden pb-4">
          <nav 
            className="flex space-x-2 overflow-x-auto" 
            role="navigation" 
            aria-label="Mobile navigation"
          >
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`px-3 py-1.5 rounded-md font-medium text-xs whitespace-nowrap transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${
                  item.active
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:text-slate-900 hover:bg-gray-100'
                }`}
                aria-current={item.active ? 'page' : undefined}
                aria-label={`${item.label} ${item.active ? '(current page)' : ''}`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;