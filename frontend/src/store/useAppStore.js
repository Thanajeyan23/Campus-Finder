import { create } from 'zustand';

/**
 * Global application state managed by Zustand.
 * Centralises all UI state so any component can subscribe without prop drilling.
 */
const useAppStore = create((set, get) => ({
  // ── Theme ──────────────────────────────────────────────────────────────
  darkMode: true,
  toggleDarkMode: () => {
    const next = !get().darkMode;
    set({ darkMode: next });
    // Apply/remove the 'light' class on <html> for Tailwind dark: selectors
    document.documentElement.classList.toggle('light', !next);
    document.documentElement.classList.toggle('dark', next);
  },

  // ── Data from API ──────────────────────────────────────────────────────
  buildings: [],
  roads:     [],
  setBuildings: (buildings) => set({ buildings }),
  setRoads:     (roads)     => set({ roads }),

  // ── Active route result ─────────────────────────────────────────────────
  routeResult: null,
  routeType:   null,   // 'shortest' | 'nearest' | 'evacuation'
  setRouteResult: (result, type) => set({ routeResult: result, routeType: type }),
  clearRoute: () => set({ routeResult: null, routeType: null }),

  // ── Loading states ─────────────────────────────────────────────────────
  loadingRoute:     false,
  loadingBuildings: false,
  setLoadingRoute:     (v) => set({ loadingRoute: v }),
  setLoadingBuildings: (v) => set({ loadingBuildings: v }),

  // ── Active tab on sidebar ─────────────────────────────────────────────
  activeTab: 'route',   // 'route' | 'nearest' | 'evacuation'
  setActiveTab: (tab) => set({ activeTab: tab, routeResult: null, routeType: null }),

  // ── Wheelchair mode ───────────────────────────────────────────────────
  wheelchairMode: false,
  toggleWheelchairMode: () => set((s) => ({ wheelchairMode: !s.wheelchairMode })),

  // ── Hovered building (for map tooltip) ────────────────────────────────
  hoveredBuilding: null,
  setHoveredBuilding: (name) => set({ hoveredBuilding: name }),
}));

export default useAppStore;
