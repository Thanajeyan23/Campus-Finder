import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { fetchRoads, blockRoad, unblockRoad, setCongestion, fetchBuildings, addBuilding, addRoad } from '../services/api';
import useAppStore from '../store/useAppStore';

const CONGESTION_LABELS = ['', '🟢 Clear', '🟡 Light', '🟠 Moderate', '🔴 Heavy', '🔴 Severe'];
const CONGESTION_COLORS = ['', 'text-green-400', 'text-yellow-400', 'text-orange-400', 'text-red-400', 'text-red-600'];

export default function AdminPanel() {
  const { setRoads, buildings, setBuildings } = useAppStore();
  const [roads,    setLocalRoads]   = useState([]);
  const [loading,  setLoading]      = useState(true);
  const [search,   setSearch]       = useState('');
  const [filter,   setFilter]       = useState('all'); // all | blocked | open

  // Navigation tab for AdminPanel
  const [activeSubTab, setActiveSubTab] = useState('manage-roads'); // manage-roads | add-place | add-connection

  // Add Place Form State
  const [placeName, setPlaceName] = useState('');
  const [placeCategory, setPlaceCategory] = useState('academic');
  const [placeLat, setPlaceLat] = useState('0');
  const [placeLng, setPlaceLng] = useState('0');
  const [placeSvgX, setPlaceSvgX] = useState('');
  const [placeSvgY, setPlaceSvgY] = useState('');
  const [placeIsExit, setPlaceIsExit] = useState(false);
  const [placeDesc, setPlaceDesc] = useState('');

  // Add Connection Form State
  const [connFrom, setConnFrom] = useState('');
  const [connTo, setConnTo] = useState('');
  const [connDist, setConnDist] = useState('');
  const [connWc, setConnWc] = useState(true);

  const loadRoads = async () => {
    try {
      const res = await fetchRoads();
      setLocalRoads(res.data);
      setRoads(res.data);
    } catch (err) {
      toast.error('Failed to load roads: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadBuildings = async () => {
    try {
      const res = await fetchBuildings();
      setBuildings(res.data);
    } catch (err) {
      console.error('Failed to load buildings', err);
    }
  };

  useEffect(() => {
    loadRoads();
    if (buildings.length === 0) {
      loadBuildings();
    }
  }, []);

  const handleToggleBlock = async (road) => {
    try {
      if (road.blocked) {
        await unblockRoad(road.from, road.to);
        toast.success(`✅ Opened: ${road.from} ↔ ${road.to}`);
      } else {
        await blockRoad(road.from, road.to);
        toast.error(`🚧 Blocked: ${road.from} ↔ ${road.to}`);
      }
      await loadRoads();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleCongestion = async (road, level) => {
    try {
      await setCongestion(road.from, road.to, level);
      toast.success(`Congestion set to level ${level} for ${road.from} ↔ ${road.to}`);
      await loadRoads();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleAddPlace = async (e) => {
    e.preventDefault();
    if (!placeName.trim() || !placeCategory || !placeSvgX || !placeSvgY) {
      return toast.error('Please fill in Name, Category, SVG X, and SVG Y coordinates.');
    }

    try {
      const res = await addBuilding({
        name: placeName.trim(),
        category: placeCategory,
        latitude: parseFloat(placeLat) || 0,
        longitude: parseFloat(placeLng) || 0,
        svgX: parseInt(placeSvgX, 10),
        svgY: parseInt(placeSvgY, 10),
        isEmergencyExit: placeIsExit,
        description: placeDesc
      });

      toast.success(res.message);

      // Reset form
      setPlaceName('');
      setPlaceCategory('academic');
      setPlaceLat('0');
      setPlaceLng('0');
      setPlaceSvgX('');
      setPlaceSvgY('');
      setPlaceIsExit(false);
      setPlaceDesc('');

      // Reload buildings list
      await loadBuildings();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleAddConnection = async (e) => {
    e.preventDefault();
    if (!connFrom || !connTo || !connDist) {
      return toast.error('Please select both buildings and input the distance.');
    }

    try {
      const res = await addRoad({
        from: connFrom,
        to: connTo,
        distance: parseInt(connDist, 10),
        wheelchairAccessible: connWc
      });

      toast.success(res.message);

      // Reset form
      setConnFrom('');
      setConnTo('');
      setConnDist('');
      setConnWc(true);

      // Reload roads list
      await loadRoads();
    } catch (err) {
      toast.error(err.message);
    }
  };


  const filtered = roads
    .filter((r) => {
      const matchSearch = `${r.from} ${r.to}`.toLowerCase().includes(search.toLowerCase());
      const matchFilter = filter === 'all' ? true : filter === 'blocked' ? r.blocked : !r.blocked;
      return matchSearch && matchFilter;
    });

  return (
    <div className="space-y-4">
      {/* Admin sub tabs */}
      <div className="flex border-b border-white/10 pb-2 mb-4 gap-2">
        <button
          onClick={() => setActiveSubTab('manage-roads')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
            activeSubTab === 'manage-roads' ? 'tab-active' : 'opacity-60 hover:opacity-100 hover:bg-white/5'
          }`}
        >
          Road Status & Traffic
        </button>
        <button
          onClick={() => setActiveSubTab('add-place')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
            activeSubTab === 'add-place' ? 'tab-active' : 'opacity-60 hover:opacity-100 hover:bg-white/5'
          }`}
        >
          Add New Building/Place
        </button>
        <button
          onClick={() => setActiveSubTab('add-connection')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
            activeSubTab === 'add-connection' ? 'tab-active' : 'opacity-60 hover:opacity-100 hover:bg-white/5'
          }`}
        >
          Connect Places (Add Road)
        </button>
      </div>

      {activeSubTab === 'manage-roads' && (
        <div className="space-y-4 animate-fade-in">
          {/* Summary cards */}
          <div className="grid grid-cols-3 gap-3">
            <SummaryCard label="Total Roads" value={roads.length} icon="🛣️" color="blue" />
            <SummaryCard label="Blocked"     value={roads.filter((r) => r.blocked).length} icon="🚧" color="red" />
            <SummaryCard label="Open"        value={roads.filter((r) => !r.blocked).length} icon="✅" color="green" />
          </div>

          {/* Filters */}
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Search roads…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field flex-1 text-xs"
            />
            {['all', 'open', 'blocked'].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all capitalize ${
                  filter === f ? 'tab-active' : 'bg-white/5 hover:bg-white/10 opacity-60'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          {/* Roads table */}
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="spinner" />
            </div>
          ) : (
            <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
              {filtered.length === 0 ? (
                <p className="text-center opacity-50 py-6 text-sm">No roads match your filter.</p>
              ) : (
                filtered.map((road, i) => (
                  <div
                    key={i}
                    className={`glass-card p-3 rounded-xl transition-all ${road.blocked ? 'border-red-500/30' : 'border-white/5'}`}
                  >
                    {/* Road header */}
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold truncate">
                          {road.from} <span className="opacity-40">↔</span> {road.to}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[10px] opacity-50">📏 {road.distance}m</span>
                          {road.wheelchairAccessible && <span className="text-[10px] text-blue-400">♿ Accessible</span>}
                          <span className={`text-[10px] ${CONGESTION_COLORS[road.congestion]}`}>
                            {CONGESTION_LABELS[road.congestion]}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleToggleBlock(road)}
                        className={`ml-2 px-3 py-1 rounded-lg text-xs font-semibold transition-all flex-shrink-0 ${
                          road.blocked
                            ? 'bg-green-500/20 text-green-300 border border-green-500/30 hover:bg-green-500/30'
                            : 'bg-red-500/20 text-red-300 border border-red-500/30 hover:bg-red-500/30'
                        }`}
                      >
                        {road.blocked ? 'Unblock' : 'Block'}
                      </button>
                    </div>

                    {/* Congestion slider */}
                    <div className="mt-2 flex items-center gap-2">
                      <span className="text-[10px] opacity-40 flex-shrink-0">Congestion:</span>
                      <input
                        type="range" min="1" max="5"
                        value={road.congestion}
                        onChange={(e) => handleCongestion(road, parseInt(e.target.value))}
                        className="flex-1 h-1 accent-primary-500"
                      />
                      <span className={`text-[10px] font-bold w-4 ${CONGESTION_COLORS[road.congestion]}`}>
                        {road.congestion}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {activeSubTab === 'add-place' && (
        <form onSubmit={handleAddPlace} className="space-y-4 max-w-xl animate-fade-in">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-medium opacity-60">Building Name</label>
              <input
                type="text"
                value={placeName}
                onChange={(e) => setPlaceName(e.target.value)}
                placeholder="e.g. Science Block"
                className="input-field"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium opacity-60">Category</label>
              <select
                value={placeCategory}
                onChange={(e) => setPlaceCategory(e.target.value)}
                className="input-field"
              >
                <option value="academic">Academic</option>
                <option value="hostel">Hostel</option>
                <option value="canteen">Canteen</option>
                <option value="atm">ATM</option>
                <option value="parking">Parking</option>
                <option value="medical">Medical</option>
                <option value="library">Library</option>
                <option value="lab">Lab</option>
                <option value="gate">Gate</option>
                <option value="exit">Emergency Exit Node</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-medium opacity-60">SVG X Coordinate (10 - 850)</label>
              <input
                type="number"
                value={placeSvgX}
                onChange={(e) => setPlaceSvgX(e.target.value)}
                placeholder="e.g. 500"
                min="10"
                max="850"
                className="input-field"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium opacity-60">SVG Y Coordinate (10 - 610)</label>
              <input
                type="number"
                value={placeSvgY}
                onChange={(e) => setPlaceSvgY(e.target.value)}
                placeholder="e.g. 300"
                min="10"
                max="610"
                className="input-field"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-medium opacity-60">Latitude (Optional)</label>
              <input
                type="number"
                step="0.00000001"
                value={placeLat}
                onChange={(e) => setPlaceLat(e.target.value)}
                className="input-field"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium opacity-60">Longitude (Optional)</label>
              <input
                type="number"
                step="0.00000001"
                value={placeLng}
                onChange={(e) => setPlaceLng(e.target.value)}
                className="input-field"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isExit"
              checked={placeIsExit}
              onChange={(e) => setPlaceIsExit(e.target.checked)}
              className="accent-primary-500 h-4 w-4"
            />
            <label htmlFor="isExit" className="text-xs font-medium opacity-80">
              Is this building an Emergency Evacuation Exit?
            </label>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium opacity-60">Description (Optional)</label>
            <textarea
              value={placeDesc}
              onChange={(e) => setPlaceDesc(e.target.value)}
              placeholder="Provide a brief description of this campus building..."
              className="input-field h-20 resize-none"
            />
          </div>

          <button type="submit" className="btn-primary w-full">
            ➕ Add Building
          </button>
        </form>
      )}

      {activeSubTab === 'add-connection' && (
        <form onSubmit={handleAddConnection} className="space-y-4 max-w-xl animate-fade-in">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-medium opacity-60">From Building</label>
              <select
                value={connFrom}
                onChange={(e) => setConnFrom(e.target.value)}
                className="input-field"
                required
              >
                <option value="">Select building...</option>
                {buildings.map((b) => (
                  <option key={b.name} value={b.name}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium opacity-60">To Building</label>
              <select
                value={connTo}
                onChange={(e) => setConnTo(e.target.value)}
                className="input-field"
                required
              >
                <option value="">Select building...</option>
                {buildings
                  .filter((b) => b.name !== connFrom)
                  .map((b) => (
                    <option key={b.name} value={b.name}>
                      {b.name}
                    </option>
                  ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium opacity-60">Distance (in meters)</label>
            <input
              type="number"
              value={connDist}
              onChange={(e) => setConnDist(e.target.value)}
              placeholder="e.g. 150"
              min="1"
              className="input-field"
              required
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="connWc"
              checked={connWc}
              onChange={(e) => setConnWc(e.target.checked)}
              className="accent-primary-500 h-4 w-4"
            />
            <label htmlFor="connWc" className="text-xs font-medium opacity-80">
              ♿ Wheelchair Accessible Connection
            </label>
          </div>

          <button type="submit" className="btn-primary w-full">
            ➕ Add Road Connection
          </button>
        </form>
      )}
    </div>
  );
}

function SummaryCard({ label, value, icon, color }) {
  const colorMap = {
    blue:  'from-blue-600/20 to-blue-600/5 border-blue-500/20 text-blue-300',
    red:   'from-red-600/20  to-red-600/5  border-red-500/20  text-red-300',
    green: 'from-green-600/20 to-green-600/5 border-green-500/20 text-green-300',
  };
  return (
    <div className={`bg-gradient-to-br ${colorMap[color]} border rounded-xl p-3 text-center`}>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs mt-0.5 opacity-70">{icon} {label}</p>
    </div>
  );
}
