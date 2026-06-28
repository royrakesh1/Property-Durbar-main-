import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Wallet, ArrowUpRight, ArrowDownLeft } from 'lucide-react';

interface WalletBalanceCounterProps {
  balance: number;
  onClick: () => void;
  isMobile?: boolean;
}

interface FloatingBadge {
  id: string;
  amount: number;
  type: 'CREDIT' | 'DEBIT';
}

export const WalletBalanceCounter: React.FC<WalletBalanceCounterProps> = ({
  balance,
  onClick,
  isMobile = false,
}) => {
  const [displayBalance, setDisplayBalance] = useState<number>(balance);
  const [pulseType, setPulseType] = useState<'credit' | 'debit' | null>(null);
  const [floatingBadges, setFloatingBadges] = useState<FloatingBadge[]>([]);
  
  const prevBalanceRef = useRef<number>(balance);

  useEffect(() => {
    const prev = prevBalanceRef.current;
    if (prev === balance) return;

    // Determine credit or debit
    const diff = balance - prev;
    const type = diff > 0 ? 'credit' : 'debit';
    setPulseType(type);

    // Spawn a floating micro badge
    const badgeId = `badge_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    setFloatingBadges(prevBadges => [
      ...prevBadges,
      {
        id: badgeId,
        amount: Math.abs(diff),
        type: diff > 0 ? 'CREDIT' : 'DEBIT',
      }
    ]);

    // Cleanup badge after animation finishes
    setTimeout(() => {
      setFloatingBadges(current => current.filter(b => b.id !== badgeId));
    }, 1800);

    // Smooth numeric counter interpolation using RAF tween
    const startVal = prev;
    const endVal = balance;
    const duration = 750; // 750ms interpolation
    const startTime = performance.now();
    let animFrame: number;

    const animateNumber = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Cubic ease out formula
      const easeOutCubic = 1 - Math.pow(1 - progress, 3);
      const currentVal = Math.round(startVal + (endVal - startVal) * easeOutCubic);
      
      setDisplayBalance(currentVal);

      if (progress < 1) {
        animFrame = requestAnimationFrame(animateNumber);
      } else {
        setDisplayBalance(endVal);
        setPulseType(null);
      }
    };

    animFrame = requestAnimationFrame(animateNumber);
    prevBalanceRef.current = balance;

    return () => {
      cancelAnimationFrame(animFrame);
    };
  }, [balance]);

  // Design CSS based on active pulse state
  let pulseClasses = '';
  if (pulseType === 'credit') {
    pulseClasses = 'ring-2 ring-emerald-400 bg-emerald-600 border-emerald-500 scale-105';
  } else if (pulseType === 'debit') {
    pulseClasses = 'ring-2 ring-rose-400 bg-rose-600 border-rose-500 scale-95';
  } else {
    pulseClasses = isMobile 
      ? 'bg-amber-500 hover:bg-amber-600' 
      : 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 hover:scale-[1.02] shadow-xs hover:shadow';
  }

  return (
    <div className="relative inline-block select-none">
      <button
        onClick={onClick}
        type="button"
        id={isMobile ? "mobileWalletCounterBtn" : "desktopWalletCounterBtn"}
        className={`flex items-center gap-1.5 rounded-xl font-mono text-white font-black cursor-pointer transition-all duration-300 transform outline-none ${pulseClasses} ${
          isMobile 
            ? 'px-2.5 py-1 text-[11px]' 
            : 'px-4 py-2 text-xs'
        }`}
        title="Open Platfrom Wallet Center"
      >
        {/* Wallet Icon with spinning glow on update/pulse */}
        <motion.div
          animate={pulseType ? { rotate: [0, 15, -15, 0], scale: [1, 1.25, 1] } : {}}
          transition={{ duration: 0.5, ease: "easeInOut" }}
          className="shrink-0"
        >
          <Wallet className={isMobile ? 'w-3.5 h-3.5 text-amber-100' : 'w-4 h-4 text-amber-100'} />
        </motion.div>

        {/* Dynamic Display Counter */}
        <span className="flex items-center">
          ₹
          <motion.span
            key={displayBalance}
            initial={{ opacity: 0.85, y: pulseType === 'credit' ? -1 : 1 }}
            animate={{ opacity: 1, y: 0 }}
            className="tabular-nums"
          >
            {displayBalance.toLocaleString('en-IN')}
          </motion.span>
        </span>

        {/* Up/Down direct transaction arrow indicators on pulse */}
        <AnimatePresence>
          {pulseType === 'credit' && (
            <motion.span
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              className="text-emerald-100 font-extrabold flex items-center"
            >
              <ArrowUpRight className="w-3.5 h-3.5 text-emerald-250 font-black shrink-0" />
            </motion.span>
          )}
          {pulseType === 'debit' && (
            <motion.span
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              className="text-rose-100 font-extrabold flex items-center"
            >
              <ArrowDownLeft className="w-3.5 h-3.5 text-rose-250 font-black shrink-0" />
            </motion.span>
          )}
        </AnimatePresence>
      </button>

      {/* Floating ghost badges flying upwards and fading out */}
      <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-1 flex flex-col items-center pointer-events-none z-50">
        <AnimatePresence>
          {floatingBadges.map((badge) => (
            <motion.div
              key={badge.id}
              initial={{ opacity: 0, scale: 0.7, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: -25 }}
              exit={{ opacity: 0, scale: 0.8, y: -45 }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              className={`px-2 py-0.5 rounded-lg text-[10px] font-black font-mono shadow-md flex items-center gap-0.5 whitespace-nowrap border ${
                badge.type === 'CREDIT'
                  ? 'bg-emerald-500 text-white border-emerald-400'
                  : 'bg-rose-500 text-white border-rose-400'
              }`}
            >
              {badge.type === 'CREDIT' ? '+' : '-'}₹{badge.amount.toLocaleString('en-IN')}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};
