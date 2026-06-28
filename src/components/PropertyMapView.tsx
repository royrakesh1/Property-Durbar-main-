import React, { useState, useMemo } from 'react';
import { APIProvider, Map as GoogleMap, AdvancedMarker, InfoWindow, useAdvancedMarkerRef, Pin } from '@vis.gl/react-google-maps';
import { Property } from '../types';
import { MapPin, Building, Key, AlertCircle, Info, ChevronRight, Sparkles, Navigation } from 'lucide-react';

interface PropertyMapViewProps {
  properties: Property[];
  onSelectProperty: (property: Property) => void;
}

const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  '';

const hasValidKey = Boolean(API_KEY) && API_KEY !== 'YOUR_API_KEY' && API_KEY.trim() !== '';

// Format currency in lacs/crores
function formatPriceInIndianWords(priceNum: number): string {
  if (priceNum >= 10000000) {
    return `₹${(priceNum / 10000000).toFixed(2)} Cr`;
  }
  if (priceNum >= 100000) {
    return `₹${(priceNum / 100000).toFixed(2)} Lacs`;
  }
  return `₹${priceNum.toLocaleString()}`;
}

export default function PropertyMapView({ properties, onSelectProperty }: PropertyMapViewProps) {
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [hoveredProperty, setHoveredProperty] = useState<Property | null>(null);
  const [activeMarkerRef, activeMarker] = useAdvancedMarkerRef();

  // Filter properties with coordinates
  const validProperties = useMemo(() => {
    return properties.filter(p => p.latitude !== undefined && p.longitude !== undefined);
  }, [properties]);

  // Calculate center based on valid properties
  const mapCenter = useMemo(() => {
    if (validProperties.length > 0) {
      const sumLat = validProperties.reduce((acc, p) => acc + p.latitude!, 0);
      const sumLng = validProperties.reduce((acc, p) => acc + p.longitude!, 0);
      return {
        lat: sumLat / validProperties.length,
        lng: sumLng / validProperties.length
      };
    }
    // Default center to central India (Nagpur/Jabalpur area)
    return { lat: 21.1458, lng: 79.0882 };
  }, [validProperties]);

  // Handle pin colors based on listing categories
  const getMarkerPinColor = (category?: string) => {
    switch (category) {
      case 'Urgent Sale':
        return '#EF4444'; // Red
      case 'Verified':
        return '#10B981'; // Emerald
      case 'Featured':
        return '#6366F1'; // Indigo
      default:
        return '#64748B'; // Slate (Free/Normal)
    }
  };

  const getMarkerPinGlyph = (category?: string) => {
    switch (category) {
      case 'Urgent Sale':
        return '🚨';
      case 'Verified':
        return '🛡️';
      case 'Featured':
        return '⭐';
      default:
        return '🏠';
    }
  };

  if (!hasValidKey) {
    return (
      <div className="bg-slate-900 text-white rounded-2xl border border-indigo-500/10 shadow-xl overflow-hidden flex flex-col lg:flex-row h-[600px] text-left">
        {/* Left Side: Onboarding Guidelines and instructions */}
        <div className="lg:w-2/5 p-6 md:p-8 flex flex-col justify-between bg-slate-950 border-r border-slate-800 shrink-0">
          <div className="space-y-4">
            <span className="bg-amber-500/10 text-amber-400 border border-amber-500/25 text-[9.5px] uppercase font-black px-2.5 py-1 rounded-full font-mono tracking-wider inline-block">
              ⚠️ GOOGLE MAPS API KEY SETUP REQUIRED
            </span>
            <div className="space-y-1.5">
              <h3 className="text-lg font-black text-white tracking-tight flex items-center gap-1.5">
                <Sparkles className="w-5 h-5 text-amber-400" /> Interactive Geographic Feed
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed font-medium">
                Unlock fully immersive 2D/3D satellite property maps, neighborhood boundaries, and custom distance calculators.
              </p>
            </div>

            <div className="space-y-3.5 pt-4">
              <div className="flex gap-2.5 items-start">
                <span className="text-[10px] w-5 h-5 bg-amber-500/15 border border-amber-500/30 text-amber-400 font-extrabold flex items-center justify-center rounded-full shrink-0">1</span>
                <div>
                  <h4 className="text-xs font-black uppercase text-slate-200">Get an API Key</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5 font-medium leading-relaxed">
                    Create a project on the Google Cloud Console to acquire a Maps Platform key:
                    <a 
                      href="https://console.cloud.google.com/google/maps-apis/start?utm_campaign=gmp-code-assist-ais" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-amber-400 hover:text-amber-300 font-bold ml-1 inline-flex items-center gap-0.5 hover:underline"
                    >
                      Retrieve Key <ChevronRight className="w-3 h-3" />
                    </a>
                  </p>
                </div>
              </div>

              <div className="flex gap-2.5 items-start">
                <span className="text-[10px] w-5 h-5 bg-amber-500/15 border border-amber-500/30 text-amber-400 font-extrabold flex items-center justify-center rounded-full shrink-0">2</span>
                <div>
                  <h4 className="text-xs font-black uppercase text-slate-200">Inject Into Secrets Console</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed font-medium">
                    Paste your credentials into the AI Studio platform workspace.
                  </p>
                  <ul className="text-[10.5px] text-slate-450 text-slate-400 mt-1.5 list-disc pl-4 space-y-1 font-semibold">
                    <li>Open <strong className="text-slate-200">Settings</strong> (⚙️ gear icon, top right corner)</li>
                    <li>Select <strong className="text-slate-200">Secrets</strong> tab</li>
                    <li>Add key <code className="bg-slate-800 text-amber-300 font-bold font-mono px-1 rounded text-[10px]">GOOGLE_MAPS_PLATFORM_KEY</code></li>
                    <li>Paste your key code &amp; save</li>
                  </ul>
                </div>
              </div>

              <div className="flex gap-2.5 items-start">
                <span className="text-[10px] w-5 h-5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-extrabold flex items-center justify-center rounded-full shrink-0">3</span>
                <div>
                  <h4 className="text-xs font-black uppercase text-emerald-300">Automatic Deployment hot swap</h4>
                  <p className="text-[11px] text-slate-450 text-slate-400 leading-normal font-semibold">
                    The compiler swaps the key dynamically in real-time. No manual page refresh is required!
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 border border-indigo-500/10 rounded-xl p-3.5 flex items-center gap-2.5 mt-4">
            <Info className="w-4 h-4 text-indigo-400 shrink-0" />
            <p className="text-[10px] text-indigo-200 leading-relaxed font-semibold">
              Mock GPS Coordinates and radar trackers reside locally inside the workspace to simulate live geofences immediately.
            </p>
          </div>
        </div>

        {/* Right Side: High-fidelity Vector Plotting Simulation Map Interface */}
        <div className="flex-1 relative bg-slate-950 flex flex-col justify-between overflow-hidden p-6">
          {/* Radial radar grid representing dynamic coordinates */}
          <div className="absolute inset-0 opacity-[0.06] pointer-events-none bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-indigo-500 via-transparent to-transparent"></div>
          
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            {/* Mock coordinate grid gridlines */}
            <div className="w-[450px] h-[450px] rounded-full border border-indigo-500/20 flex items-center justify-center relative animate-pulse-subtle">
              <div className="w-[300px] h-[300px] rounded-full border border-indigo-400/20 flex items-center justify-center">
                <div className="w-[150px] h-[150px] rounded-full border border-indigo-300/10"></div>
              </div>
              <div className="absolute top-0 bottom-0 left-1/2 w-[1px] bg-indigo-500/10"></div>
              <div className="absolute left-0 right-0 top-1/2 h-[1px] bg-indigo-500/10"></div>
            </div>
          </div>

          {/* Top Info Bar */}
          <div className="relative z-10 bg-slate-900/90 border border-slate-800/80 backdrop-blur-md px-4 py-2.5 rounded-xl flex items-center justify-between shadow-md">
            <div className="flex items-center gap-2.5">
              <div className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse"></div>
              <div>
                <span className="text-[10px] uppercase font-black text-slate-300 tracking-wider">Active Geofenced Simulation</span>
                <span className="text-[11px] text-slate-400 block font-medium">Rendering local Indian state coordinates</span>
              </div>
            </div>
            <span className="bg-slate-800 border border-slate-700 text-slate-300 text-[10px] font-mono px-2 py-1 rounded font-bold">
              {validProperties.length} Properties Configured
            </span>
          </div>

          {/* Simulated Markers Canvas */}
          <div className="relative z-10 flex-1 my-6 flex items-center justify-center min-h-[300px]">
            {/* Render mock interactive locator cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 w-full self-center">
              {validProperties.slice(0, 3).map((prop, idx) => {
                const color = getMarkerPinColor(prop.listingCategory);
                const glyph = getMarkerPinGlyph(prop.listingCategory);
                return (
                  <div 
                    key={prop.id} 
                    className="bg-slate-900/95 border border-slate-800 hover:border-indigo-500/30 rounded-xl p-4 cursor-pointer transition shadow-md hover:shadow-lg flex flex-col justify-between space-y-3 relative group text-left"
                    onClick={() => {
                      setSelectedProperty(prop);
                      onSelectProperty(prop);
                    }}
                  >
                    <div className="space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <span 
                          className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase"
                          style={{ backgroundColor: `${color}15`, color: color, border: `1px solid ${color}30` }}
                        >
                          {prop.listingCategory || 'Standard'}
                        </span>
                        <span className="text-[11px] font-mono font-bold text-slate-500 shrink-0">
                          {prop.latitude?.toFixed(4)}, {prop.longitude?.toFixed(4)}
                        </span>
                      </div>
                      <h4 className="text-xs font-black text-white group-hover:text-indigo-400 transition line-clamp-1">
                        {prop.title}
                      </h4>
                      <p className="text-[11px] text-slate-400 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-indigo-400 shrink-0" /> {prop.areaName}, {prop.city}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-slate-800/60 mt-2">
                      <strong className="text-xs text-indigo-300 font-extrabold font-mono">
                        {formatPriceInIndianWords(prop.price)}
                      </strong>
                      <span className="text-[10px] text-indigo-400 font-bold group-hover:translate-x-1 transition-transform flex items-center">
                        Inspect Unit Details {glyph}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Map Status Footer */}
          <div className="relative z-10 text-center text-[11px] text-slate-450 text-slate-450 border-t border-slate-900 pt-3 bg-slate-950/80 p-2 rounded-lg">
            🗺️ Click check-ins or coordinates above. Custom mock pins represent true coordinates mapped natively under the coordinate grid.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-100 rounded-2xl overflow-hidden shadow-lg border border-slate-200 h-[600px] flex flex-col md:flex-row text-left">
      {/* Search & Selection Side Panel */}
      <div className="md:w-80 bg-white border-r border-slate-200 flex flex-col max-h-full overflow-hidden shrink-0">
        <div className="p-4 border-b border-indigo-50 bg-indigo-50/10">
          <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight flex items-center gap-1.5">
            <Navigation className="w-4 h-4 text-indigo-600 animate-pulse" /> Live Property Pins
          </h3>
          <p className="text-[11.5px] text-slate-500 mt-0.5 font-medium">
            Active geographical markers verified by GPS coordinates.
          </p>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-2 space-y-1.5">
          {validProperties.length === 0 ? (
            <div className="p-8 text-center text-slate-450 text-slate-400 font-sans space-y-1.5 pt-12">
              <AlertCircle className="w-8 h-8 mx-auto text-slate-300" />
              <p className="text-xs font-bold uppercase">No Coordinate Geofences</p>
              <p className="text-[10.5px] leading-normal font-medium leading-relaxed">
                None of the current search-matched property items contain spatial Lat/Lng coordinates. Open "Add Asset Listing" to attach coordinates.
              </p>
            </div>
          ) : (
            validProperties.map(prop => {
              const isSelected = selectedProperty?.id === prop.id;
              const color = getMarkerPinColor(prop.listingCategory);
              return (
                <div
                  key={prop.id}
                  onClick={() => setSelectedProperty(prop)}
                  onMouseEnter={() => setHoveredProperty(prop)}
                  onMouseLeave={() => setHoveredProperty(null)}
                  className={`p-3 rounded-lg border text-left cursor-pointer transition-all ${
                    isSelected 
                      ? 'bg-indigo-50/50 border-indigo-405 border-indigo-500/80 shadow-[0_4px_12px_-2px_rgba(79,70,229,0.08)]' 
                      : 'bg-white border-slate-100 hover:border-slate-300 hover:bg-slate-50/40'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <span 
                        className="text-[9px] font-black px-1.5 py-0.5 rounded-full uppercase border"
                        style={{ backgroundColor: `${color}10`, color: color, borderColor: `${color}30` }}
                      >
                        {prop.listingCategory || 'Free'}
                      </span>
                      <span className="text-[9.5px] font-mono text-slate-400 font-semibold">
                        {prop.city}
                      </span>
                    </div>
                    <h4 className="text-xs font-black text-slate-800 line-clamp-1 leading-tight">
                      {prop.title}
                    </h4>
                    <p className="text-[11px] text-slate-550 text-slate-500 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" /> {prop.areaName}
                    </p>
                    <div className="flex items-center justify-between pt-1 border-t border-slate-100 mt-2">
                      <strong className="text-xs text-indigo-600 font-black">
                        {formatPriceInIndianWords(prop.price)}
                      </strong>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectProperty(prop);
                        }}
                        className="text-[10px] text-indigo-650 hover:text-indigo-805 font-bold hover:underline cursor-pointer"
                      >
                        View Unit Details →
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Map Element Stage Container */}
      <div className="flex-1 relative bg-slate-100">
        <APIProvider apiKey={API_KEY} version="weekly">
          <GoogleMap
            defaultCenter={mapCenter}
            defaultZoom={validProperties.length > 1 ? 5 : 12}
            mapId="DEMO_MAP_ID"
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            style={{ width: '100%', height: '100%' }}
          >
            {validProperties.map(prop => {
              const isSelected = selectedProperty?.id === prop.id;
              const color = getMarkerPinColor(prop.listingCategory);
              const glyph = getMarkerPinGlyph(prop.listingCategory);

              return (
                <AdvancedMarker
                  key={prop.id}
                  position={{ lat: prop.latitude!, lng: prop.longitude! }}
                  onClick={() => setSelectedProperty(prop)}
                >
                  <Pin 
                    background={color}
                    borderColor="#ffffff"
                    glyphColor="#ffffff"
                    glyph={glyph}
                    scale={isSelected ? 1.25 : 1.0}
                  />
                </AdvancedMarker>
              );
            })}

            {selectedProperty && (
              <InfoWindow
                position={{ lat: selectedProperty.latitude!, lng: selectedProperty.longitude! }}
                onCloseClick={() => setSelectedProperty(null)}
              >
                <div className="p-1 max-w-[200px] text-left space-y-1.5 font-sans">
                  {selectedProperty.images?.[0] && (
                    <img 
                      src={selectedProperty.images[0]} 
                      alt={selectedProperty.title} 
                      className="w-full h-24 object-cover rounded-md"
                    />
                  )}
                  <h4 className="text-xs font-black text-slate-900 line-clamp-1">
                    {selectedProperty.title}
                  </h4>
                  <p className="text-[10.5px] text-slate-600 leading-normal line-clamp-2">
                    {selectedProperty.description}
                  </p>
                  <div className="flex items-center justify-between pt-1 border-t border-slate-100 mt-1">
                    <strong className="text-xs text-indigo-600 font-extrabold font-mono">
                      {formatPriceInIndianWords(selectedProperty.price)}
                    </strong>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectProperty(selectedProperty);
                        setSelectedProperty(null);
                      }}
                      className="text-[9.5px] bg-slate-900 hover:bg-slate-800 text-white font-bold px-2 py-1 rounded"
                    >
                      Inspect
                    </button>
                  </div>
                </div>
              </InfoWindow>
            )}
          </GoogleMap>
        </APIProvider>
      </div>
    </div>
  );
}
