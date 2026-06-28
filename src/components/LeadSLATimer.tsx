import React, { useState, useEffect } from 'react';
import { Clock, AlertTriangle, CheckCircle, ShieldAlert } from 'lucide-react';

interface LeadSLATimerProps {
  id: string;
  timestamp: string;
  status: 'New' | 'Assigned' | 'In Progress' | 'Converted' | 'Lost';
}

export const LeadSLATimer: React.FC<LeadSLATimerProps> = ({ id, timestamp, status }) => {
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);

  useEffect(() => {
    // If status is not 'New', the lead is being processed/handled (SLA met/paused)
    if (status !== 'New') {
      // Calculate a stable elapsed time when handled
      const receivedDate = new Date(timestamp).getTime();
      // Use a seed or fixed calculation based on id/timestamp to make the frozen time deterministic
      const simulatedHandledOffsetMs = Math.abs(id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) * 15000);
      const secondsAtHandling = Math.max(120, Math.floor(simulatedHandledOffsetMs / 1000));
      setElapsedSeconds(secondsAtHandling);
      return;
    }

    const calculateElapsed = () => {
      const receivedTime = new Date(timestamp).getTime();
      const now = Date.now();
      const diffSecs = Math.max(0, Math.floor((now - receivedTime) / 1000));
      setElapsedSeconds(diffSecs);
    };

    // Calculate immediately
    calculateElapsed();

    const intervalId = setInterval(calculateElapsed, 1000);
    return () => clearInterval(intervalId);
  }, [timestamp, status, id]);

  const SLA_LIMIT_SECS = 3600; // 60 minutes SLA
  const percentage = Math.min(100, (elapsedSeconds / SLA_LIMIT_SECS) * 100);

  // Determine color theme based on elapsed time and status
  let barColorClass = 'bg-emerald-500';
  let textColorClass = 'text-emerald-700';
  let bgColorClass = 'bg-emerald-50/50 border-emerald-100';
  let statusText = 'SLA Under Control';
  let IconComponent = Clock;

  if (status !== 'New') {
    barColorClass = 'bg-indigo-500';
    textColorClass = 'text-indigo-700 bg-indigo-50/50';
    bgColorClass = 'bg-indigo-50/10 border-indigo-150';
    statusText = 'SLA Met (Assigned/In Progress)';
    IconComponent = CheckCircle;
  } else if (elapsedSeconds >= SLA_LIMIT_SECS) {
    barColorClass = 'bg-rose-600 animate-pulse';
    textColorClass = 'text-rose-700 font-black animate-pulse';
    bgColorClass = 'bg-rose-50 border-rose-200 animate-pulse';
    statusText = '🚨 SLA BREACHED';
    IconComponent = ShieldAlert;
  } else if (elapsedSeconds >= SLA_LIMIT_SECS * 0.85) {
    barColorClass = 'bg-amber-600';
    textColorClass = 'text-amber-700 font-extrabold';
    bgColorClass = 'bg-amber-50 border-amber-200';
    statusText = '⚠️ Critical (SLA Near Breach)';
    IconComponent = AlertTriangle;
  } else if (elapsedSeconds >= SLA_LIMIT_SECS * 0.5) {
    barColorClass = 'bg-yellow-500';
    textColorClass = 'text-yellow-800 font-bold';
    bgColorClass = 'bg-yellow-50 border-yellow-100';
    statusText = '⚡ Warning (SLA 50% Elapsed)';
    IconComponent = AlertTriangle;
  }

  // Format dynamic elapsed display string
  const formatTime = (totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;

    let timeStr = '';
    if (hrs > 0) {
      timeStr += `${hrs}h `;
    }
    timeStr += `${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
    return timeStr;
  };

  return (
    <div 
      className={`p-3.5 rounded-xl border ${bgColorClass} font-sans mt-3 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all duration-300`}
      id={`lead-sla-tracker-${id}`}
    >
      {/* Timer text & description */}
      <div className="space-y-1">
        <div className="flex items-center gap-1.5 flex-wrap">
          <IconComponent className={`w-4 h-4 ${status !== 'New' ? 'text-indigo-600' : elapsedSeconds >= SLA_LIMIT_SECS ? 'text-rose-600 animate-bounce' : 'text-slate-500'}`} />
          <span className={`text-[11px] uppercase tracking-wider font-extrabold ${textColorClass}`}>
            {statusText}
          </span>
          {status === 'New' && elapsedSeconds < SLA_LIMIT_SECS && (
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" />
          )}
        </div>
        <div className="flex items-baseline gap-1">
          <span className="text-[10px] text-slate-450 uppercase font-black">Received Time Elapsed:</span>
          <span className="text-xs font-mono font-black text-slate-800">{formatTime(elapsedSeconds)}</span>
          <span className="text-[10px] text-slate-400 font-medium">/ 60m SLA target</span>
        </div>
      </div>

      {/* SLA Visual Progress Bar Gauge */}
      <div className="w-full md:w-48 space-y-1 shrink-0">
        <div className="flex justify-between items-center text-[10px] font-bold text-slate-400">
          <span>SLA Progress</span>
          <span>{status !== 'New' ? 'MET' : `${Math.round(percentage)}%`}</span>
        </div>
        <div className="h-2 w-full bg-slate-200/70 rounded-full overflow-hidden border border-slate-100">
          <div 
            className={`h-full rounded-full transition-all duration-1000 ${barColorClass}`}
            style={{ width: `${status !== 'New' ? 100 : percentage}%` }}
          />
        </div>
      </div>
    </div>
  );
};
