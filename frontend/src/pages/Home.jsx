import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Shield, Users, MapPin, Sparkles, Building, Key } from 'lucide-react';

export default function Home() {
  const [location, setLocation] = useState('');
  const [budget, setBudget] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    let query = [];
    if (location) query.push(`location=${encodeURIComponent(location)}`);
    if (budget) query.push(`budget=${budget}`);
    const path = `/search${query.length > 0 ? '?' + query.join('&') : ''}`;
    navigate(path);
  };

  return (
    <div className="page-enter min-h-screen flex flex-col justify-between">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-28 bg-gradient-to-b from-primary-50/50 via-white to-transparent dark:from-slate-900/30 dark:via-slate-950 dark:to-transparent">
        {/* Glow Effects */}
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-primary-200/40 dark:bg-primary-900/10 blur-[120px] rounded-full -z-10" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[400px] h-[400px] bg-indigo-200/30 dark:bg-indigo-900/10 blur-[100px] rounded-full -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary-100/60 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300 mb-6">
            <Sparkles size={12} className="animate-pulse" /> Zero Brokerage Accommodation
          </div>

          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white max-w-4xl mx-auto leading-tight md:leading-none">
            Find Your Perfect Stay.<br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary-500 to-indigo-600 dark:from-primary-400 dark:to-indigo-400">
              Meet Your Ideal Roommate.
            </span>
          </h1>

          <p className="mt-6 text-lg text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">
            StayMate helps college students, interns, and working bachelors locate verified properties near campus on a live map and match with compatible housemates.
          </p>

          {/* Quick Search Card */}
          <form 
            onSubmit={handleSearch} 
            className="mt-10 max-w-3xl mx-auto p-4 rounded-2xl bg-white dark:bg-slate-900 shadow-xl border border-slate-100 dark:border-slate-800 flex flex-col md:flex-row gap-3 items-center"
          >
            <div className="relative w-full flex-grow">
              <MapPin className="absolute left-3.5 top-3.5 text-slate-400 dark:text-slate-500" size={18} />
              <input
                type="text"
                placeholder="Enter college or area (e.g. Peelamedu, PSG CAS, Eachanari)..."
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 transition-shadow dark:text-white"
              />
            </div>
            
            <div className="relative w-full md:w-48">
              <input
                type="number"
                placeholder="Max budget (₹)"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 transition-shadow dark:text-white"
              />
            </div>

            <button
              type="submit"
              className="w-full md:w-auto px-6 py-3 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-medium text-sm flex items-center justify-center gap-2 transition-all shadow-md shadow-primary-500/10 hover:shadow-primary-500/20"
            >
              <Search size={16} /> Search
            </button>
          </form>
        </div>
      </section>

      {/* Trust Metrics */}
      <section className="py-12 bg-slate-50 dark:bg-slate-900/50 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-primary-500/10 text-primary-500 flex items-center justify-center mx-auto mb-4">
                <Shield size={24} />
              </div>
              <h3 className="text-xl font-bold dark:text-white">100% Verified Owners</h3>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                We confirm property registries and check hosts to prevent listing scams. Look for the Verified Badge.
              </p>
            </div>

            <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center mx-auto mb-4">
                <Users size={24} />
              </div>
              <h3 className="text-xl font-bold dark:text-white">Compatibility Matching</h3>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Filter prospective housemates based on food preferences, study hours, habits, and languages.
              </p>
            </div>

            <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto mb-4">
                <Building size={24} />
              </div>
              <h3 className="text-xl font-bold dark:text-white">Zero Broker Commission</h3>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                StayMate is built direct. Connect over local chat, schedule visits, and save money by omitting intermediaries.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Role Highlight (Student vs Owner) */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-primary-500">For College Students</span>
            <h2 className="text-3xl font-extrabold mt-2 dark:text-white">Discover verified rooms and find companion mates</h2>
            <p className="mt-4 text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
              Skip brokers and find budget-friendly rooms near your college. Calculate your monthly commute + food expenses with our calculator, ask our Gemini AI assistant for accommodation matches, and review community discussion boards to see what other students say about the local area.
            </p>
            <ul className="mt-6 space-y-3">
              <li className="flex items-center gap-2.5 text-sm text-slate-600 dark:text-slate-300">
                <span className="w-1.5 h-1.5 rounded-full bg-primary-500" /> Interactive Leaflet.js map with markers
              </li>
              <li className="flex items-center gap-2.5 text-sm text-slate-600 dark:text-slate-300">
                <span className="w-1.5 h-1.5 rounded-full bg-primary-500" /> Neighborhood safety scores computed by students
              </li>
              <li className="flex items-center gap-2.5 text-sm text-slate-600 dark:text-slate-300">
                <span className="w-1.5 h-1.5 rounded-full bg-primary-500" /> Chat directly with property owners safely
              </li>
            </ul>
          </div>

          <div className="p-8 rounded-3xl bg-slate-900 text-white relative overflow-hidden shadow-xl">
            <div className="absolute top-[-20%] right-[-20%] w-[250px] h-[250px] bg-primary-500/20 blur-[50px] rounded-full" />
            <span className="text-xs font-bold uppercase tracking-wider text-primary-400">For Accommodation Hosts</span>
            <h2 className="text-3xl font-extrabold mt-2">Manage your listings, occupancy, and analytics</h2>
            <p className="mt-4 text-slate-400 text-sm leading-relaxed">
              List individual rooms, PGs, or complete apartments. Upload media photos/videos for virtual tours, toggle availability calendars (Available/Occupied), and track viewer analytics on your host dashboard.
            </p>
            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-slate-800 pt-6">
              <div>
                <span className="block text-2xl font-bold text-primary-400">0%</span>
                <span className="text-slate-500 text-[10px] uppercase font-bold">Commission fee</span>
              </div>
              <div>
                <span className="block text-2xl font-bold text-primary-400">Quick</span>
                <span className="text-slate-500 text-[10px] uppercase font-bold">Listing approval</span>
              </div>
              <div>
                <span className="block text-2xl font-bold text-primary-400">Direct</span>
                <span className="text-slate-500 text-[10px] uppercase font-bold">Student chats</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
