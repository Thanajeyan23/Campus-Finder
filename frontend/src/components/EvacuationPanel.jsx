import { useState } from 'react';
import toast from 'react-hot-toast';
import useAppStore from '../store/useAppStore';
import { fetchEvacuate } from '../services/api';
import { BUILDINGS } from '../data/campusData';

export default function EvacuationPanel() {
  const { buildings, wheelchairMode, setRouteResult, setLoadingRoute, loadingRoute } = useAppStore();
  const [from,   setFrom]   = useState('');
  const [danger, setDanger] = useState('');

  const buildingList = buildings.length > 0 ? buildings : BUILDINGS;

  const handleEvacuate = async (e) => {
    e.preventDefault();
    if (!from || !danger) return toast.error('Please select your location and the danger building.');
    if (from === danger)  return toast.error('Your location and danger zone cannot be the same building.');

    setLoadingRoute(true);
    try {
      const result = await fetchEvacuate(from, danger, wheelchairMode);
      setRouteResult(result, 'evacuation');
      toast.success(`Safe route to ${result.exit} found!`, { icon: '🚨', duration: 5000 });
    } catch (err) {
      toast.error(err.message, { duration: 5000 });
    } finally {
      setLoadingRoute(false);
    }
  };

  return (
    <form onSubmit={handleEvacuate} className="space-y-3">
      {/* Warning banner */}
      <div className="evac-glow flex items-center gap-2 bg-red-500/10 border border-red-500/40 rounded-xl px-3 py-2.5">
        <span className="text-xl">🚨</span>
        <div>
          <p className="text-xs font-bold text-red-300">Emergency Evacuation Mode</p>
          <p className="text-[10px] text-red-300/70">Routes will avoid the danger building entirely.</p>
        </div>
      </div>

      <div className="space-y-1">
        <label className="text-xs font-medium opacity-60">Your Current Location</label>
        <select value={from} onChange={(e) => setFrom(e.target.value)} className="input-field">
          <option value="">Select your building…</option>
          {buildingList.map((b) => (
            <option key={b.name} value={b.name}>{b.name}</option>
          ))}
        </select>
      </div>

      <div className="space-y-1">
        <label className="text-xs font-medium opacity-60 text-red-400">⚠️ Danger / Blocked Building</label>
        <select value={danger} onChange={(e) => setDanger(e.target.value)} className="input-field border-red-500/30 focus:border-red-500">
          <option value="">Select danger zone…</option>
          {buildingList.map((b) => (
            <option key={b.name} value={b.name}>{b.name}</option>
          ))}
        </select>
      </div>

      <button
        type="submit"
        className="w-full flex items-center justify-center gap-2 rounded-xl py-2.5 px-4 font-semibold text-sm
          bg-gradient-to-r from-red-600 to-orange-600 text-white border-none cursor-pointer
          hover:-translate-y-0.5 hover:shadow-xl hover:shadow-red-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
        disabled={loadingRoute}
      >
        {loadingRoute ? (
          <><div className="spinner w-4 h-4 border-2 border-white/30 border-t-white" />Calculating safe route…</>
        ) : (
          <><span>🚨</span> Generate Evacuation Route</>
        )}
      </button>
    </form>
  );
}
