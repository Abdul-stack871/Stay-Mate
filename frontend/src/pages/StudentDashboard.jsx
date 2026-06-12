import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Send, MapPin, Search, DollarSign, Plus, Eye, Trash2, Shield, Calendar, Users, HelpCircle, MessageSquare, Heart } from 'lucide-react';
import { propertiesAPI, roommatesAPI, aiAPI, wishlistAPI } from '../services/api';
import { Link, useNavigate } from 'react-router-dom';

export default function StudentDashboard() {
  const [activeTab, setActiveTab] = useState('overview'); // overview, budget, roommates
  const navigate = useNavigate();

  // AI Assistant States
  const [aiQuery, setAiQuery] = useState('');
  const [aiHistory, setAiHistory] = useState([
    { role: 'assistant', text: "Hey! I'm your StayMate assistant. Ask me to recommend rooms, estimate monthly expenses, or suggest locations around PSG Tech or Anna University!" }
  ]);
  const [aiLoading, setAiLoading] = useState(false);
  const chatBottomRef = useRef(null);

  // Budget Calculator States
  const [expenses, setExpenses] = useState({
    rent: 4500,
    food: 2500,
    travel: 1000,
    internet: 400,
    other: 1000
  });

  // Roommates finder States
  const [roommateRequests, setRoommateRequests] = useState([]);
  const [showRoommateModal, setShowRoommateModal] = useState(false);
  const [newRequest, setNewRequest] = useState({
    preferredLocation: '',
    budget: '',
    foodPreference: 'Veg',
    smokingPreference: 'Non-Smoking',
    language: 'Tamil, English',
    gender: 'Male',
    description: ''
  });

  // Properties list for recommendations
  const [recommendations, setRecommendations] = useState([]);
  const [wishlist, setWishlist] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [aiHistory]);

  const fetchDashboardData = async () => {
    try {
      const propertiesRes = await propertiesAPI.getAll();
      setRecommendations(propertiesRes.data.slice(0, 3)); // show first 3

      const roommatesRes = await roommatesAPI.getAll();
      setRoommateRequests(roommatesRes.data);

      const wishlistRes = await wishlistAPI.get();
      setWishlist(wishlistRes.data);
    } catch (err) {
      console.error("Error loading dashboard data", err);
    }
  };

  // AI assistant submit
  const handleAiSubmit = async (e) => {
    e.preventDefault();
    if (!aiQuery.trim()) return;

    const userMessage = aiQuery;
    setAiHistory(prev => [...prev, { role: 'user', text: userMessage }]);
    setAiQuery('');
    setAiLoading(true);

    try {
      const res = await aiAPI.ask(userMessage);
      setAiHistory(prev => [...prev, { role: 'assistant', text: res.data.reply }]);
    } catch (err) {
      setAiHistory(prev => [...prev, { role: 'assistant', text: "Sorry, I am facing trouble connecting to the AI brain. Let me check my servers!" }]);
    } finally {
      setAiLoading(false);
    }
  };

  // Add roommate ad submit
  const handleRoommateSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await roommatesAPI.create({
        ...newRequest,
        budget: parseFloat(newRequest.budget)
      });
      setRoommateRequests(prev => [res.data, ...prev]);
      setShowRoommateModal(false);
      setNewRequest({
        preferredLocation: '',
        budget: '',
        foodPreference: 'Veg',
        smokingPreference: 'Non-Smoking',
        language: 'Tamil, English',
        gender: 'Male',
        description: ''
      });
    } catch (err) {
      alert(err.response?.data || 'Failed to submit roommate request.');
    }
  };

  // Delete roommate ad
  const handleRoommateDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this post?")) return;
    try {
      await roommatesAPI.delete(id);
      setRoommateRequests(prev => prev.filter(r => r.id !== id));
    } catch (err) {
      alert("Failed to delete ad.");
    }
  };

  // Budget calculations
  const monthlyTotal = Object.values(expenses).reduce((a, b) => a + b, 0);
  const annualTotal = monthlyTotal * 12;

  const currentUserId = parseInt(localStorage.getItem('userId'));

  return (
    <div className="page-enter max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome Message */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200 dark:border-slate-800 pb-6 mb-8">
        <div>
          <h1 className="text-3xl font-bold dark:text-white">Student Dashboard</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage listings, expenses, find roommate ads, and consult the AI assistant.
          </p>
        </div>
        
        {/* Navigation Tabs */}
        <div className="flex gap-2 p-1.5 bg-slate-100 dark:bg-slate-900 rounded-xl">
          {['overview', 'budget', 'roommates'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider rounded-lg transition-all ${
                activeTab === tab
                  ? 'bg-white dark:bg-slate-800 shadow text-primary-600 dark:text-primary-400'
                  : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* TAB CONTENTS */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Area: Recommendations and Wishlist */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Recommendations */}
            <div>
              <h2 className="text-xl font-bold mb-4 dark:text-white flex items-center gap-2">
                <span>🌟</span> Recommended Near Your Location
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {recommendations.length > 0 ? (
                  recommendations.map(p => (
                    <div key={p.id} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col justify-between">
                      <div className="relative h-44 bg-slate-100 dark:bg-slate-800">
                        {p.images && p.images.length > 0 ? (
                          <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-4xl">🏠</div>
                        )}
                        <span className="absolute top-3 left-3 bg-white/90 dark:bg-slate-900/90 text-primary-600 dark:text-primary-400 px-2.5 py-1 rounded-full text-xs font-bold shadow-sm">
                          {p.type}
                        </span>
                      </div>
                      
                      <div className="p-4 flex-grow flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between">
                            <h3 className="font-bold text-sm text-slate-900 dark:text-white truncate max-w-[70%]">{p.name}</h3>
                            {p.owner?.isVerified && (
                              <span className="flex items-center gap-1 bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400 px-2 py-0.5 rounded text-[10px] font-bold">
                                <Shield size={10} /> Verified
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 flex items-center gap-1 truncate">
                            <MapPin size={12} /> {p.address}
                          </p>
                        </div>
                        
                        <div className="mt-4 pt-4 border-t border-slate-50 dark:border-slate-800/50 flex items-center justify-between">
                          <div>
                            <span className="text-xs text-slate-400 dark:text-slate-500">Rent</span>
                            <span className="block font-extrabold text-sm text-slate-900 dark:text-white">₹{p.rentAmount}/mo</span>
                          </div>
                          <Link
                            to={`/properties/${p.id}`}
                            className="px-3 py-1.5 text-xs font-medium bg-primary-50 text-primary-600 hover:bg-primary-100 dark:bg-primary-950/40 dark:text-primary-400 dark:hover:bg-primary-950/60 rounded-lg transition-colors"
                          >
                            View Details
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400">Loading recommendations...</p>
                )}
              </div>
            </div>

            {/* Wishlist Preview */}
            <div>
              <h2 className="text-xl font-bold mb-4 dark:text-white flex items-center gap-2">
                <span>❤️</span> Saved Listings ({wishlist.length})
              </h2>
              {wishlist.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {wishlist.map(p => (
                    <div key={p.id} className="rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex gap-4 items-center">
                      <div className="w-16 h-16 rounded-lg bg-slate-100 overflow-hidden shrink-0">
                        {p.images && p.images.length > 0 ? (
                          <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xl">🏠</div>
                        )}
                      </div>
                      <div className="flex-grow min-w-0">
                        <h4 className="font-bold text-xs truncate text-slate-900 dark:text-white">{p.name}</h4>
                        <p className="text-[10px] text-slate-400 mt-0.5">₹{p.rentAmount}/month</p>
                        <Link to={`/properties/${p.id}`} className="text-[10px] text-primary-500 hover:underline mt-1 block">
                          View details
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-center text-slate-400">
                  <Heart className="mx-auto mb-2 opacity-50" size={24} />
                  <p className="text-xs">Your wishlist is empty. Save listings while browsing rooms.</p>
                </div>
              )}
            </div>
          </div>

          {/* AI Rental Assistant Chat Panel */}
          <div className="lg:col-span-1 border border-slate-200 dark:border-slate-800 rounded-3xl bg-white dark:bg-slate-900 shadow-sm flex flex-col h-[520px]">
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-t-3xl flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary-500/10 text-primary-500 flex items-center justify-center">
                <Sparkles size={16} />
              </div>
              <div>
                <h3 className="font-bold text-sm dark:text-white">AI Rental Advisor</h3>
                <span className="text-[10px] text-emerald-500 font-semibold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" /> Online (Gemini Powered)
                </span>
              </div>
            </div>

            {/* Chat Messages */}
            <div className="flex-grow p-4 overflow-y-auto space-y-3 text-xs leading-relaxed">
              {aiHistory.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`p-3 rounded-2xl max-w-[85%] whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-primary-600 text-white rounded-br-none'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-none border border-slate-200/50 dark:border-slate-700/50'
                  }`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {aiLoading && (
                <div className="flex justify-start">
                  <div className="p-3 bg-slate-100 dark:bg-slate-800 text-slate-400 rounded-2xl rounded-bl-none flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:0.2s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              )}
              <div ref={chatBottomRef} />
            </div>

            {/* Chat Input */}
            <form onSubmit={handleAiSubmit} className="p-3 border-t border-slate-100 dark:border-slate-800 flex gap-2">
              <input
                type="text"
                placeholder="Ask about cheap rooms, expenses..."
                value={aiQuery}
                onChange={(e) => setAiQuery(e.target.value)}
                className="flex-grow px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none dark:text-white"
              />
              <button
                type="submit"
                className="p-2 bg-primary-600 hover:bg-primary-700 text-white rounded-xl transition-all"
              >
                <Send size={14} />
              </button>
            </form>
          </div>
        </div>
      )}

      {activeTab === 'budget' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form */}
          <div className="lg:col-span-1 p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl">
            <h3 className="text-lg font-bold mb-4 dark:text-white flex items-center gap-2">
              <DollarSign size={18} className="text-primary-500" /> Expense Tracker
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">Input estimated monthly expenses to see your student financial summary.</p>
            
            <div className="space-y-4">
              {Object.keys(expenses).map((key) => (
                <div key={key}>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5 capitalize">{key} Cost (₹)</label>
                  <input
                    type="number"
                    value={expenses[key]}
                    onChange={(e) => setExpenses({ ...expenses, [key]: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Budget Reports */}
          <div className="lg:col-span-2 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-6 rounded-3xl bg-primary-600 text-white shadow-md">
                <span className="text-xs font-bold uppercase tracking-wider opacity-80">Total Monthly Cost</span>
                <span className="block text-4xl font-extrabold mt-2">₹{monthlyTotal.toLocaleString('en-IN')}</span>
                <p className="text-xs opacity-75 mt-3">Calculated sum of housing, food, internet and transit.</p>
              </div>

              <div className="p-6 rounded-3xl bg-slate-900 text-white shadow-md">
                <span className="text-xs font-bold uppercase tracking-wider opacity-80">Projected Annual Cost</span>
                <span className="block text-4xl font-extrabold mt-2 text-primary-400">₹{annualTotal.toLocaleString('en-IN')}</span>
                <p className="text-xs opacity-75 mt-3">Estimated yearly off-campus accommodation budget.</p>
              </div>
            </div>

            {/* Visual breakdown bars */}
            <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl">
              <h4 className="font-bold text-sm mb-4 dark:text-white">Expense Distribution Breakdown</h4>
              <div className="space-y-4">
                {Object.keys(expenses).map((key) => {
                  const percentage = monthlyTotal > 0 ? ((expenses[key] / monthlyTotal) * 100).toFixed(1) : 0;
                  return (
                    <div key={key} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                        <span className="capitalize">{key}</span>
                        <span>₹{expenses[key]} ({percentage}%)</span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary-500 transition-all duration-500"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'roommates' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold dark:text-white flex items-center gap-2">
              <span>🤝</span> Active Roommate Requests
            </h2>
            <button
              onClick={() => setShowRoommateModal(true)}
              className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow"
            >
              <Plus size={14} /> Create Roommate Request
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {roommateRequests.map(r => (
              <div key={r.id} className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex gap-3 items-center">
                      <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-slate-700 dark:text-slate-300">
                        {r.student?.name?.charAt(0)}
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-slate-900 dark:text-white">{r.student?.name}</h4>
                        <span className="text-[10px] text-slate-400 flex items-center gap-0.5 mt-0.5">
                          <MapPin size={10} /> Preferred: <span className="font-semibold">{r.preferredLocation}</span>
                        </span>
                      </div>
                    </div>
                    {r.student?.id === currentUserId && (
                      <button
                        onClick={() => handleRoommateDelete(r.id)}
                        className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
                        title="Remove Request"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>

                  <p className="mt-4 text-xs text-slate-600 dark:text-slate-300 leading-relaxed italic">
                    "{r.description}"
                  </p>

                  <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-2">
                    <div className="bg-slate-50 dark:bg-slate-950 p-2 rounded-xl text-center">
                      <span className="block text-[9px] text-slate-400 font-bold uppercase">Budget</span>
                      <span className="text-xs font-bold text-primary-500">₹{r.budget}/mo</span>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-950 p-2 rounded-xl text-center">
                      <span className="block text-[9px] text-slate-400 font-bold uppercase">Food Pref</span>
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{r.foodPreference}</span>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-950 p-2 rounded-xl text-center col-span-2 md:col-span-1">
                      <span className="block text-[9px] text-slate-400 font-bold uppercase">Smoking Pref</span>
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-300 truncate block">{r.smokingPreference}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-50 dark:border-slate-800/50 flex items-center justify-between text-[10px] text-slate-400">
                  <span>Languages: <span className="font-semibold text-slate-600 dark:text-slate-300">{r.language}</span></span>
                  {r.student?.id !== currentUserId && (
                    <button
                      onClick={() => navigate(`/chat?partnerId=${r.student?.id}`)}
                      className="flex items-center gap-1 bg-primary-50 hover:bg-primary-100 text-primary-600 dark:bg-primary-950/40 dark:text-primary-400 dark:hover:bg-primary-950/60 px-3 py-1.5 rounded-lg transition-colors font-semibold"
                    >
                      <MessageSquare size={12} /> Contact
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Modal Form for Creating Roommate Ad */}
          {showRoommateModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-sm">
              <div className="w-full max-w-lg p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl space-y-4">
                <div className="flex justify-between items-center border-b dark:border-slate-800 pb-3">
                  <h3 className="font-bold text-base dark:text-white">Post Roommate Request</h3>
                  <button onClick={() => setShowRoommateModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
                </div>

                <form onSubmit={handleRoommateSubmit} className="space-y-4 text-xs">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold text-slate-500 mb-1">Preferred Location</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Peelamedu, Avinashi Rd"
                        value={newRequest.preferredLocation}
                        onChange={(e) => setNewRequest({ ...newRequest, preferredLocation: e.target.value })}
                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 rounded-xl focus:outline-none dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-500 mb-1">Max Budget (₹/mo)</label>
                      <input
                        type="number"
                        required
                        placeholder="e.g. 5000"
                        value={newRequest.budget}
                        onChange={(e) => setNewRequest({ ...newRequest, budget: e.target.value })}
                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 rounded-xl focus:outline-none dark:text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block font-bold text-slate-500 mb-1">Food Preference</label>
                      <select
                        value={newRequest.foodPreference}
                        onChange={(e) => setNewRequest({ ...newRequest, foodPreference: e.target.value })}
                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 rounded-xl focus:outline-none dark:text-white"
                      >
                        <option>Veg</option>
                        <option>Non-Veg</option>
                        <option>Any</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-500 mb-1">Smoking Pref</label>
                      <select
                        value={newRequest.smokingPreference}
                        onChange={(e) => setNewRequest({ ...newRequest, smokingPreference: e.target.value })}
                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 rounded-xl focus:outline-none dark:text-white"
                      >
                        <option>Non-Smoking</option>
                        <option>Smoking</option>
                        <option>Flexible</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-500 mb-1">Your Gender</label>
                      <select
                        value={newRequest.gender}
                        onChange={(e) => setNewRequest({ ...newRequest, gender: e.target.value })}
                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 rounded-xl focus:outline-none dark:text-white"
                      >
                        <option>Male</option>
                        <option>Female</option>
                        <option>Any</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-500 mb-1">Languages Spoken</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Tamil, English, Hindi"
                      value={newRequest.language}
                      onChange={(e) => setNewRequest({ ...newRequest, language: e.target.value })}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 rounded-xl focus:outline-none dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-500 mb-1">Description (lifestyle/requirements)</label>
                    <textarea
                      rows="3"
                      required
                      placeholder="Share a bit about yourself, your university/college, and what kind of roommate you are looking for..."
                      value={newRequest.description}
                      onChange={(e) => setNewRequest({ ...newRequest, description: e.target.value })}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 rounded-xl focus:outline-none dark:text-white"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-semibold transition-all shadow"
                  >
                    Publish Ad
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
