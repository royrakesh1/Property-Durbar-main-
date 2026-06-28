import React, { useEffect, useRef, useState } from 'react';
import { 
  Building, CheckCircle2, Mail, MapPin, Phone, 
  Printer, QrCode, X, Award, ShieldCheck, 
  Clock, Landmark, Briefcase, FileText
} from 'lucide-react';
import QRCode from 'qrcode';
import { Property, User } from '../types';

interface PropertyPrintFlyerProps {
  property: Property;
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  allUsers: User[];
}

export function PropertyPrintFlyer({
  property,
  isOpen,
  onClose,
  currentUser,
  allUsers
}: PropertyPrintFlyerProps) {
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');
  const printContainerRef = useRef<HTMLDivElement>(null);

  // Find listing agent details
  const listingAgent = allUsers.find(u => u.id === property.listedByUserId) || {
    name: 'Prime Alliance Partner',
    email: 'deals@propertydurbar.com',
    role: 'BROKER',
    companyName: 'Realty Syndicate Headquarters',
    referralCode: currentUser.referralCode
  };

  // Format price helper
  const formatPriceInIndianWords = (value: number | string | undefined): string => {
    if (value === undefined || value === null) return '0';
    const num = typeof value === 'string' ? parseFloat(value.replace(/,/g, '')) : value;
    if (isNaN(num) || num <= 0) return '0';
    if (num >= 10000000) {
      const cr = num / 10000000;
      return `${parseFloat(cr.toFixed(3))} Crore`;
    } else if (num >= 100000) {
      const lakh = num / 100000;
      return `${parseFloat(lakh.toFixed(2))} Lacs`;
    } else if (num >= 1000) {
      const k = num / 1000;
      return `${parseFloat(k.toFixed(2))} K`;
    }
    return num.toLocaleString('en-IN');
  };

  // Generate QR code representation
  useEffect(() => {
    if (isOpen) {
      const shareUrl = `${window.location.protocol}//${window.location.host}?property=${encodeURIComponent(property.id)}&ref=${encodeURIComponent(currentUser.referralCode)}`;
      QRCode.toDataURL(
        shareUrl,
        {
          width: 150,
          margin: 1,
          color: {
            dark: '#1e293b', // slate-800
            light: '#ffffff'
          }
        },
        (err, url) => {
          if (!err && url) {
            setQrCodeDataUrl(url);
          }
        }
      );
    }
  }, [isOpen, property, currentUser]);

  // Handle dynamic style injection for print block
  useEffect(() => {
    if (isOpen) {
      const style = document.createElement('style');
      style.id = 'print-flyer-style';
      style.innerHTML = `
        @media print {
          /* Hide all application frames, headers, overlays, and siblings */
          body > * {
            display: none !important;
          }
          html, body {
            background: #ffffff !important;
            color: #000000 !important;
            margin: 0 !important;
            padding: 0 !important;
            height: auto !important;
          }
          /* Re-inject only the print flyer content container at the body root */
          #print-flyer-target {
            display: block !important;
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            background: #ffffff !important;
            color: #000000 !important;
            padding: 20px !important;
            box-shadow: none !important;
            border: none !important;
          }
          #print-flyer-target * {
            visibility: visible !important;
          }
          /* Ensure backgrounds are processed correctly */
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `;
      document.head.appendChild(style);
      return () => {
        const el = document.getElementById('print-flyer-style');
        if (el) el.remove();
      };
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const triggerPrintAction = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto font-sans">
      <div className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl border border-slate-200/80 flex flex-col overflow-hidden max-h-[92vh] transition-all duration-300">
        
        {/* Dynamic preview banner header (does not print) */}
        <div className="bg-slate-900 px-6 py-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 border-b border-slate-800 shrink-0 select-none">
          <div className="text-left">
            <span className="text-[10px] bg-indigo-500/25 border border-indigo-400/40 text-indigo-300 font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
              System PDF Tool
            </span>
            <h3 className="text-sm md:text-base font-extrabold text-white mt-1">
              Premium Property Brochure Generator
            </h3>
            <p className="text-[11px] text-slate-400">Ready to print or save as a digital property spec-sheet.</p>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={triggerPrintAction}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-md transition duration-150 flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Print / Save PDF Flyer
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-bold text-xs rounded-xl transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable live preview view (prints cleanly) */}
        <div className="flex-grow overflow-y-auto bg-slate-100 p-5 md:p-8 flex justify-center">
          
          {/* Printable Page Frame Block */}
          <div 
            ref={printContainerRef}
            id="print-flyer-target"
            className="w-full max-w-3xl bg-white rounded-xl shadow-lg border border-slate-205 p-6 md:p-10 text-left select-text relative space-y-6 flex flex-col justify-between"
            style={{ minHeight: '1000px' }}
          >
            
            {/* Top Border Header Trim */}
            <div className="absolute top-0 inset-x-0 h-2.5 bg-gradient-to-r from-indigo-750 via-indigo-600 to-emerald-500 rounded-t-xl" />

            <div>
              {/* BRANDING/LETTERHEAD HEADER SECTION */}
              <div className="border-b-2 border-slate-200 pb-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-indigo-650 flex items-center justify-center text-white text-base font-black">
                      PD
                    </div>
                    <div>
                      <h1 className="text-xl font-black text-slate-900 tracking-tight font-sans">
                        PROPERTY DURBAR
                      </h1>
                      <p className="text-[9px] uppercase font-extrabold text-indigo-600 tracking-widest leading-none">
                        Co-Broking B2B Syndicate Exchange
                      </p>
                    </div>
                  </div>
                  <p className="text-[9px] text-slate-450 leading-relaxed font-mono">
                    System ID: {property.id} &bull; Generated: {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                </div>

                <div className="text-right sm:text-right">
                  <span className="inline-block bg-slate-100 text-slate-800 text-[10px] font-black tracking-widest uppercase border border-slate-200 px-3 py-1 rounded-sm">
                    Syndicate Spec Sheet
                  </span>
                  <div className="text-[9px] text-emerald-600 font-extrabold flex items-center gap-1 justify-end mt-1.5 uppercase font-mono">
                    <ShieldCheck className="w-3.5 h-3.5" /> Title Deed Audited Verified
                  </div>
                </div>
              </div>

              {/* PROPERTY TITLE & IMAGE BRIEF */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-2">
                
                {/* Visual Frame */}
                <div className="md:col-span-5 h-56 bg-slate-50 border border-slate-200 rounded-xl overflow-hidden relative">
                  <img 
                    src={property.images[0]} 
                    alt={property.title} 
                    className="w-full h-full object-cover" 
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-3 left-3 flex gap-1.5">
                    <span className="bg-indigo-600 text-white text-[9px] font-black px-2 py-0.5 rounded-sm uppercase tracking-wide">
                      {property.type}
                    </span>
                    {property.listingCategory && property.listingCategory !== 'Free' && (
                      <span className="bg-amber-500 text-white text-[9px] font-black px-2 py-0.5 rounded-sm uppercase tracking-wide">
                        ★ {property.listingCategory}
                      </span>
                    )}
                  </div>
                </div>

                {/* Listing Context */}
                <div className="md:col-span-7 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <h2 className="text-lg md:text-xl font-black text-slate-900 leading-tight">
                      {property.title}
                    </h2>
                    <p className="text-slate-500 text-xs flex items-start gap-1 font-semibold leading-relaxed">
                      <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{property.location}</span>
                    </p>
                  </div>

                  {/* Pricing Matrix Highlight */}
                  <div className="grid grid-cols-2 gap-3 bg-slate-50 border border-slate-150 p-3.5 rounded-xl">
                    <div className="border-r border-slate-200 pr-2">
                      <span className="block text-[9px] uppercase tracking-wider font-extrabold text-slate-400 leading-none mb-1">
                        Offtake Price
                      </span>
                      <strong className="text-base font-black text-slate-900 block font-mono">
                        ₹{property.price.toLocaleString('en-IN')}
                      </strong>
                      <span className="text-[8.5px] font-extrabold text-indigo-700 bg-indigo-50 border border-indigo-100/50 px-1 py-0.5 mt-1 rounded inline-block">
                        {formatPriceInIndianWords(property.price)}
                      </span>
                    </div>

                    <div className="pl-1">
                      <span className="block text-[9px] uppercase tracking-wider font-extrabold text-slate-400 leading-none mb-1">
                        Est. Market Value
                      </span>
                      <strong className="text-base font-black text-slate-900 block font-mono">
                        ₹{(property.marketPrice || property.price).toLocaleString('en-IN')}
                      </strong>
                      <span className="text-[8.5px] font-extrabold text-slate-500 bg-slate-100 border border-slate-200 px-1 py-0.5 mt-1 rounded inline-block">
                        {formatPriceInIndianWords(property.marketPrice || property.price)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* PHYSICAL SPEC SHEET BENTO GRID */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6">
                <div className="bg-slate-50 border border-slate-150 p-3 rounded-lg flex flex-col justify-between">
                  <span className="text-[8.5px] uppercase font-black tracking-wider text-slate-400 leading-none">
                    Carpet Area Sizing
                  </span>
                  <strong className="text-xs font-black text-slate-800 block font-mono mt-1.5">
                    {property.area}
                  </strong>
                </div>

                <div className="bg-slate-50 border border-slate-150 p-3 rounded-lg flex flex-col justify-between">
                  <span className="text-[8.5px] uppercase font-black tracking-wider text-slate-400 leading-none">
                    Interior Configuration
                  </span>
                  <strong className="text-xs font-black text-slate-800 block mt-1.5">
                    {property.bedrooms ? `${property.bedrooms} Bed & ${property.bathrooms || property.bedrooms} Bath` : 'Plot Layout Spec'}
                  </strong>
                </div>

                <div className="bg-slate-50 border border-slate-150 p-3 rounded-lg flex flex-col justify-between">
                  <span className="text-[8.5px] uppercase font-black tracking-wider text-slate-400 leading-none">
                    Co-Broking B2B Split
                  </span>
                  <strong className="text-xs font-black text-emerald-600 block mt-1.5">
                    {property.customCommissionPercentage || 3}% Outright Comm.
                  </strong>
                </div>

                <div className="bg-slate-50 border border-slate-150 p-3 rounded-lg flex flex-col justify-between">
                  <span className="text-[8.5px] uppercase font-black tracking-wider text-slate-400 leading-none">
                    Regulatory Integrity
                  </span>
                  <strong className="text-xs font-black text-slate-800 block mt-1.5">
                    RERA Compliant Audited
                  </strong>
                </div>
              </div>

              {/* ASSET BACKGROUND SUMMARY */}
              <div className="space-y-2 pt-6">
                <h3 className="text-[10px] uppercase font-black tracking-widest text-slate-400 border-b border-slate-100 pb-1.5">
                  Executive Asset Summary
                </h3>
                <p className="text-xs text-slate-650 leading-relaxed font-medium select-text">
                  {property.description}
                </p>
              </div>

              {/* MAPPED GEOGRAPHY BREAKDOWN */}
              <div className="space-y-2.5 pt-6">
                <h3 className="text-[10px] uppercase font-black tracking-widest text-slate-400 border-b border-slate-100 pb-1.5">
                  Geography Specifications
                </h3>
                <div className="grid grid-cols-3 gap-2 bg-slate-50 border border-slate-200/60 p-3 rounded-xl text-xs">
                  <div>
                    <span className="text-[8.5px] font-bold text-slate-400 uppercase">State/Territory</span>
                    <strong className="text-slate-800 block font-bold truncate mt-0.5">{property.state || 'Maharashtra'}</strong>
                  </div>
                  <div>
                    <span className="text-[8.5px] font-bold text-slate-400 uppercase">City / District</span>
                    <strong className="text-slate-800 block font-bold truncate mt-0.5">{property.city || 'Mumbai'}</strong>
                  </div>
                  <div>
                    <span className="text-[8.5px] font-bold text-slate-400 uppercase">Local Locality Area</span>
                    <strong className="text-slate-800 block font-bold truncate mt-0.5">{property.areaName || 'Worli'}</strong>
                  </div>
                </div>
              </div>

              {/* AMENITIES CHECKFLOW */}
              <div className="space-y-3 pt-6">
                <h3 className="text-[10px] uppercase font-black tracking-widest text-slate-400 border-b border-slate-100 pb-1.5">
                  Verified Physical Commodities
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs text-slate-700 font-bold">
                  {property.amenities.map((am, idx) => (
                    <span key={idx} className="flex items-center gap-1 text-slate-700">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" /> {am}
                    </span>
                  ))}
                </div>
              </div>

              {/* FLOOR PLAN INSERT (IF ATTACHED) */}
              {property.floorPlan && (
                <div className="space-y-3 pt-6 break-inside-avoid">
                  <h3 className="text-[10px] uppercase font-black tracking-widest text-slate-400 border-b border-slate-100 pb-1.5">
                    Floor Plan layout Blueprint (Architectural)
                  </h3>
                  <div className="border border-slate-200 p-2 rounded-xl bg-slate-50 flex items-center justify-center overflow-hidden h-44">
                    <img 
                      src={property.floorPlan} 
                      alt="Floor plan preview" 
                      className="max-h-full max-w-full object-contain"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* SYNDICATE SECURITY BARCODE & STAMP */}
            <div className="border-t-2 border-slate-200 pt-5 mt-10 grid grid-cols-1 md:grid-cols-12 gap-5 break-inside-avoid">
              
              {/* Agent Attribution Card */}
              <div className="md:col-span-8 flex items-center gap-3 bg-slate-50 border border-slate-150 p-3 rounded-xl">
                <img 
                  src={(listingAgent as any).avatar || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=120'} 
                  alt="Listing Executive Partner" 
                  className="w-11 h-11 rounded-full object-cover border border-slate-200 shrink-0"
                  referrerPolicy="no-referrer"
                />
                <div className="text-left font-sans">
                  <span className="text-[8.5px] font-black uppercase text-indigo-600 font-mono leading-none block">
                    Assigned Exchange Executive
                  </span>
                  <h4 className="text-xs font-black text-slate-800 leading-tight mt-0.5">
                    {listingAgent.name}
                  </h4>
                  <p className="text-[10px] text-slate-500 leading-tight">
                    {(listingAgent as any).companyName || 'Prime Network Broker'} &bull; ID: {listingAgent.referralCode}
                  </p>
                  <p className="text-[9px] text-slate-400 flex items-center gap-1.5 mt-1 font-mono">
                    <span>✉ {listingAgent.email}</span>
                  </p>
                </div>
              </div>

              {/* QR Verification Routing Point */}
              <div className="md:col-span-4 flex items-center justify-end gap-3.5 border-l border-slate-150 pl-0 md:pl-5">
                <div className="text-right text-slate-500 space-y-1">
                  <span className="text-[8px] font-black uppercase tracking-widest text-slate-400 block font-mono">
                    Scan for Live Verification
                  </span>
                  <p className="text-[9px] text-slate-450 leading-tight leading-relaxed max-w-[130px] font-sans font-medium">
                    Scans directly to original authenticated listing node in Broker Portal app.
                  </p>
                </div>
                <div className="w-16 h-16 border border-slate-200 rounded p-0.5 bg-white flex items-center justify-center shrink-0">
                  {qrCodeDataUrl ? (
                    <img src={qrCodeDataUrl} alt="Attribution QR Tracker" className="w-full h-full object-contain" />
                  ) : (
                    <QrCode className="w-10 h-10 text-slate-300" />
                  )}
                </div>
              </div>

            </div>

            {/* Bottom Barcode Aesthetic */}
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[8px] text-slate-400 font-mono">
              <span>SECURITY EXCHANGE PROTOCOL: #{(property.id || 'x').substring(0, 8).toUpperCase()}-{currentUser.referralCode} &bull; CO-BROKING EXCLUSIVE</span>
              <span className="tracking-widest font-black">||||| | |||| || || | |||| |||| ||</span>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
