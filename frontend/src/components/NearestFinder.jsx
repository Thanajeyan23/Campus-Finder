import { useState } from 'react';
import toast from 'react-hot-toast';
import useAppStore from '../store/useAppStore';
import { fetchNearest } from '../services/api';
import { BUILDINGS, CATEGORY_ICONS } from '../data/campusData';

const CATEGORIES = [
  { value: 'canteen',  label: 'Canteen',       icon: '🍽️' },
  { value: 'atm',      label: 'ATM',           icon: '🏧' },
  { value: 'medical',  label: 'Medical Center', icon: '🏥' },
  { value: 'parking',  label: 'Parking',       icon: '🅿️' },
  { value: 'library',  label: 'Library',       icon: '📚' },
  { value: 'academic', label: 'Academic Block', icon: '🏛️' },
  { value: 'hostel',   label: 'Hostel',        icon: '🏠' },
  { value: 'exit',     label: 'Emergency Exit', icon: '🚨' },
];

export default function NearestFinder() {
  const { buildings, wheelchairMode, setRouteResult, setLoadingRoute, loadingRoute } = useAppStore();
  const [from, setFrom]         = useState('');
  const [category, setCategory] = useState('');

  const buildingList = buildings.length > 0 ? buildings : BUILDINGS;

  const handleFind = async (e) => {
    e.preventDefault();
    if (!from || !category) return toast.error('Please select a location and facility type.');

    setLoadingRoute(true);
    try {
      const result = await fetchNearest(from, category, wheelchairMode);
      setRouteResult(result, 'nearest');
      toast.success(`Nearest ${category}: ${result.nearest.name} (${result.distance}m away)`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoadingRoute(false);
    }
  };

  return (
    <form onSubmit={handleFind} className="space-y-3">
      <div className="space-y-1">
        <label className="text-xs font-medium opacity-60">Your Location</label>
        <select value={from} onChange={(e) => setFrom(e.target.value)} className="input-field">
          <option value="">Select your building…</option>
          {buildingList.map((b) => (
            <option key={b.name} value={b.name}>{b.name}</option>
          ))}
        </select>
      </div>

      <div className="space-y-1">
        <label className="text-xs font-medium opacity-60">Facility Type</label>
        <div className="grid grid-cols-4 gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              type="button"
              onClick={() => setCategory(cat.value)}
              className={`flex flex-col items-center gap-1 p-2 rounded-lg border text-center transition-all text-xs
                ${category === cat.value
                  ? 'border-primary-500 bg-primary-500/20 text-primary-300'
                  : 'border-white/10 bg-white/5 hover:bg-white/10 opacity-70 hover:opacity-100'}`}
            >
              <span className="text-base">{cat.icon}</span>
              <span className="leading-tight">{cat.label}</span>
            </button>
          ))}
        </div>
      </div>

      <button
        type="submit"
        className="btn-primary w-full flex items-center justify-center gap-2"
        disabled={loadingRoute}
      >
        {loadingRoute ? (
          <><div className="spinner w-4 h-4 border-2" />Searching…</>
        ) : (
          <><span>📍</span> Find Nearest</>
        )}
      </button>
    </form>
  );
}
