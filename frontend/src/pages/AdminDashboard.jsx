import React, { useState, useEffect } from 'react';
import { adminAPI, propertiesAPI } from '../services/api';
import { Shield, Users, Building, MessageSquare, AlertTriangle, CheckCircle, Trash2, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalProperties: 0,
    verifiedOwners: 0,
    totalReviews: 0,
    safeListings: 0,
    reportsCount: 0
  });

  const [users, setUsers] = useState([]);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeSubTab, setActiveSubTab] = useState('verifications'); // verifications, listings, users

  useEffect(() => {
    fetchAdminDashboard();
  }, []);

  const fetchAdminDashboard = async () => {
    setLoading(true);
    try {
      const statsRes = await adminAPI.getStats();
      setStats(statsRes.data);

      const usersRes = await adminAPI.getUsers();
      setUsers(usersRes.data);

      const propsRes = await propertiesAPI.getAll();
      setProperties(propsRes.data);
    } catch (err) {
      console.error("Error loading admin stats", err);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyHost = async (ownerId) => {
    try {
      await adminAPI.verifyOwner(ownerId);
      // Update local state
      setUsers(prev => prev.map(u => {
        if (u.id === ownerId) {
          return { ...u, verified: true };
        }
        return u;
      }));
      // Reload stats
      const statsRes = await adminAPI.getStats();
      setStats(statsRes.data);
    } catch (err) {
      alert("Verification failed.");
    }
  };

  const handleRemoveListing = async (propertyId) => {
    if (!window.confirm("Admin Action: Are you sure you want to permanently terminate this listing?")) return;
    try {
      await adminAPI.deleteListing(propertyId);
      setProperties(prev => prev.filter(p => p.id !== propertyId));
      
      const statsRes = await adminAPI.getStats();
      setStats(statsRes.data);
    } catch (err) {
      alert("Failed to delete property listing.");
    }
  };

  // Filter unverified owners
  const pendingOwners = users.filter(u => u.role === 'OWNER' && !u.verified);

  return (
    <div className="page-enter max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Title */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-6 mb-8">
        <h1 className="text-3xl font-bold dark:text-white flex items-center gap-2">
          <Shield size={28} className="text-primary-500" /> Admin Console
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Verify host applications, moderate listings, and review platform analytics.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-6 mb-8 text-slate-900 dark:text-white">
        
        <div className="p-4 bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-2xl flex items-center gap-3 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0">
            <Users size={18} />
          </div>
          <div>
            <span className="block text-[9px] text-slate-450 font-bold uppercase">Total Users</span>
            <span className="text-lg font-extrabold">{stats.totalUsers}</span>
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-2xl flex items-center gap-3 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-primary-500/10 text-primary-500 flex items-center justify-center shrink-0">
            <Building size={18} />
          </div>
          <div>
            <span className="block text-[9px] text-slate-450 font-bold uppercase">Properties</span>
            <span className="text-lg font-extrabold">{stats.totalProperties}</span>
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-2xl flex items-center gap-3 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
            <CheckCircle size={18} />
          </div>
          <div>
            <span className="block text-[9px] text-slate-455 font-bold uppercase">Hosts Verified</span>
            <span className="text-lg font-extrabold">{stats.verifiedOwners}</span>
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-2xl flex items-center gap-3 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center shrink-0">
            <MessageSquare size={18} />
          </div>
          <div>
            <span className="block text-[9px] text-slate-450 font-bold uppercase">Reviews</span>
            <span className="text-lg font-extrabold">{stats.totalReviews}</span>
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-2xl flex items-center gap-3 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-teal-500/10 text-teal-500 flex items-center justify-center shrink-0">
            <Shield size={18} />
          </div>
          <div>
            <span className="block text-[9px] text-slate-450 font-bold uppercase">Safe Places</span>
            <span className="text-lg font-extrabold">{stats.safeListings}</span>
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-2xl flex items-center gap-3 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-red-550/10 text-red-500 flex items-center justify-center shrink-0">
            <AlertTriangle size={18} />
          </div>
          <div>
            <span className="block text-[9px] text-slate-450 font-bold uppercase">Reports Logged</span>
            <span className="text-lg font-extrabold">{stats.reportsCount}</span>
          </div>
        </div>

      </div>

      {/* Admin Panel Sections */}
      <div className="grid grid-cols-1 gap-8">
        
        {/* Toggle Controls */}
        <div className="flex border-b dark:border-slate-800 text-xs font-semibold gap-4 pb-3">
          <button
            onClick={() => setActiveSubTab('verifications')}
            className={`pb-1 border-b-2 transition-all ${
              activeSubTab === 'verifications' ? 'border-primary-500 text-primary-600' : 'border-transparent text-slate-500'
            }`}
          >
            Owner Verifications ({pendingOwners.length})
          </button>
          
          <button
            onClick={() => setActiveSubTab('listings')}
            className={`pb-1 border-b-2 transition-all ${
              activeSubTab === 'listings' ? 'border-primary-500 text-primary-600' : 'border-transparent text-slate-500'
            }`}
          >
            Moderate Listings ({properties.length})
          </button>

          <button
            onClick={() => setActiveSubTab('users')}
            className={`pb-1 border-b-2 transition-all ${
              activeSubTab === 'users' ? 'border-primary-500 text-primary-600' : 'border-transparent text-slate-500'
            }`}
          >
            Manage User Profiles ({users.length})
          </button>
        </div>

        {/* Dynamic section display */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
          {loading ? (
            <p className="text-center py-12 text-slate-400 text-xs">Syncing admin dashboard...</p>
          ) : activeSubTab === 'verifications' ? (
            pendingOwners.length > 0 ? (
              <div className="overflow-x-auto text-xs">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-950 text-slate-400 border-b dark:border-slate-850 font-bold uppercase tracking-wider text-[9px]">
                      <th className="p-4">Owner Host Details</th>
                      <th className="p-4">Phone Number</th>
                      <th className="p-4">Email</th>
                      <th className="p-4 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                    {pendingOwners.map(owner => (
                      <tr key={owner.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30">
                        <td className="p-4 font-bold text-slate-900 dark:text-slate-200">{owner.name}</td>
                        <td className="p-4 text-slate-650 dark:text-slate-350">{owner.phone}</td>
                        <td className="p-4 text-slate-650 dark:text-slate-350">{owner.email}</td>
                        <td className="p-4 text-center">
                          <button
                            onClick={() => handleVerifyHost(owner.id)}
                            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[10px] font-semibold transition-all shadow"
                          >
                            Verify Host
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-center py-12 text-slate-400 text-xs italic">All active host accounts are verified. No pending items discovered.</p>
            )
          ) : activeSubTab === 'listings' ? (
            properties.length > 0 ? (
              <div className="overflow-x-auto text-xs">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-950 text-slate-400 border-b dark:border-slate-850 font-bold uppercase tracking-wider text-[9px]">
                      <th className="p-4">Property</th>
                      <th className="p-4">Rent</th>
                      <th className="p-4">Owner Host</th>
                      <th className="p-4 text-center">Moderation Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                    {properties.map(item => (
                      <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30">
                        <td className="p-4 min-w-[200px]">
                          <div className="font-bold text-slate-900 dark:text-slate-200">{item.name}</div>
                          <div className="text-[10px] text-slate-400 truncate max-w-xs mt-0.5">{item.address}</div>
                        </td>
                        <td className="p-4 font-semibold text-slate-700 dark:text-slate-300">₹{item.rentAmount}/mo</td>
                        <td className="p-4 text-slate-700 dark:text-slate-300">{item.owner?.name}</td>
                        <td className="p-4 text-center">
                          <div className="flex gap-2 justify-center">
                            <Link
                              to={`/properties/${item.id}`}
                              className="p-1.5 bg-slate-50 text-slate-500 hover:text-primary-500 dark:bg-slate-800 dark:text-slate-400 rounded-lg transition-colors"
                              title="View listing detail page"
                            >
                              <Eye size={14} />
                            </Link>
                            <button
                              onClick={() => handleRemoveListing(item.id)}
                              className="p-1.5 bg-slate-50 text-slate-500 hover:text-red-500 dark:bg-slate-800 dark:text-slate-400 rounded-lg transition-colors"
                              title="Delete listing permanently"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-center py-12 text-slate-400 text-xs">No active listings records found.</p>
            )
          ) : (
            users.length > 0 ? (
              <div className="overflow-x-auto text-xs">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-950 text-slate-400 border-b dark:border-slate-850 font-bold uppercase tracking-wider text-[9px]">
                      <th className="p-4">Name</th>
                      <th className="p-4">Email</th>
                      <th className="p-4">Role</th>
                      <th className="p-4">State</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                    {users.map(u => (
                      <tr key={u.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30">
                        <td className="p-4 font-bold text-slate-900 dark:text-slate-200">{u.name}</td>
                        <td className="p-4 text-slate-650 dark:text-slate-350">{u.email}</td>
                        <td className="p-4 font-bold text-slate-500 uppercase">{u.role}</td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                            u.verified
                              ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20'
                              : 'bg-slate-100 text-slate-400 dark:bg-slate-800'
                          }`}>
                            {u.verified ? 'Verified' : 'Standard'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-center py-12 text-slate-450 text-xs">No users registered.</p>
            )
          )}
        </div>
      </div>
    </div>
  );
}
