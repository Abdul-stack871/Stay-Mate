import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2, Eye, ShieldAlert, Award, Calendar, BarChart3, Building, Users, AlertCircle } from 'lucide-react';
import { propertiesAPI } from '../services/api';

export default function OwnerDashboard() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFormModal, setShowFormModal] = useState(false);

  // Form State
  const [newListing, setNewListing] = useState({
    name: '',
    type: 'PG', // PG, Room, Flat, Shared
    description: '',
    rentAmount: '',
    advanceDeposit: '',
    address: '',
    latitude: '',
    longitude: '',
    facilities: 'WiFi, Food, CCTV',
    imageUrls: '', // Comma separated inputs
    videoUrls: ''  // Comma separated inputs
  });

  const isVerifiedHost = localStorage.getItem('isVerified') === 'true';
  const ownerName = localStorage.getItem('name');

  useEffect(() => {
    fetchOwnerListings();
  }, []);

  const fetchOwnerListings = async () => {
    setLoading(true);
    try {
      const res = await propertiesAPI.getOwnerListings();
      setListings(res.data);
    } catch (err) {
      console.error("Error fetching listings", err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleAvailability = async (id, currentStatus) => {
    const nextStatus = currentStatus === 'AVAILABLE' ? 'OCCUPIED' : 'AVAILABLE';
    try {
      await propertiesAPI.updateAvailability(id, nextStatus);
      setListings(prev => prev.map(item => {
        if (item.id === id) {
          return { ...item, availabilityStatus: nextStatus };
        }
        return item;
      }));
    } catch (err) {
      alert("Failed to modify room availability.");
    }
  };

  const handleCreateListing = async (e) => {
    e.preventDefault();
    try {
      // Process media lists
      const images = newListing.imageUrls
        ? newListing.imageUrls.split(',').map(url => url.trim()).filter(url => url !== '')
        : ['https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=600&q=80']; // Fallback default image
      
      const videos = newListing.videoUrls
        ? newListing.videoUrls.split(',').map(url => url.trim()).filter(url => url !== '')
        : [];

      const payload = {
        ...newListing,
        rentAmount: parseFloat(newListing.rentAmount),
        advanceDeposit: parseFloat(newListing.advanceDeposit),
        latitude: parseFloat(newListing.latitude) || 11.02, // Fallback near Coimbatore
        longitude: parseFloat(newListing.longitude) || 77.00,
        imageUrls: images,
        videoUrls: videos
      };

      await propertiesAPI.create(payload);
      setShowFormModal(false);
      setNewListing({
        name: '',
        type: 'PG',
        description: '',
        rentAmount: '',
        advanceDeposit: '',
        address: '',
        latitude: '',
        longitude: '',
        facilities: 'WiFi, Food, CCTV',
        imageUrls: '',
        videoUrls: ''
      });
      fetchOwnerListings();
    } catch (err) {
      alert("Failed to create property listing. Verify numbers or coordinate fields.");
    }
  };

  const handleDeleteListing = async (id) => {
    if (!window.confirm("Are you sure you want to permanently remove this listing?")) return;
    try {
      await propertiesAPI.delete(id);
      setListings(prev => prev.filter(item => item.id !== id));
    } catch (err) {
      alert("Failed to remove property.");
    }
  };

  // Compute analytics
  const totalProperties = listings.length;
  const activeListings = listings.filter(item => item.availabilityStatus === 'AVAILABLE').length;
  const occupiedProperties = totalProperties - activeListings;
  
  const avgRating = listings.length > 0
    ? (listings.reduce((sum, item) => sum + (item.averageRating || 0), 0) / listings.length).toFixed(1)
    : 'N/A';

  return (
    <div className="page-enter max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Verify Banner */}
      {!isVerifiedHost && (
        <div className="mb-6 p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-300 flex items-start gap-3">
          <AlertCircle className="shrink-0 mt-0.5" size={18} />
          <div>
            <h4 className="font-bold text-xs">Host Verification Pending</h4>
            <p className="text-[10px] opacity-90 mt-0.5">
              Your property owner account is currently unverified. Students can still read listings, but your properties won't show the "Verified Owner" Badge. System admins verify hosts within 24 hours.
            </p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200 dark:border-slate-800 pb-6 mb-8">
        <div>
          <h1 className="text-3xl font-bold dark:text-white flex items-center gap-2">
            Host Dashboard <span className="font-light text-slate-400">| {ownerName}</span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Add properties, track student ratings, and modify room availability.
          </p>
        </div>

        <button
          onClick={() => setShowFormModal(true)}
          className="px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow shadow-primary-500/10"
        >
          <Plus size={14} /> Add Property Listing
        </button>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8 text-slate-900 dark:text-white">
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-primary-500/10 text-primary-500 flex items-center justify-center">
            <Building size={20} />
          </div>
          <div>
            <span className="block text-[10px] text-slate-400 font-bold uppercase">Total Listings</span>
            <span className="text-2xl font-extrabold">{totalProperties}</span>
          </div>
        </div>

        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
            <Calendar size={20} />
          </div>
          <div>
            <span className="block text-[10px] text-slate-400 font-bold uppercase">Vacant Rooms</span>
            <span className="text-2xl font-extrabold">{activeListings}</span>
          </div>
        </div>

        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
            <Users size={20} />
          </div>
          <div>
            <span className="block text-[10px] text-slate-400 font-bold uppercase">Occupied Rooms</span>
            <span className="text-2xl font-extrabold">{occupiedProperties}</span>
          </div>
        </div>

        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
            <BarChart3 size={20} />
          </div>
          <div>
            <span className="block text-[10px] text-slate-400 font-bold uppercase">Average Rating</span>
            <span className="text-2xl font-extrabold">{avgRating}</span>
          </div>
        </div>
      </div>

      {/* Listings Table logs */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl shadow-sm overflow-hidden">
        <div className="p-5 border-b dark:border-slate-800 flex justify-between items-center">
          <h3 className="font-bold text-sm dark:text-white">Active Property Records</h3>
        </div>

        {loading ? (
          <p className="text-center py-12 text-slate-400 text-xs">Fetching properties list...</p>
        ) : listings.length > 0 ? (
          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-950 text-slate-400 border-b dark:border-slate-850 font-bold uppercase tracking-wider text-[9px]">
                  <th className="p-4">Property</th>
                  <th className="p-4">Rent</th>
                  <th className="p-4">Type</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                {listings.map(item => (
                  <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30">
                    <td className="p-4 min-w-[200px]">
                      <div className="font-bold text-slate-900 dark:text-slate-200">{item.name}</div>
                      <div className="text-[10px] text-slate-400 truncate max-w-sm mt-0.5">{item.address}</div>
                    </td>
                    <td className="p-4 font-semibold text-slate-700 dark:text-slate-300">₹{item.rentAmount}/mo</td>
                    <td className="p-4 uppercase tracking-wide text-slate-500 font-bold">{item.type}</td>
                    <td className="p-4">
                      <button
                        onClick={() => handleToggleAvailability(item.id, item.availabilityStatus)}
                        className={`px-3 py-1 rounded-full font-bold text-[9px] cursor-pointer hover:scale-105 transition-all ${
                          item.availabilityStatus === 'AVAILABLE'
                            ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400'
                            : 'bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400'
                        }`}
                        title="Click to toggle availability"
                      >
                        {item.availabilityStatus === 'AVAILABLE' ? 'Mark Occupied' : 'Mark Available'}
                      </button>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-center gap-2">
                        <Link
                          to={`/properties/${item.id}`}
                          className="p-1.5 bg-slate-50 text-slate-500 hover:text-primary-500 dark:bg-slate-800 dark:text-slate-400 rounded-lg transition-colors"
                          title="View Room Page"
                        >
                          <Eye size={14} />
                        </Link>
                        <button
                          onClick={() => handleDeleteListing(item.id)}
                          className="p-1.5 bg-slate-50 text-slate-500 hover:text-red-500 dark:bg-slate-800 dark:text-slate-400 rounded-lg transition-colors"
                          title="Delete Listing"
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
          <div className="text-center py-16 text-slate-400 text-xs">
            <Building className="mx-auto opacity-30 mb-2" size={24} />
            <p>You have not listed any properties yet. Click the top button to publish your first stay!</p>
          </div>
        )}
      </div>

      {/* Listing Form Modal */}
      {showFormModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-2xl p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl space-y-4 my-8">
            <div className="flex justify-between items-center border-b dark:border-slate-800 pb-3">
              <h3 className="font-bold text-base dark:text-white">Add New Property Listing</h3>
              <button onClick={() => setShowFormModal(false)} className="text-slate-400 hover:text-slate-655">✕</button>
            </div>

            <form onSubmit={handleCreateListing} className="space-y-4 text-xs text-slate-500">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold mb-1">Property Name / Heading</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. PSG CAS Girls PG Room"
                    value={newListing.name}
                    onChange={(e) => setNewListing({ ...newListing, name: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 rounded-xl focus:outline-none dark:text-white font-medium"
                  />
                </div>

                <div>
                  <label className="block font-bold mb-1">Property Type</label>
                  <select
                    value={newListing.type}
                    onChange={(e) => setNewListing({ ...newListing, type: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 rounded-xl focus:outline-none dark:text-white font-medium"
                  >
                    <option value="PG">PG / Hostel</option>
                    <option value="Room">Private Room</option>
                    <option value="Flat">Individual Flat</option>
                    <option value="Shared">Shared Appartment</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold mb-1">Rent Amount (₹/mo)</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 5000"
                    value={newListing.rentAmount}
                    onChange={(e) => setNewListing({ ...newListing, rentAmount: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 rounded-xl focus:outline-none dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-bold mb-1">Advance Deposit (₹)</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 15000"
                    value={newListing.advanceDeposit}
                    onChange={(e) => setNewListing({ ...newListing, advanceDeposit: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 rounded-xl focus:outline-none dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1">Property Address</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Avinashi Road, Peelamedu, Coimbatore, TN 641004"
                  value={newListing.address}
                  onChange={(e) => setNewListing({ ...newListing, address: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 rounded-xl focus:outline-none dark:text-white"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold mb-1">Latitude coordinate (Optional, near college)</label>
                  <input
                    type="number"
                    step="0.00001"
                    placeholder="e.g. 11.0232"
                    value={newListing.latitude}
                    onChange={(e) => setNewListing({ ...newListing, latitude: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 rounded-xl focus:outline-none dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-bold mb-1">Longitude coordinate (Optional)</label>
                  <input
                    type="number"
                    step="0.00001"
                    placeholder="e.g. 77.0016"
                    value={newListing.longitude}
                    onChange={(e) => setNewListing({ ...newListing, longitude: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 rounded-xl focus:outline-none dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1">Facilities list (Comma-separated)</label>
                <input
                  type="text"
                  placeholder="WiFi, Food, Laundry, Hot Water, CCTV"
                  value={newListing.facilities}
                  onChange={(e) => setNewListing({ ...newListing, facilities: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 rounded-xl focus:outline-none dark:text-white"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Image URL list (Comma-separated)</label>
                <input
                  type="text"
                  placeholder="https://example.com/image1.jpg, https://example.com/image2.jpg"
                  value={newListing.imageUrls}
                  onChange={(e) => setNewListing({ ...newListing, imageUrls: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 rounded-xl focus:outline-none dark:text-white"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Video Tour URL (Optional)</label>
                <input
                  type="text"
                  placeholder="https://www.w3schools.com/html/mov_bbb.mp4"
                  value={newListing.videoUrls}
                  onChange={(e) => setNewListing({ ...newListing, videoUrls: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 rounded-xl focus:outline-none dark:text-white"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Detailed description context</label>
                <textarea
                  rows="3"
                  required
                  placeholder="Describe your property rooms, sharing capacities, water supplies, and safety features..."
                  value={newListing.description}
                  onChange={(e) => setNewListing({ ...newListing, description: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 rounded-xl focus:outline-none dark:text-white"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-bold transition-all shadow"
              >
                Publish Room Listing
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
