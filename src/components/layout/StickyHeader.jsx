import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import NotificationsPanel from '../notifications/NotificationsPanel';
import DiscussionsDropdown from '../discussions/DiscussionsDropdown';
import GlobalSearchEngine from '../search/GlobalSearchEngine';
import BreadcrumbNavigation from './BreadcrumbNavigation';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { 
  LogOut, 
  User, 
  Settings, 
  Bell,
  Menu,
  Search,
  Command,
  UserPlus
} from 'lucide-react';

const StickyHeader = ({ onSidebarToggle, isMobile }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  
  // Track scroll position for glass morphism effect
  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY > 10;
      setIsScrolled(scrolled);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  
  // Get current page title for context
  const getPageTitle = () => {
    const path = location.pathname;
    const params = new URLSearchParams(location.search);
    const tab = params.get('tab');
    
    if (path.startsWith('/audit-readiness')) {
      if (tab) {
        const titles = {
          'overview': 'Audit Readiness Overview',
          'timeline': 'Timeline & Milestones',
          'gap-analysis': 'Gap Analysis',
          'enhanced-ai': 'AI Analytics Dashboard',
          'recommendations': 'AI Recommendations',
          'remediation-tasks': 'Remediation Task Dashboard',
          'gap-tracker': 'GAP-ID Linked Tracker',
          'assignment-manager': 'Team Assignment Manager',
          'live-status': 'Live Status Dashboard',
          'escalation-manager': 'Escalation Management',
          'remediation-analytics': 'Remediation Analytics',
          'executive-summary': 'Executive Summary Dashboard',
          'scorecards': 'Compliance Scorecards',
          'export-interface': 'Export Center'
        };
        return titles[tab] || 'Audit Readiness';
      }
      return 'Audit Readiness Tracker';
    } else if (path.startsWith('/assessments')) {
      return path.includes('/new') ? 'Create New Assessment' : 'Assessment Management';
    } else if (path.startsWith('/evidence')) {
      return path.includes('/upload') ? 'Evidence Upload' : 'Evidence Management';
    } else if (path.startsWith('/remediation')) {
      return 'Remediation Tracker';
    } else if (path.startsWith('/analytics')) {
      return 'Advanced Analytics';
    } else if (path.startsWith('/reports')) {
      return 'Report Builder';
    } else if (path.startsWith('/framework')) {
      return 'Framework Management';
    }
    return 'Dashboard';
  };
  
  const handleLogout = () => {
    logout();
  };
  
  return (
    <header 
      className={`sticky top-0 z-40 w-full border-b transition-all duration-300 ${
        isScrolled 
          ? 'bg-white/80 backdrop-blur-xl border-gray-200/50 shadow-sm' 
          : 'bg-white border-gray-200'
      }`}
      role="banner"
    >
      <div className="flex h-14 items-center justify-between px-4">
        {/* Left Section: Mobile Menu + Breadcrumbs + Page Context */}
        <div className="flex items-center space-x-4 flex-1 min-w-0">
          {/* Mobile Menu Button */}
          {isMobile && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onSidebarToggle}
              className="lg:hidden p-2 hover:bg-gray-100/80 rounded-lg transition-colors duration-150"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4 text-gray-600" />
            </Button>
          )}
          
          {/* Page Context */}
          <div className="flex items-center space-x-3 min-w-0">
            <div className="hidden sm:block">
              <h1 className="text-sm font-semibold text-gray-900 truncate">
                {getPageTitle()}
              </h1>
            </div>
            
            {/* Breadcrumb Navigation */}
            <div className="hidden md:block">
              <BreadcrumbNavigation />
            </div>
          </div>
        </div>
        
        {/* Center Section: Global Search Engine */}
        <div className="hidden lg:flex items-center justify-center px-4">
          <GlobalSearchEngine />
        </div>
        
        {/* Right Section: Notifications + Discussions + User Menu */}
        <div className="flex items-center space-x-3">
          {/* Interactive Notifications Panel */}
          <div className="relative">
            <NotificationsPanel />
          </div>
          
          {/* Discussions Dropdown */}
          <div className="hidden sm:block">
            <DiscussionsDropdown />
          </div>
          
          {/* User Profile Menu */}
          <div className="flex items-center">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  className="relative h-8 w-8 rounded-full hover:bg-gray-100/80 transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-1"
                  aria-label={`User menu for ${user?.name}`}
                >
                  <Avatar className="h-8 w-8 border-2 border-purple-200 hover:border-purple-300 transition-colors duration-150">
                    <AvatarImage src={user?.avatar} alt={`${user?.name}'s profile`} />
                    <AvatarFallback className="bg-gradient-to-br from-purple-600 to-purple-700 text-white font-medium text-xs">
                      {user?.name?.split(' ').map(n => n[0]).join('') || 'DA'}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent 
                className="w-56 bg-white/95 backdrop-blur-sm border border-gray-200/50 shadow-lg rounded-xl" 
                align="end"
                forceMount
              >
                <DropdownMenuLabel className="text-gray-900 pb-2">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{user?.name}</p>
                    <p className="text-xs text-gray-500 leading-none">{user?.email}</p>
                    <Badge className="bg-purple-100 text-purple-700 text-xs w-fit mt-1">
                      {user?.role}
                    </Badge>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-gray-200/50" />
                
                <DropdownMenuItem className="text-gray-700 hover:text-gray-900 hover:bg-gray-50/80 cursor-pointer rounded-lg mx-1">
                  <User className="mr-2 h-3 w-3" />
                  <span className="text-sm">Profile Settings</span>
                </DropdownMenuItem>
                
                <DropdownMenuItem className="text-gray-700 hover:text-gray-900 hover:bg-gray-50/80 cursor-pointer rounded-lg mx-1">
                  <Settings className="mr-2 h-3 w-3" />
                  <span className="text-sm">Preferences</span>
                </DropdownMenuItem>
                
                {/* Admin-only Create User option */}
                {(user?.role === 'admin' || user?.role === 'Admin') && (
                  <>
                    <DropdownMenuSeparator className="bg-gray-200/50" />
                    <DropdownMenuItem
                      className="text-purple-600 hover:text-purple-700 hover:bg-purple-50/80 cursor-pointer rounded-lg mx-1"
                      onClick={() => navigate('/dashboard?admin_create=1')}
                    >
                      <UserPlus className="mr-2 h-3 w-3" />
                      <span className="text-sm">Create New User</span>
                    </DropdownMenuItem>
                  </>
                )}
                
                {/* Mobile-only Discussions access */}
                <DropdownMenuItem className="sm:hidden text-gray-700 hover:text-gray-900 hover:bg-gray-50/80 cursor-pointer rounded-lg mx-1">
                  <Bell className="mr-2 h-3 w-3" />
                  <span className="text-sm">Discussions</span>
                </DropdownMenuItem>
                
                <DropdownMenuSeparator className="bg-gray-200/50" />
                
                <DropdownMenuItem 
                  className="text-red-600 hover:text-red-700 hover:bg-red-50/80 cursor-pointer rounded-lg mx-1" 
                  onClick={handleLogout}
                >
                  <LogOut className="mr-2 h-3 w-3" />
                  <span className="text-sm">Sign Out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
      
      {/* Mobile Breadcrumbs */}
      <div className="md:hidden px-4 pb-2 border-t border-gray-100">
        <BreadcrumbNavigation />
      </div>
    </header>
  );
};

export default StickyHeader;