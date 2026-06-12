import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { MapPin, Shield, Star, ShieldAlert, Heart, MessageSquare, Play, Calendar, Bus, Hospital, ShoppingBag, Utensils, Award } from 'lucide-react';
import L from 'leaflet';
import { propertiesAPI, wishlistAPI, reviewsAPI } from '../services/api';

const customIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

export default function PropertyDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);

  // Review states
  const [reviews, setReviews] = useState([]);
  const [ratingInput, setRatingInput] = useState(5);
  const [safetyInput, setSafetyInput] = useState(5);
  const [commentInput, setCommentInput] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');

  // Wishlist state
  const [isSaved, setIsSaved] = useState(false);

  // Mini-map configuration
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const essentialsGroup = useRef(null);

  // Session user checks
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');
  const currentUserId = parseInt(localStorage.getItem('userId'));

  useEffect(() => {
    fetchPropertyDetails();
  }, [id]);

  useEffect(() => {
    if (property && mapRef.current && !mapInstance.current) {
      mapInstance.current = L.map(mapRef.current).setView([property.latitude, property.longitude], 15);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(mapInstance.current);

      // Add main property marker
      L.marker([property.latitude, property.longitude], { icon: customIcon })
        .bindPopup(`<b>${property.name}</b><br/>${property.address}`)
        .addTo(mapInstance.current);

      essentialsGroup.current = L.layerGroup().addTo(mapInstance.current);
    }
  }, [property]);

  const fetchPropertyDetails = async () => {
    setLoading(true);
    try {
      const res = await propertiesAPI.getById(id);
      setProperty(res.data);

      const reviewsRes = await reviewsAPI.getByProperty(id);
      setReviews(reviewsRes.data);

      if (token && role === 'STUDENT') {
        const savedRes = await wishlistAPI.checkStatus(id);
        setIsSaved(savedRes.data.wishlisted);
      }
    } catch (err) {
      console.error("Error fetching property detail", err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleWishlist = async () => {
    if (!token) {
      navigate('/login');
      return;
    }
    try {
      if (isSaved) {
        await wishlistAPI.remove(id);
        setIsSaved(false);
      } else {
        await wishlistAPI.add(id);
        setIsSaved(true);
      }
    } catch (err) {
      console.error("Wishlist operation failed", err);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await reviewsAPI.submit(id, {
        rating: ratingInput,
        safetyScore: safetyInput,
        comment: commentInput
      });
      setReviews(prev => [res.data, ...prev]);
      setReviewSuccess('Review submitted successfully!');
      setCommentInput('');
      
      // Reload property stats to reflect new average ratings and safety scores
      const propRes = await propertiesAPI.getById(id);
      setProperty(propRes.data);

      setTimeout(() => {
        setReviewSuccess('');
      }, 3000);
    } catch (err) {
      alert("Failed to submit review.");
    }
  };

  // Feature 3: Nearby essentials mapping
  const showEssentials = (type) => {
    if (!mapInstance.current || !property || !essentialsGroup.current) return;
    
    essentialsGroup.current.clearLayers();
    
    // Simulate typical neighborhood cluster offsets depending on category
    let mockList = [];
    const lat = property.latitude;
    const lng = property.longitude;

    if (type === 'bus') {
      mockList = [
        { name: "Peelamedu Bus Stop", lat: lat + 0.0015, lng: lng - 0.002, icon: '🚌' },
        { name: "PSG CAS Bus Stop", lat: lat - 0.002, lng: lng + 0.003, icon: '🚌' }
      ];
    } else if (type === 'hospital') {
      mockList = [
        { name: "Coimbatore Medical College Hospital", lat: lat + 0.003, lng: lng + 0.002, icon: '🏥' },
        { name: "PSG Hospital Main Block", lat: lat - 0.001, lng: lng - 0.004, icon: '🏥' }
      ];
    } else if (type === 'grocery') {
      mockList = [
        { name: "Nilgiris Supermarket", lat: lat - 0.002, lng: lng - 0.001, icon: '🛒' },
        { name: "Sri Krishna Stores", lat: lat + 0.0025, lng: lng + 0.001, icon: '🛒' }
      ];
    } else if (type === 'atm') {
      mockList = [
        { name: "SBI ATM Avinashi Rd", lat: lat + 0.0008, lng: lng + 0.0012, icon: '🏦' },
        { name: "HDFC Bank ATM", lat: lat - 0.0012, lng: lng + 0.0007, icon: '🏦' }
      ];
    }

    const markers = [];
    mockList.forEach(item => {
      const htmlIcon = L.divIcon({
        html: `<div style="font-size:20px;background:#fff;padding:4px;border-radius:50%;box-shadow:0 2px 4px rgba(0,0,0,0.2);display:inline-block">${item.icon}</div>`,
        className: 'custom-div-icon',
        iconSize: [30, 30]
      });

      const mark = L.marker([item.lat, item.lng], { icon: htmlIcon })
        .bindPopup(`<b>${item.name}</b><br/>Nearby ${type}`)
        .addTo(essentialsGroup.current);
      
      markers.push([item.lat, item.lng]);
    });

    if (markers.length > 0) {
      // Auto extend map bounds to fit the essentials
      markers.push([property.latitude, property.longitude]);
      mapInstance.current.fitBounds(markers, { padding: [30, 30] });
    }
  };

  if (loading) return <p className="text-center py-12 text-slate-400">Loading details...</p>;
  if (!property) return <p className="text-center py-12 text-slate-400">Property not found.</p>;

  return (
    <div className="page-enter max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Property Title Headers */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <div className="flex gap-2 items-center">
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">{property.name}</h1>
            {property.owner?.isVerified && (
              <span className="flex items-center gap-1 bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400 px-3 py-1 rounded-full text-[10px] font-bold">
                <Award size={12} /> Verified Owner
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 flex items-center gap-1">
            <MapPin size={12} /> {property.address}
          </p>
        </div>

        {/* Action button: Wishlist and chat */}
        <div className="flex items-center gap-3">
          {token && role === 'STUDENT' && (
            <button
              onClick={handleToggleWishlist}
              className={`p-2.5 rounded-xl border transition-all ${
                isSaved
                  ? 'bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-900 text-red-500'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-600'
              }`}
              title={isSaved ? "Remove from Saved" : "Save Property"}
            >
              <Heart size={20} fill={isSaved ? "currentColor" : "none"} />
            </button>
          )}

          {token && currentUserId !== property.owner?.id && (
            <button
              onClick={() => navigate(`/chat?partnerId=${property.owner?.id}`)}
              className="px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow shadow-primary-500/10"
            >
              <MessageSquare size={16} /> Contact Host
            </button>
          )}
        </div>
      </div>

      {/* Grid: Photo Gallery, Virtual Tour & Map */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        
        {/* Gallery Column */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Main Photo Gallery */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {property.images && property.images.length > 0 ? (
              property.images.slice(0, 4).map((img, i) => (
                <div key={i} className="h-56 bg-slate-100 dark:bg-slate-800 rounded-2xl overflow-hidden shadow-sm">
                  <img src={img} alt={`view-${i}`} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
                </div>
              ))
            ) : (
              <div className="col-span-2 h-72 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-5xl">🏠</div>
            )}
          </div>

          {/* Virtual Video Tour Section */}
          {property.videos && property.videos.length > 0 && (
            <div className="p-6 bg-slate-900 text-white rounded-3xl space-y-4">
              <h3 className="text-base font-bold flex items-center gap-2">
                <Play size={18} className="text-primary-400" /> Room Virtual Walkthrough Video
              </h3>
              <div className="aspect-video w-full rounded-2xl overflow-hidden bg-slate-950">
                <video src={property.videos[0]} controls className="w-full h-full" />
              </div>
            </div>
          )}

          {/* Detailed description */}
          <div className="p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl space-y-4">
            <h3 className="font-bold text-base dark:text-white">Property Description</h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{property.description}</p>
            
            {/* Facilities grid */}
            <div>
              <h4 className="font-bold text-xs text-slate-500 mb-2.5">Available Facilities</h4>
              <div className="flex flex-wrap gap-2">
                {property.facilities ? (
                  property.facilities.split(',').map((fac, i) => (
                    <span key={i} className="px-3 py-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs text-slate-600 dark:text-slate-300 font-medium">
                      ✓ {fac.trim()}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-400">Standard housing facilities</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Pricing Panel and Map Widgets */}
        <div className="space-y-6">
          
          {/* Pricing Card */}
          <div className="p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl shadow-sm space-y-4">
            <div className="flex justify-between items-center pb-4 border-b dark:border-slate-850">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase">Rent amount</span>
                <span className="block text-3xl font-extrabold text-primary-500">₹{property.rentAmount}/mo</span>
              </div>
              <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full ${
                property.availabilityStatus === 'AVAILABLE'
                  ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400'
                  : 'bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400'
              }`}>
                {property.availabilityStatus === 'AVAILABLE' ? 'Available' : 'Occupied'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="block text-[10px] text-slate-400 font-bold uppercase">Advance deposit</span>
                <span className="font-bold dark:text-white">₹{property.advanceDeposit}</span>
              </div>
              <div>
                <span className="block text-[10px] text-slate-400 font-bold uppercase">Property type</span>
                <span className="font-bold dark:text-white capitalize">{property.type}</span>
              </div>
            </div>
            
            <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Star size={16} className="text-amber-500" fill="currentColor" />
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">⭐ {property.averageRating.toFixed(1)} ratings</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldAlert size={16} className="text-blue-500" />
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">🛡️ {property.safetyScore.toFixed(1)} Safety score</span>
              </div>
            </div>
          </div>

          {/* Map & Nearby Essentials */}
          <div className="p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl space-y-4">
            <h3 className="font-bold text-sm dark:text-white">Live Location Map</h3>
            <div className="h-48 rounded-2xl overflow-hidden bg-slate-100 relative z-0">
              <div ref={mapRef} className="w-full h-full" />
            </div>

            {/* Essentials Category Selectors */}
            <div>
              <span className="block text-[10px] text-slate-400 font-bold uppercase mb-2">Check Nearby Essentials</span>
              <div className="grid grid-cols-4 gap-2 text-center text-xs">
                <button
                  onClick={() => showEssentials('bus')}
                  className="p-2 bg-slate-50 dark:bg-slate-950 rounded-xl hover:bg-primary-50 dark:hover:bg-primary-950/20 text-slate-600 dark:text-slate-300 border dark:border-slate-850 flex flex-col items-center gap-1 transition-colors"
                >
                  <Bus size={14} className="text-blue-500" />
                  <span className="text-[9px] font-bold">Bus Stop</span>
                </button>
                <button
                  onClick={() => showEssentials('hospital')}
                  className="p-2 bg-slate-50 dark:bg-slate-950 rounded-xl hover:bg-primary-50 dark:hover:bg-primary-950/20 text-slate-600 dark:text-slate-300 border dark:border-slate-850 flex flex-col items-center gap-1 transition-colors"
                >
                  <Hospital size={14} className="text-red-500" />
                  <span className="text-[9px] font-bold">Hospital</span>
                </button>
                <button
                  onClick={() => showEssentials('grocery')}
                  className="p-2 bg-slate-50 dark:bg-slate-950 rounded-xl hover:bg-primary-50 dark:hover:bg-primary-950/20 text-slate-600 dark:text-slate-300 border dark:border-slate-850 flex flex-col items-center gap-1 transition-colors"
                >
                  <ShoppingBag size={14} className="text-amber-500" />
                  <span className="text-[9px] font-bold">Store</span>
                </button>
                <button
                  onClick={() => showEssentials('atm')}
                  className="p-2 bg-slate-50 dark:bg-slate-950 rounded-xl hover:bg-primary-50 dark:hover:bg-primary-950/20 text-slate-600 dark:text-slate-300 border dark:border-slate-850 flex flex-col items-center gap-1 transition-colors"
                >
                  <Award size={14} className="text-emerald-500" />
                  <span className="text-[9px] font-bold">ATM</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Review Comments & Rating Submissions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Past review listings */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="font-bold text-base mb-4 dark:text-white flex items-center gap-1.5">
            <span>💬</span> Student Reviews ({reviews.length})
          </h3>
          {reviews.length > 0 ? (
            <div className="space-y-4">
              {reviews.map(r => (
                <div key={r.id} className="p-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-850 rounded-2xl space-y-2">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-slate-700 dark:text-slate-300 text-xs">
                        {r.student?.name?.charAt(0)}
                      </div>
                      <span className="font-bold text-xs dark:text-slate-200">{r.student?.name}</span>
                    </div>
                    
                    <div className="flex gap-2">
                      <span className="text-[9px] font-bold bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                        ⭐ {r.rating}
                      </span>
                      <span className="text-[9px] font-bold bg-blue-50 text-blue-700 dark:bg-blue-950/20 dark:text-blue-400 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                        🛡️ Safety: {r.safetyScore}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed italic">"{r.comment}"</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400 py-6 text-center border border-dashed dark:border-slate-800 rounded-2xl">No reviews submitted yet. Be the first to share your experience!</p>
          )}
        </div>

        {/* Submit Review Card */}
        <div className="lg:col-span-1">
          {token && role === 'STUDENT' ? (
            <div className="p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl shadow-sm space-y-4">
              <h3 className="font-bold text-sm dark:text-white">Submit Rating & Safety Review</h3>
              
              {reviewSuccess && (
                <div className="p-2 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900 text-emerald-600 text-xs rounded-xl">
                  {reviewSuccess}
                </div>
              )}

              <form onSubmit={handleReviewSubmit} className="space-y-3 text-xs text-slate-500">
                <div>
                  <label className="block font-bold mb-1">General Room Rating (1-5)</label>
                  <select
                    value={ratingInput}
                    onChange={(e) => setRatingInput(parseInt(e.target.value))}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 rounded-xl focus:outline-none dark:text-white"
                  >
                    {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} Stars</option>)}
                  </select>
                </div>

                <div>
                  <label className="block font-bold mb-1">Safety Rating (1-5 stars)</label>
                  <select
                    value={safetyInput}
                    onChange={(e) => setSafetyInput(parseInt(e.target.value))}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 rounded-xl focus:outline-none dark:text-white"
                  >
                    {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} Stars (Safe)</option>)}
                  </select>
                </div>

                <div>
                  <label className="block font-bold mb-1">Comment Feedback</label>
                  <textarea
                    rows="3"
                    required
                    placeholder="Describe safety, mess food, water logs, neighborhood behavior..."
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 rounded-xl focus:outline-none dark:text-white"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-bold transition-all shadow"
                >
                  Submit Review
                </button>
              </form>
            </div>
          ) : (
            <div className="p-6 bg-slate-50 dark:bg-slate-900 border dark:border-slate-800 rounded-3xl text-center text-slate-400">
              <Star className="mx-auto mb-2 opacity-50" size={24} />
              <p className="text-xs">Only students registered on StayMate can submit accommodation ratings & safety reviews.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
