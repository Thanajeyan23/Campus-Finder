import { useState } from 'react';
import toast from 'react-hot-toast';
import useAppStore from '../store/useAppStore';
import { fetchRoute } from '../services/api';
import { BUILDINGS } from '../data/campusData';

export default function SearchPanel() {
  const { buildings, wheelchairMode, setRouteResult, setLoadingRoute, loadingRoute } = useAppStore();
  const [from, setFrom]  = useState('');
  const [to,   setTo]    = useState('');

  // Prefer live buildings from API; fallback to static data
  const buildingList = buildings.length > 0 ? buildings : BUILDINGS;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!from || !to) return toast.error('Please select both start and destination.');
    if (from === to)  return toast.error('Start and destination cannot be the same building.');

    setLoadingRoute(true);
    try {
      const result = await fetchRoute(from, to, wheelchairMode);
      setRouteResult(result, 'shortest');
      toast.success(`Route found! ${result.distance}m · ~${result.walkingTimeMin} min`);
    } catch (err) {
      toast.error(err.message);
      setRouteResult(null, null);
    } finally {
      setLoadingRoute(false);
    }
  };

  const swap = () => {
    setFrom(to);
    setTo(from);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="flex items-center gap-2">
        <div className="flex-1 space-y-1">
          <label className="text-xs font-medium opacity-60">From</label>
          <select
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="input-field"
          >
            <option value="">Select starting building…</option>
            {buildingList.map((b) => (
              <option key={b.name} value={b.name}>{b.name}</option>
            ))}
          </select>
        </div>

        {/* Swap button */}
        <button
          type="button"
          onClick={swap}
          className="mt-5 w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center transition-all text-sm flex-shrink-0"
          title="Swap start and destination"
        >
          ⇅
        </button>

        <div className="flex-1 space-y-1">
          <label className="text-xs font-medium opacity-60">To</label>
          <select
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="input-field"
          >
            <option value="">Select destination…</option>
            {buildingList.map((b) => (
              <option key={b.name} value={b.name}>{b.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Wheelchair indicator */}
      {wheelchairMode && (
        <div className="flex items-center gap-2 text-xs bg-blue-500/10 border border-blue-500/30 rounded-lg px-3 py-2 text-blue-300">
          ♿ <span>Wheelchair-accessible routes only</span>
        </div>
      )}

      <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2" disabled={loadingRoute}>
        {loadingRoute ? (
          <><div className="spinner w-4 h-4 border-2" />Finding route…</>
        ) : (
          <><span>🗺️</span> Find Shortest Route</>
        )}
      </button>
    </form>
  );
}
