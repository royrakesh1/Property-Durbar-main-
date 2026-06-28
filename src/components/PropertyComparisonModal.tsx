import React from 'react';
import { Property } from '../types';
import { 
  X, 
  Check, 
  Minus, 
  Scale, 
  MapPin, 
  Coins, 
  Award, 
  Trash2,
  Bookmark,
  ChevronRight,
  Info,
  Layers,
  CheckCircle2,
  Tag
} from 'lucide-react';

interface PropertyComparisonModalProps {
  properties: Property[];
  comparedIds: string[];
  isOpen: boolean;
  onClose: () => void;
  onRemoveId: (id: string) => void;
  onSelectProperty?: (property: Property) => void;
  onStartVirtualTour?: (property: Property) => void;
}

export const PropertyComparisonModal: React.FC<PropertyComparisonModalProps> = ({
  properties,
  comparedIds,
  isOpen,
  onClose,
  onRemoveId,
  onSelectProperty,
  onStartVirtualTour
}) => {
  if (!isOpen) return null;

  // Filter properties to only include those in the comparedIds list
  const comparedProperties = properties.filter(p => comparedIds.includes(p.id));

  // Helper to parse area numeric value (e.g., "3,200 sqft" -> 3200)
  const parseAreaNumeric = (areaStr: string): number => {
    const numbersOnly = areaStr.replace(/[^0-9]/g, '');
    const num = parseInt(numbersOnly, 10);
    return isNaN(num) || num === 0 ? 0 : num;
  };

  // Helper to calculate price per sq ft
  const getPricePerSqFt = (price: number, areaStr: string): string => {
    const areaVal = parseAreaNumeric(areaStr);
    if (areaVal === 0) return 'N/A';
    const rate = Math.round(price / areaVal);
    return `₹${rate.toLocaleString('en-IN')}/sqft`;
  };

  // Get a set of all unique amenities among the compared properties
  const allUniqueAmenities = Array.from(
    new Set(comparedProperties.flatMap(p => p.amenities || []))
  ).sort();

  return (
    <div id="property-comparison-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-6xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col my-8 max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="p-5 bg-gradient-to-r from-indigo-900 to-slate-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="bg-indigo-500/20 p-2 rounded-lg text-indigo-400">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black uppercase tracking-tight">Side-by-Side Technical Comparison</h2>
              <p className="text-xs text-indigo-200">Analyzing {comparedProperties.length} selected physical inventory items</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/15 text-white/85 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Main Content Area */}
        <div className="flex-1 overflow-auto p-6 space-y-6">
          {comparedProperties.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <span className="text-4xl">📊</span>
              <h3 className="text-sm font-bold text-slate-800">No properties selected for technical comparison</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">Select two or more properties from the Collaborative List to compare specs side-by-side.</p>
              <button 
                onClick={onClose}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg"
              >
                Return to Listings
              </button>
            </div>
          ) : (
            <div className="min-w-max md:min-w-0">
              <div className="overflow-x-auto border border-slate-150 rounded-xl bg-white shadow-sm">
                <table className="w-full border-collapse text-left text-xs text-slate-600">
                  
                  {/* Header Row: Images & Actions */}
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-150">
                      <th className="p-4 w-48 font-black text-slate-450 uppercase tracking-widest text-[10px] bg-slate-100/70">
                        Technical Spec
                      </th>
                      {comparedProperties.map(prop => (
                        <th key={prop.id} className="p-4 w-64 border-l border-slate-100 min-w-[240px]">
                          <div className="space-y-3">
                            {/* Card Media with quick actions */}
                            <div className="h-32 rounded-lg overflow-hidden relative bg-slate-100 group">
                              <img 
                                src={prop.images[0] || "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=600"} 
                                alt={prop.title}
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                              <button 
                                onClick={() => onRemoveId(prop.id)}
                                className="absolute top-1.5 right-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 p-1.5 rounded-full hover:scale-105 shadow-sm transition"
                                title="Remove from list"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                              <div className="absolute bottom-2 left-2 bg-slate-900/80 text-white px-2 py-0.5 rounded text-[10px] font-bold font-mono">
                                ID: {prop.id}
                              </div>
                            </div>

                            {/* Property Title */}
                            <div>
                              <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded mr-1.5 ${
                                prop.type === 'Commercial' ? 'bg-indigo-100 text-indigo-800' :
                                prop.type === 'Villa' ? 'bg-purple-100 text-purple-800' :
                                'bg-teal-100 text-teal-800'
                              }`}>
                                {prop.type}
                              </span>
                              <span className="text-[10px] font-mono text-slate-400">
                                {prop.status}
                              </span>
                              <h4 className="font-extrabold text-slate-800 mt-1 text-xs line-clamp-1">
                                {prop.title}
                              </h4>
                            </div>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    
                    {/* Financial Specs Section Header */}
                    <tr className="bg-indigo-50/40">
                      <td colSpan={comparedProperties.length + 1} className="p-2.5 font-extrabold text-indigo-905 text-[10px] uppercase tracking-wider text-left pl-4">
                        💰 Financial Assessment &amp; Pricing
                      </td>
                    </tr>

                    {/* Cost / List Price */}
                    <tr>
                      <td className="p-3.5 font-bold text-slate-705 text-slate-700 bg-slate-50/50">List Price</td>
                      {comparedProperties.map(prop => (
                        <td key={prop.id} className="p-3.5 border-l border-slate-100 font-mono font-bold text-slate-900 text-sm">
                          ₹{prop.price.toLocaleString('en-IN')}
                        </td>
                      ))}
                    </tr>

                    {/* Calculated Price Per Sq Ft */}
                    <tr>
                      <td className="p-3.5 font-bold text-slate-705 text-slate-700 bg-slate-50/50">Unit Price Rate</td>
                      {comparedProperties.map(prop => (
                        <td key={prop.id} className="p-3.5 border-l border-slate-100 font-mono text-slate-500">
                          {getPricePerSqFt(prop.price, prop.area)}
                        </td>
                      ))}
                    </tr>

                    {/* Commission Matrix */}
                    <tr>
                      <td className="p-3.5 font-bold text-slate-705 text-slate-700 bg-slate-50/50">Base Commission %</td>
                      {comparedProperties.map(prop => (
                        <td key={prop.id} className="p-3.5 border-l border-slate-100">
                          <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 font-extrabold rounded">
                            {prop.customCommissionPercentage || 2.5}%
                          </span>
                        </td>
                      ))}
                    </tr>

                    {/* Upline Referral Restrictions */}
                    <tr>
                      <td className="p-3.5 font-bold text-slate-705 text-slate-700 bg-slate-50/50">Multi-Level Payout Tier</td>
                      {comparedProperties.map(prop => (
                        <td key={prop.id} className="p-3.5 border-l border-slate-100">
                          {prop.targetReferralLevel !== undefined ? (
                            <span className="bg-purple-50 text-purple-700 text-[10px] font-black px-2 py-0.5 rounded inline-flex items-center gap-1">
                              💎 Tier {prop.targetReferralLevel} Required
                            </span>
                          ) : (
                            <span className="text-slate-400 italic">No restriction</span>
                          )}
                        </td>
                      ))}
                    </tr>

                    {/* Physical Specs Section Header */}
                    <tr className="bg-blue-50/30">
                      <td colSpan={comparedProperties.length + 1} className="p-2.5 font-extrabold text-blue-900 text-[10px] uppercase tracking-wider text-left pl-4">
                        📐 Physical Built Properties
                      </td>
                    </tr>

                    {/* Square Footage */}
                    <tr>
                      <td className="p-3.5 font-bold text-slate-705 text-slate-700 bg-slate-50/50">Super Built-up Area</td>
                      {comparedProperties.map(prop => (
                        <td key={prop.id} className="p-3.5 border-l border-slate-100 font-semibold font-sans">
                          {prop.area}
                        </td>
                      ))}
                    </tr>

                    {/* Bedrooms */}
                    <tr>
                      <td className="p-3.5 font-bold text-slate-705 text-slate-700 bg-slate-50/50">Bedrooms Layout</td>
                      {comparedProperties.map(prop => (
                        <td key={prop.id} className="p-3.5 border-l border-slate-100">
                          {prop.bedrooms !== undefined ? (
                            <span className="font-medium text-slate-800">{prop.bedrooms} BHK</span>
                          ) : (
                            <span className="text-slate-400 italic">N/A (Plot/Commercial)</span>
                          )}
                        </td>
                      ))}
                    </tr>

                    {/* Bathrooms */}
                    <tr>
                      <td className="p-3.5 font-bold text-slate-705 text-slate-700 bg-slate-50/50">Bathrooms</td>
                      {comparedProperties.map(prop => (
                        <td key={prop.id} className="p-3.5 border-l border-slate-100">
                          {prop.bathrooms !== undefined ? (
                            <span className="font-medium text-slate-800">{prop.bathrooms} Baths</span>
                          ) : (
                            <span className="text-slate-400 italic">N/A</span>
                          )}
                        </td>
                      ))}
                    </tr>

                    {/* Geography Section Header */}
                    <tr className="bg-teal-50/30">
                      <td colSpan={comparedProperties.length + 1} className="p-2.5 font-extrabold text-teal-900 text-[10px] uppercase tracking-wider text-left pl-4">
                        📍 Geographical Metadata
                      </td>
                    </tr>

                    {/* Location */}
                    <tr>
                      <td className="p-3.5 font-bold text-slate-705 text-slate-700 bg-slate-50/50">Detailed Address</td>
                      {comparedProperties.map(prop => (
                        <td key={prop.id} className="p-3.5 border-l border-slate-100 text-slate-500">
                          <div className="flex items-start gap-1">
                            <MapPin className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
                            <span>{prop.location}</span>
                          </div>
                        </td>
                      ))}
                    </tr>

                    {/* City & State */}
                    <tr>
                      <td className="p-3.5 font-bold text-slate-705 text-slate-700 bg-slate-50/50">City &amp; State</td>
                      {comparedProperties.map(prop => (
                        <td key={prop.id} className="p-3.5 border-l border-slate-100">
                          <span className="font-bold text-slate-805 text-slate-800">{prop.city || 'Mumbai'}</span>
                          <span className="text-slate-400 text-[10px] block font-mono">{prop.state || 'Maharashtra'}</span>
                        </td>
                      ))}
                    </tr>

                    {/* Area Name / micro-market */}
                    <tr>
                      <td className="p-3.5 font-bold text-slate-705 text-slate-700 bg-slate-50/50">Micro-Market Area</td>
                      {comparedProperties.map(prop => (
                        <td key={prop.id} className="p-3.5 border-l border-slate-100 font-medium text-slate-705 text-slate-700">
                          {prop.areaName || 'Elite Commercial Zone'}
                        </td>
                      ))}
                    </tr>

                    {/* Amenities Checklist Section Header */}
                    <tr className="bg-amber-50/20">
                      <td colSpan={comparedProperties.length + 1} className="p-2.5 font-extrabold text-amber-900 text-[10px] uppercase tracking-wider text-left pl-4">
                        ⚡ Infrastructure &amp; Amenities Checklist
                      </td>
                    </tr>

                    {/* Dynamic Amenities Mapping */}
                    {allUniqueAmenities.map(amenity => (
                      <tr key={amenity}>
                        <td className="p-3 bg-slate-50/50 font-medium text-slate-600 pl-4">
                          {amenity}
                        </td>
                        {comparedProperties.map(prop => {
                          const hasAmenity = prop.amenities?.includes(amenity);
                          return (
                            <td key={prop.id} className="p-3 border-l border-slate-100">
                              {hasAmenity ? (
                                <div className="inline-flex items-center gap-1.5 text-emerald-600 font-bold">
                                  <CheckCircle2 className="w-4 h-4" />
                                  <span>Provided</span>
                                </div>
                              ) : (
                                <div className="inline-flex items-center gap-1.5 text-slate-400">
                                  <Minus className="w-3.5 h-3.5" />
                                  <span>Not Listed</span>
                                </div>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}

                    {/* Description Paragraph Block */}
                    <tr>
                      <td className="p-3.5 font-bold text-slate-705 text-slate-700 bg-slate-50/50">Broker Notes</td>
                      {comparedProperties.map(prop => (
                        <td key={prop.id} className="p-3.5 border-l border-slate-100 text-slate-500 leading-normal text-[11px] max-w-xs whitespace-normal line-clamp-4 hover:line-clamp-none transition-all">
                          {prop.description}
                        </td>
                      ))}
                    </tr>

                    {/* Action buttons footer */}
                    <tr className="bg-slate-50">
                      <td className="p-4 bg-slate-100/80 font-black text-slate-500 uppercase">Interactive Operations</td>
                      {comparedProperties.map(prop => (
                        <td key={prop.id} className="p-4 border-l border-slate-100">
                          <div className="flex flex-col gap-2">
                            {onSelectProperty && (
                              <button
                                onClick={() => {
                                  onSelectProperty(prop);
                                  onClose();
                                }}
                                className="w-full py-2 bg-indigo-50 hover:bg-slate-900 hover:text-white text-indigo-700 font-extrabold text-[11px] rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer"
                              >
                                View Live Specs / Payouts
                              </button>
                            )}
                            {onStartVirtualTour && (
                              <button
                                onClick={() => {
                                  onStartVirtualTour(prop);
                                  onClose();
                                }}
                                className="w-full py-2 bg-gradient-to-r from-indigo-600 to-indigo-800 hover:from-slate-900 hover:to-slate-950 text-white font-extrabold text-[11px] rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                              >
                                Start Veo AI Tour
                              </button>
                            )}
                          </div>
                        </td>
                      ))}
                    </tr>

                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center shrink-0">
          <p className="text-[10px] text-slate-400 font-mono">
            PropertyDurbar Real Estate Engine • Comparison Matrix V1.2
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => {
                onClose();
              }}
              className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold rounded-lg cursor-pointer transition active:scale-95"
            >
              Close Window
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
