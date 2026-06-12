import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff, CloudLightning, ShieldAlert } from 'lucide-react';

interface OfflineAlertProps {
  isSimulatedOffline: boolean;
  setIsSimulatedOffline: (value: boolean) => void;
}

export default function OfflineAlert({ isSimulatedOffline, setIsSimulatedOffline }: OfflineAlertProps) {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const effectivelyOffline = !isOnline || isSimulatedOffline;

  return (
    <div className="w-full bg-stone-50 border-b border-stone-200 py-2.5 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-sm">
        {/* Status Indicator */}
        <div className="flex items-center gap-2">
          {effectivelyOffline ? (
            <div className="flex items-center gap-2 text-amber-700 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
              <WifiOff className="w-4 h-4 animate-pulse" />
              <span className="font-semibold text-xs uppercase tracking-wider">Device Offline</span>
              <span className="text-stone-500 text-xs hidden md:inline">| Transaction inputs will queue locally until connection is restored</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
              <Wifi className="w-4 h-4 text-emerald-600" />
              <span className="font-semibold text-xs uppercase tracking-wider">Connected</span>
              <span className="text-stone-500 text-xs hidden md:inline">| Real-time synchronization active</span>
            </div>
          )}
        </div>

        {/* Override Control */}
        <div className="flex items-center gap-3">
          <span className="text-xs text-stone-500">Want to test Offline queuing?</span>
          <button
            id="toggle-offline-btn"
            onClick={() => setIsSimulatedOffline(!isSimulatedOffline)}
            className={`px-3 py-1 rounded-md text-xs font-medium cursor-pointer transition-all duration-200 flex items-center gap-1.5 ${
              isSimulatedOffline
                ? 'bg-amber-600 hover:bg-amber-700 text-white shadow-sm'
                : 'bg-stone-200 hover:bg-stone-300 text-stone-700'
            }`}
          >
            {isSimulatedOffline ? (
              <>
                <CloudLightning className="w-3.5 h-3.5" />
                Reconnect Signal
              </>
            ) : (
              <>
                <WifiOff className="w-3.5 h-3.5" />
                Go Offline
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
