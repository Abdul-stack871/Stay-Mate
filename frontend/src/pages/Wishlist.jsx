import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, Trash2, Eye } from 'lucide-react';
import { wishlistAPI } from '../services/api';

export default function Wishlist() {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWishlist();
  }, []);

  const fetchWishlist = async () => {
    setLoading(true);
    try {
      const res = await wishlistAPI.get();
      setWishlist(res.data);
    } catch (err) {
      console.error("Error loading wishlist", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (propertyId) => {
    if (!window.confirm("Are you sure you want to remove this property from your wishlist?")) return;
    try {
      await wishlistAPI.remove(propertyId);
      setWishlist(prev => prev.filter(p => p.id !== propertyId));
    } catch (err) {
      alert("Failed to remove item.");
    }
  };

  return (
    <div className="page-enter max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-6 mb-8">
        <h1 className="text-3xl font-bold dark:text-white">Your Saved Wishlist</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Keep track of rooms and flats you are interested in.</p>
      </div>

      {loading ? (
        <p className="text-center py-12 text-slate-400 text-sm">Loading wishlist...</p>
      ) : wishlist.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlist.map(p => (
            <div key={p.id} className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm flex flex-col justify-between">
              <div className="relative h-48 bg-slate-100 dark:bg-slate-800">
                {p.images && p.images.length > 0 ? (
                  <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-3xl">🏠</div>
                )}
                <button
                  onClick={() => handleRemove(p.id)}
                  className="absolute top-3 right-3 p-2 bg-white/95 dark:bg-slate-900/95 hover:bg-red-50 text-red-500 rounded-full shadow-sm hover:scale-105 transition-all"
                  title="Remove from Saved"
                >
                  <Trash2 size={14} />
                </button>
              </div>

              <div className="p-5 flex-grow flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white truncate">{p.name}</h3>
                  <p className="text-xs text-slate-400 mt-1 flex items-center gap-0.5 truncate">
                    <MapPin size={12} /> {p.address}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-50 dark:border-slate-800/50 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400">Rent</span>
                    <span className="block font-extrabold text-sm text-slate-900 dark:text-white">₹{p.rentAmount}/mo</span>
                  </div>

                  <Link
                    to={`/properties/${p.id}`}
                    className="px-4.5 py-2 text-xs font-semibold bg-primary-600 hover:bg-primary-700 text-white rounded-xl transition-all flex items-center gap-1 shadow shadow-primary-500/10"
                  >
                    <Eye size={12} /> View Room
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border border-dashed text-slate-400 max-w-xl mx-auto">
          <Heart className="mx-auto opacity-30 mb-3" size={32} />
          <p className="text-sm">No saved properties found. Save rooms while searching to review them later!</p>
          <Link
            to="/search"
            className="mt-4 inline-block px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-semibold shadow transition-all"
          >
            Explore Accommodations
          </Link>
        </div>
      )}
    </div>
  );
}
