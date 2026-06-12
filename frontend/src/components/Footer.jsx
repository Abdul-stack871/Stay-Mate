import React from 'react';

export default function Footer() {
  return (
    <footer className="w-full border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-8 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo Brand */}
          <div className="md:col-span-2">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <span>🏠</span> StayMate
            </h3>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 max-w-sm">
              Discover verified student housing, coordinate directly with property owners, and search for compatible roommates near your college. Zero brokers, zero hassle.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">Hubs</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-500 dark:text-slate-400">
              <li><a href="/search?location=Peelamedu" className="hover:text-primary-500 transition-colors">Peelamedu (PSG Area)</a></li>
              <li><a href="/search?location=Eachanari" className="hover:text-primary-500 transition-colors">Eachanari (Karpagam Area)</a></li>
              <li><a href="/search?location=Navavoor" className="hover:text-primary-500 transition-colors">Navavoor (Anna Univ)</a></li>
            </ul>
          </div>

          {/* Features */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">Features</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-500 dark:text-slate-400">
              <li>Live Map Search</li>
              <li>Roommate Finder</li>
              <li>Student Discussions</li>
              <li>Gemini AI Rental Advisor</li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-slate-100 dark:border-slate-900 flex flex-col md:flex-row items-center justify-between text-xs text-slate-400 dark:text-slate-600">
          <p>© {new Date().getFullYear()} StayMate. Built for students, by students.</p>
          <p className="mt-2 md:mt-0 flex gap-4">
            <span className="hover:text-slate-500 cursor-pointer">Privacy Policy</span>
            <span>•</span>
            <span className="hover:text-slate-500 cursor-pointer">Terms of Service</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
