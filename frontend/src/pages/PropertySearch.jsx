import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { Search, MapPin, Shield, Star, ShieldAlert, SlidersHorizontal, List, Map } from 'lucide-react';
import L from 'leaflet';
import { propertiesAPI } from '../services/api';

// Bulletproof Leaflet Marker Icon configuration using CDN assets to avoid Vite bundling paths issues
const customIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

export default function PropertySearch() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // Search Inputs
  const routeLocation = useLocation();
  const navigate = useNavigate();
  
  const getParam = (name) => new URLSearchParams(routeLocation.search).get(name) || '';
  
  const [locationQuery, setLocationQuery] = useState(getParam('location'));
  const [budgetLimit, setBudgetLimit] = useState(getParam('budget'));
  
  // Responsive Toggle
  const [viewMode, setViewMode] = useState('both'); // both (desktop), list (mobile list), map (mobile map)

  // Leaflet Map Reference
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const markersGroup = useRef(null);

  useEffect(() => {
    fetchProperties();
  }, [routeLocation.search]);

  // Scaffolding raw Leaflet Map once
  useEffect(() => {
    if (!mapInstance.current && mapRef.current) {
      // Default to Coimbatore center
      mapInstance.current = L.map(mapRef.current).setView([11.0168, 76.9558], 12);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(mapInstance.current);

      markersGroup.current = L.layerGroup().addTo(mapInstance.current);
    }

    return () => {
      // Don't remove mapInstance unless component unmounts
    };
  }, []);

  // Update map markers when properties change
  useEffect(() => {
    if (markersGroup.current && mapInstance.current) {
      markersGroup.current.clearLayers();

      if (properties.length > 0) {
        const coords = [];
        properties.forEach(p => {
          if (p.latitude && p.longitude) {
            coords.push([p.latitude, p.longitude]);
            
            const verifiedBadgeHtml = p.owner?.isVerified 
              ? `<span style="background:#e6fbf4;color:#059669;padding:2px 6px;border-radius:4px;font-size:9px;font-weight:bold;margin-left:4px">Verified Owner</span>`
              : '';

            const popupHtml = `
              <div style="font-family:'Outfit',sans-serif;padding:2px;max-width:180px">
                <h4 style="margin:0 0 4px 0;font-size:12px;font-weight:700;color:#0f172a">${p.name}</h4>
                <p style="margin:0 0 6px 0;font-size:10px;color:#64748b">${p.address}</p>
                <div style="display:flex;justify-content:between;align-items:center;margin-bottom:6px">
                  <span style="font-size:11px;font-weight:800;color:#0e90e9">₹${p.rentAmount}/mo</span>
                  <span style="font-size:10px;background:#fef08a;padding:1px 4px;border-radius:2px;margin-left:auto;font-weight:700">⭐ ${p.averageRating}</span>
                </div>
                ${verifiedBadgeHtml}
                <div style="margin-top:8px">
                  <a href="/properties/${p.id}" style="display:block;text-align:center;background:#0e90e9;color:#fff;padding:4px 8px;border-radius:6px;font-size:10px;text-decoration:none;font-weight:600">View Details</a>
                </div>
              </div>
            `;

            L.marker([p.latitude, p.longitude], { icon: customIcon })
              .bindPopup(popupHtml)
              .addTo(markersGroup.current);
          }
        });

        // Fit map bounds to show all pins
        if (coords.length > 0) {
          mapInstance.current.fitBounds(coords, { padding: [40, 40] });
        }
      }
    }
  }, [properties]);

  const fetchProperties = async () => {
    setLoading(true);
    try {
      const loc = getParam('location');
      const bud = getParam('budget');
      
      const res = await propertiesAPI.search(loc, bud);
      setProperties(res.data);
    } catch (err) {
      console.error("Error loading properties listings", err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    let query = [];
    if (locationQuery) query.push(`location=${encodeURIComponent(locationQuery)}`);
    if (budgetLimit) query.push(`budget=${budgetLimit}`);
    
    navigate(`/search${query.length > 0 ? '?' + query.join('&') : ''}`);
  };

  const centerOnMap = (lat, lng) => {
    if (mapInstance.current && lat && lng) {
      mapInstance.current.setView([lat, lng], 14, { animate: true });
      if (window.innerWidth < 768) {
        setViewMode('map');
      }
    }
  };

  return (
    <div className="page-enter flex flex-col h-[calc(100vh-4rem)] overflow-hidden">
      
      {/* Mobile Toggle Bar */}
      <div className="md:hidden flex border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 justify-around text-xs font-semibold p-2">
        <button
          onClick={() => setViewMode('list')}
          className={`flex items-center gap-1 px-3 py-1.5 rounded-lg ${viewMode === 'list' ? 'bg-primary-50 text-primary-600 dark:bg-primary-950/40' : 'text-slate-500'}`}
        >
          <List size={14} /> Room List
        </button>
        <button
          onClick={() => setViewMode('map')}
          className={`flex items-center gap-1 px-3 py-1.5 rounded-lg ${viewMode === 'map' ? 'bg-primary-50 text-primary-600 dark:bg-primary-950/40' : 'text-slate-500'}`}
        >
          <Map size={14} /> Live Map
        </button>
      </div>

      <div className="flex flex-1 overflow-hidden relative">
        
        {/* SIDEBAR: Properties Listings */}
        <aside className={`w-full md:w-[400px] border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex flex-col shrink-0 transition-all z-10 ${
          viewMode === 'map' ? 'hidden md:flex' : 'flex'
        }`}>
          {/* Filters Form */}
          <form onSubmit={handleFilterSubmit} className="p-4 border-b border-slate-100 dark:border-slate-950 space-y-3 bg-slate-50 dark:bg-slate-900/40">
            <div className="relative">
              <MapPin className="absolute left-3 top-3 text-slate-400" size={14} />
              <input
                type="text"
                placeholder="Search college or location..."
                value={locationQuery}
                onChange={(e) => setLocationQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl text-xs focus:outline-none dark:text-white"
              />
            </div>
            
            <div className="flex gap-2">
              <input
                type="number"
                placeholder="Max rent (₹)"
                value={budgetLimit}
                onChange={(e) => setBudgetLimit(e.target.value)}
                className="w-full px-3 py-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-855 rounded-xl text-xs focus:outline-none dark:text-white"
              />
              <button
                type="submit"
                className="px-4 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1 transition-all"
              >
                <Search size={14} /> Filter
              </button>
            </div>
          </form>

          {/* Results List */}
          <div className="flex-grow overflow-y-auto p-4 space-y-4">
            <div className="flex justify-between items-center text-xs text-slate-400 mb-2">
              <span>Rooms discovered: <b>{properties.length}</b></span>
            </div>

            {loading ? (
              <p className="text-center text-xs text-slate-400 py-8">Fetching listings...</p>
            ) : properties.length > 0 ? (
              properties.map(p => (
                <div
                  key={p.id}
                  onClick={() => centerOnMap(p.latitude, p.longitude)}
                  className="p-3 rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-primary-400 dark:hover:border-primary-500 cursor-pointer transition-all shadow-sm space-y-3"
                >
                  <div className="flex gap-3">
                    <div className="w-16 h-16 bg-slate-100 rounded-lg overflow-hidden shrink-0">
                      {p.images && p.images.length > 0 ? (
                        <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-2xl">🏠</div>
                      )}
                    </div>
                    
                    <div className="min-w-0 flex-grow">
                      <div className="flex items-start justify-between gap-1">
                        <h4 className="font-bold text-xs truncate dark:text-white">{p.name}</h4>
                        <span className="shrink-0 text-[9px] bg-slate-100 dark:bg-slate-800 text-slate-500 px-1.5 py-0.5 rounded uppercase font-bold">
                          {p.type}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400 mt-0.5 truncate flex items-center gap-0.5">
                        <MapPin size={10} /> {p.address}
                      </p>
                      
                      <div className="mt-2 flex gap-2 items-center">
                        <span className="text-[10px] bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400 px-1.5 py-0.5 rounded font-bold flex items-center gap-0.5">
                          <Star size={10} fill="currentColor" /> {p.averageRating}
                        </span>
                        <span className="text-[10px] bg-blue-50 text-blue-700 dark:bg-blue-950/20 dark:text-blue-400 px-1.5 py-0.5 rounded font-bold flex items-center gap-0.5">
                          <ShieldAlert size={10} /> Safety: {p.safetyScore}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-slate-50 dark:border-slate-800/50 flex items-center justify-between">
                    <div>
                      <span className="text-[9px] text-slate-400">Rent</span>
                      <span className="block font-extrabold text-xs text-slate-900 dark:text-white">₹{p.rentAmount}/mo</span>
                    </div>
                    <Link
                      to={`/properties/${p.id}`}
                      className="px-2.5 py-1 text-[10px] bg-primary-50 text-primary-600 hover:bg-primary-100 dark:bg-primary-950/40 dark:text-primary-400 dark:hover:bg-primary-950/60 rounded-md font-semibold transition-colors"
                      onClick={(e) => e.stopPropagation()} // Stop bubbling map centring
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12 text-slate-400 text-xs">
                <MapPin className="mx-auto opacity-30 mb-2" size={24} />
                <p>No listings found matching that query. Try expanding your location filters!</p>
              </div>
            )}
          </div>
        </aside>

        {/* MAP CONTAINER */}
        <div className={`flex-grow h-full relative ${viewMode === 'list' ? 'hidden md:block' : 'block'}`}>
          <div ref={mapRef} className="w-full h-full" id="map-container" />
        </div>

      </div>
    </div>
  );
}
