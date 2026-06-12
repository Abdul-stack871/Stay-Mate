import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, LogOut, User, Home, Map, MessageSquare, Heart, Settings, PlusCircle, Compass, PieChart, Users } from 'lucide-react';
import ThemeToggle from './ThemeToggle';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('role'); // STUDENT, OWNER, ADMIN
  const userName = localStorage.getItem('name');

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
    setIsOpen(false);
  };

  const isActive = (path) => location.pathname === path;
  
  const linkClass = (path) => `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
    isActive(path)
      ? 'bg-primary-50 text-primary-600 dark:bg-primary-950/50 dark:text-primary-400'
      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-900/50'
  }`;

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 font-bold text-xl text-primary-600 dark:text-primary-400">
              <span className="text-2xl">🏠</span>
              <span>StayMate</span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-4">
            <Link to="/" className={linkClass('/')}>Home</Link>
            
            {token ? (
              <>
                {userRole === 'STUDENT' && (
                  <>
                    <Link to="/student-dashboard" className={linkClass('/student-dashboard')}>Dashboard</Link>
                    <Link to="/search" className={linkClass('/search')}>Find Accommodation</Link>
                    <Link to="/community" className={linkClass('/community')}>Community</Link>
                    <Link to="/chat" className={linkClass('/chat')}>Messages</Link>
                    <Link to="/wishlist" className={linkClass('/wishlist')}>Wishlist</Link>
                  </>
                )}

                {userRole === 'OWNER' && (
                  <>
                    <Link to="/owner-dashboard" className={linkClass('/owner-dashboard')}>Owner Hub</Link>
                    <Link to="/chat" className={linkClass('/chat')}>Messages</Link>
                  </>
                )}

                {userRole === 'ADMIN' && (
                  <>
                    <Link to="/admin-dashboard" className={linkClass('/admin-dashboard')}>Admin Panel</Link>
                  </>
                )}
              </>
            ) : (
              <Link to="/search" className={linkClass('/search')}>Browse Rooms</Link>
            )}

            <div className="h-6 w-[1px] bg-slate-200 dark:bg-slate-800" />
            
            <ThemeToggle />

            {token ? (
              <div className="flex items-center gap-3">
                <div className="flex flex-col text-right">
                  <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">{userName}</span>
                  <span className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-bold">{userRole}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
                  title="Logout"
                >
                  <LogOut size={18} />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 dark:bg-primary-500 dark:hover:bg-primary-600 rounded-lg transition-colors shadow-sm"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center gap-2">
            <ThemeToggle />
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              {isOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-3 space-y-1">
          <Link to="/" onClick={() => setIsOpen(false)} className={linkClass('/')}>Home</Link>
          
          {token ? (
            <>
              {userRole === 'STUDENT' && (
                <>
                  <Link to="/student-dashboard" onClick={() => setIsOpen(false)} className={linkClass('/student-dashboard')}>Dashboard</Link>
                  <Link to="/search" onClick={() => setIsOpen(false)} className={linkClass('/search')}>Find Accommodation</Link>
                  <Link to="/community" onClick={() => setIsOpen(false)} className={linkClass('/community')}>Community</Link>
                  <Link to="/chat" onClick={() => setIsOpen(false)} className={linkClass('/chat')}>Messages</Link>
                  <Link to="/wishlist" onClick={() => setIsOpen(false)} className={linkClass('/wishlist')}>Wishlist</Link>
                </>
              )}

              {userRole === 'OWNER' && (
                <>
                  <Link to="/owner-dashboard" onClick={() => setIsOpen(false)} className={linkClass('/owner-dashboard')}>Owner Hub</Link>
                  <Link to="/chat" onClick={() => setIsOpen(false)} className={linkClass('/chat')}>Messages</Link>
                </>
              )}

              {userRole === 'ADMIN' && (
                <>
                  <Link to="/admin-dashboard" onClick={() => setIsOpen(false)} className={linkClass('/admin-dashboard')}>Admin Panel</Link>
                </>
              )}

              <hr className="my-2 border-slate-100 dark:border-slate-800" />
              <div className="flex items-center justify-between px-3 py-2">
                <div className="flex flex-col">
                  <span className="text-sm font-semibold">{userName}</span>
                  <span className="text-[10px] text-slate-500 uppercase font-bold">{userRole}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 px-3 py-1.5 rounded-lg transition-colors"
                >
                  <LogOut size={16} /> Logout
                </button>
              </div>
            </>
          ) : (
            <div className="pt-2 flex flex-col gap-2">
              <Link to="/search" onClick={() => setIsOpen(false)} className={linkClass('/search')}>Browse Rooms</Link>
              <Link
                to="/login"
                onClick={() => setIsOpen(false)}
                className="w-full text-center py-2 text-sm font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                Log In
              </Link>
              <Link
                to="/register"
                onClick={() => setIsOpen(false)}
                className="w-full text-center py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 dark:bg-primary-500 dark:hover:bg-primary-600 transition-colors shadow-sm"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
