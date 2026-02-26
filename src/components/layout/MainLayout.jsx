import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import AppleGradeNavigation from '../navigation/AppleGradeNavigation';
import StickyHeader from './StickyHeader';

const MainLayout = ({ children }) => {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Handle responsive behavior
  useEffect(() => {
    const checkIsMobile = () => {
      const mobile = window.innerWidth < 1024; // lg breakpoint
      setIsMobile(mobile);
      if (!mobile) {
        setSidebarOpen(true); // Always open on desktop
      } else {
        setSidebarOpen(false); // Closed by default on mobile
      }
    };

    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);
    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);

  if (!user) return null;

  return (
    <div 
      className="min-h-screen transition-colors duration-200" 
      style={{ backgroundColor: 'var(--daakyi-background)' }}
    >
      {/* Apple-Grade Sidebar Navigation */}
      <AppleGradeNavigation 
        isOpen={sidebarOpen} 
        setIsOpen={setSidebarOpen}
        isMobile={isMobile}
      />

      {/* Main Content Area - Apple-inspired responsive design */}
      <div className={`flex flex-col min-w-0 transition-all duration-300 ease-in-out ${
        isMobile 
          ? 'ml-0' 
          : 'ml-80'
      }`}>
        {/* Mobile Header with hamburger toggle */}
        {isMobile && (
          <header 
            className="daakyi-mobile-safe-top bg-white shadow-sm border-b sticky top-0 z-40"
            style={{ 
              backgroundColor: 'var(--daakyi-background-card)',
              borderColor: 'var(--daakyi-border)'
            }}
          >
            <div className="flex items-center justify-between px-4 py-3">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="daakyi-touch-target daakyi-mobile-haptic p-2 rounded-lg transition-colors duration-200"
                style={{ color: 'var(--daakyi-text-secondary)' }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--daakyi-background-alt)'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                aria-label="Toggle navigation menu"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              
              <div className="flex items-center">
                <img 
                  src="/daakyi-compaas-logo.png" 
                  alt="DAAKYI CompaaS" 
                  className="h-8 w-auto object-contain"
                  style={{ maxHeight: '32px' }}
                />
              </div>
              
              <div className="daakyi-touch-target"></div> {/* Spacer for balance */}
            </div>
          </header>
        )}

        {/* Sticky Header for desktop */}
        {!isMobile && (
          <StickyHeader 
            onSidebarToggle={() => setSidebarOpen(!sidebarOpen)}
            isMobile={isMobile}
          />
        )}

        {/* Main Content with mobile-optimized spacing */}
        <main 
          className={`flex-1 overflow-auto ${isMobile ? 'daakyi-mobile-safe-bottom' : ''}`}
          id="main-content"
          role="main"
          tabIndex="-1"
          style={{ 
            backgroundColor: 'var(--daakyi-background)',
            color: 'var(--daakyi-text)'
          }}
        >
          {/* Enhanced Skip Links with mobile support */}
          <a 
            href="#main-content" 
            className="skip-link daakyi-touch-target"
            style={{
              backgroundColor: 'var(--daakyi-primary)',
              color: 'white',
              position: 'absolute',
              left: '-9999px',
              zIndex: '9999'
            }}
            onFocus={(e) => {
              e.currentTarget.style.left = '10px';
              e.currentTarget.style.top = '10px';
            }}
            onBlur={(e) => {
              e.currentTarget.style.left = '-9999px';
            }}
          >
            Skip to main content
          </a>
          <a 
            href="#navigation" 
            className="skip-link daakyi-touch-target"
            style={{
              backgroundColor: 'var(--daakyi-primary)',
              color: 'white',
              position: 'absolute',
              left: '-9999px',
              zIndex: '9999'
            }}
            onFocus={(e) => {
              e.currentTarget.style.left = '170px';
              e.currentTarget.style.top = '10px';
            }}
            onBlur={(e) => {
              e.currentTarget.style.left = '-9999px';
            }}
          >
            Skip to navigation
          </a>
          
          {/* Content Wrapper with mobile-first spacing */}
          <div className={`min-h-full ${isMobile ? 'daakyi-mobile-section' : ''}`}>
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Navigation Overlay */}
      {isMobile && sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}
    </div>
  );
};

export default MainLayout;