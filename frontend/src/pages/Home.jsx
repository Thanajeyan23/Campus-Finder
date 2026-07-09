import { useEffect, useState } from 'react';
import useAppStore from '../store/useAppStore';
import { fetchBuildings, fetchRoads } from '../services/api';
import SearchPanel     from '../components/SearchPanel';
import NearestFinder   from '../components/NearestFinder';
import EvacuationPanel from '../components/EvacuationPanel';
import RoutePanel      from '../components/RoutePanel';
import CampusMap       from '../components/CampusMap';

const TABS = [
  { id: 'route',      label: '🗺️ Route',     title: 'Find Shortest Route' },
  { id: 'nearest',    label: '📍 Nearest',   title: 'Find Nearest Facility' },
  { id: 'evacuation', label: '🚨 Evacuate',  title: 'Emergency Evacuation' },
];

export default function Home() {
  const { activeTab, setActiveTab, routeResult, setBuildings, setRoads, setLoadingBuildings } = useAppStore();
  const [dataLoaded, setDataLoaded] = useState(false);

  // Load buildings and roads on mount
  useEffect(() => {
    const loadData = async () => {
      setLoadingBuildings(true);
      try {
        const [buildingsRes, roadsRes] = await Promise.all([fetchBuildings(), fetchRoads()]);
        setBuildings(buildingsRes.data);
        setRoads(roadsRes.data);
        setDataLoaded(true);
      } catch (_err) {
        // API unavailable — use static fallback data silently
        setDataLoaded(true);
      } finally {
        setLoadingBuildings(false);
      }
    };
    loadData();
  }, []);

  return (
    <div className="flex flex-col lg:flex-row gap-4 h-full min-h-[calc(100vh-70px)] pt-[70px] p-4">
      {/* ── Left sidebar ────────────────────────────────────────────────── */}
      <div className="w-full lg:w-[380px] flex-shrink-0 flex flex-col gap-4">

        {/* Tab switcher */}
        <div className="glass-card p-1.5 flex gap-1">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-2 px-2 rounded-lg text-xs font-semibold transition-all ${
                activeTab === tab.id ? 'tab-active' : 'opacity-50 hover:opacity-80 hover:bg-white/5'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Panel card */}
        <div className="glass-card p-4 flex-1 flex flex-col gap-4">
          <h2 className="font-display font-semibold text-sm opacity-70">
            {TABS.find((t) => t.id === activeTab)?.title}
          </h2>

          {/* Active panel */}
          <div className="flex-1">
            {activeTab === 'route'      && <SearchPanel />}
            {activeTab === 'nearest'    && <NearestFinder />}
            {activeTab === 'evacuation' && <EvacuationPanel />}
          </div>

          {/* Route result — always shown when available */}
          {routeResult && (
            <div className="border-t border-white/10 pt-4">
              <RoutePanel />
            </div>
          )}
        </div>

        {/* Quick stats footer */}
        <div className="glass-card p-3 grid grid-cols-3 gap-2 text-center">
          <QuickStat label="Buildings" value="12" icon="🏛️" />
          <QuickStat label="Roads"     value="25" icon="🛣️" />
          <QuickStat label="Algorithm" value="Dijkstra" icon="⚡" />
        </div>
      </div>

      {/* ── Map area ────────────────────────────────────────────────────── */}
      <div className="flex-1 min-h-[400px] lg:min-h-0">
        <CampusMap />
      </div>
    </div>
  );
}

function QuickStat({ label, value, icon }) {
  return (
    <div>
      <p className="text-base">{icon}</p>
      <p className="text-sm font-bold">{value}</p>
      <p className="text-[10px] opacity-50">{label}</p>
    </div>
  );
}
