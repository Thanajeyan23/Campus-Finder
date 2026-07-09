import { useState } from 'react';
import useAppStore from '../store/useAppStore';
import { BUILDINGS, ROADS, CATEGORY_COLORS } from '../data/campusData';

const SVG_W = 860;
const SVG_H = 620;

export default function CampusMap() {
  const { routeResult, roads: apiRoads, buildings: apiBuildings, hoveredBuilding, setHoveredBuilding } = useAppStore();
  const [tooltip, setTooltip] = useState(null);

  // Fallback to static data if API hasn't loaded
  const buildings = apiBuildings.length > 0 ? apiBuildings : BUILDINGS;
  const roads = apiRoads.length > 0 ? apiRoads : ROADS;

  // Build a quick lookup from building name → position dynamically
  const buildingPos = Object.fromEntries(buildings.map((b) => [b.name, { x: b.svgX, y: b.svgY, category: b.category }]));

  // Set of road pairs on the active route path
  const routeEdges = new Set();
  if (routeResult?.path) {
    for (let i = 0; i < routeResult.path.length - 1; i++) {
      routeEdges.add(`${routeResult.path[i]}||${routeResult.path[i + 1]}`);
      routeEdges.add(`${routeResult.path[i + 1]}||${routeResult.path[i]}`);
    }
  }

  const isOnRoute = (from, to) => routeEdges.has(`${from}||${to}`);
  const isOnRoutePath = (name) => routeResult?.path?.includes(name);
  const isStart = (name) => routeResult?.path?.[0] === name;
  const isEnd   = (name) => routeResult?.path?.[routeResult.path.length - 1] === name;

  const handleMouseEnter = (b, e) => {
    setHoveredBuilding(b.name);
    const rect = e.currentTarget.closest('svg').getBoundingClientRect();
    setTooltip({
      name: b.name,
      category: b.category,
      x: b.svgX,
      y: b.svgY,
      svgRect: rect,
    });
  };
  const handleMouseLeave = () => {
    setHoveredBuilding(null);
    setTooltip(null);
  };

  return (
    <div className="relative w-full h-full min-h-[420px] glass-card overflow-hidden">
      {/* Map header */}
      <div className="absolute top-3 left-3 z-10 flex items-center gap-2">
        <span className="text-xs font-semibold opacity-50 uppercase tracking-widest">Campus Map</span>
        {routeResult && (
          <span className="text-xs bg-primary-600/30 border border-primary-500/30 text-primary-300 rounded-full px-2 py-0.5">
            Route active
          </span>
        )}
      </div>

      {/* Legend */}
      <div className="absolute top-3 right-3 z-10 flex flex-wrap gap-2 justify-end max-w-[200px]">
        <LegendItem color="#818cf8" label="Library" />
        <LegendItem color="#34d399" label="Academic" />
        <LegendItem color="#f59e0b" label="Hostel" />
        <LegendItem color="#f97316" label="Canteen" />
        <LegendItem color="#06b6d4" label="ATM" />
        <LegendItem color="#ef4444" label="Medical/Exit" />
        <LegendItem color="#8b5cf6" label="Parking" />
      </div>

      <svg
        viewBox={`0 0 ${SVG_W} ${SVG_H}`}
        className="w-full h-full"
        style={{ minHeight: '420px' }}
      >
        {/* ── Background grid ─────────────────────────────────────────── */}
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(99,102,241,0.06)" strokeWidth="1" />
          </pattern>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="glow-strong">
            <feGaussianBlur stdDeviation="6" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <rect width={SVG_W} height={SVG_H} fill="url(#grid)" />

        {/* ── Roads (edges) ────────────────────────────────────────────── */}
        {roads.map((road, i) => {
          const A = buildingPos[road.from];
          const B = buildingPos[road.to];
          if (!A || !B) return null;

          const onRoute  = isOnRoute(road.from, road.to);
          const isBlocked = road.blocked;

          return (
            <g key={i}>
              {/* Shadow for route */}
              {onRoute && (
                <line
                  x1={A.x} y1={A.y} x2={B.x} y2={B.y}
                  stroke="#6366f1"
                  strokeWidth="10"
                  strokeOpacity="0.2"
                  strokeLinecap="round"
                />
              )}
              <line
                x1={A.x} y1={A.y} x2={B.x} y2={B.y}
                stroke={
                  isBlocked ? '#ef4444'
                  : onRoute  ? '#818cf8'
                  : 'rgba(148,163,184,0.25)'
                }
                strokeWidth={isBlocked ? 3 : onRoute ? 4 : 2}
                strokeDasharray={isBlocked ? '8 4' : 'none'}
                strokeLinecap="round"
                className={onRoute ? 'route-path' : ''}
                filter={onRoute ? 'url(#glow)' : ''}
              />
              {/* Distance label on hovered route edges */}
              {onRoute && (
                <text
                  x={(A.x + B.x) / 2}
                  y={(A.y + B.y) / 2 - 7}
                  textAnchor="middle"
                  fill="#c7d2fe"
                  fontSize="10"
                  fontWeight="600"
                >
                  {road.distance}m
                </text>
              )}
            </g>
          );
        })}

        {/* ── Buildings (nodes) ────────────────────────────────────────── */}
        {buildings.map((b) => {
          const color     = CATEGORY_COLORS[b.category] || '#6366f1';
          const onPath    = isOnRoutePath(b.name);
          const isStartN  = isStart(b.name);
          const isEndN    = isEnd(b.name);
          const isHovered = hoveredBuilding === b.name;
          const r         = b.isEmergencyExit ? 14 : isStartN || isEndN ? 13 : 10;

          return (
            <g
              key={b.id || b.name}
              onMouseEnter={(e) => handleMouseEnter(b, e)}
              onMouseLeave={handleMouseLeave}
              style={{ cursor: 'pointer' }}
            >
              {/* Outer glow ring for route nodes */}
              {onPath && (
                <circle
                  cx={b.svgX} cy={b.svgY} r={r + 8}
                  fill={color}
                  opacity="0.15"
                  className={isStartN || isEndN ? 'node-pulse' : ''}
                />
              )}
              {/* Node circle */}
              <circle
                cx={b.svgX} cy={b.svgY} r={r}
                fill={onPath ? color : `${color}88`}
                stroke={
                  isStartN ? '#22d3ee'
                  : isEndN  ? '#f472b6'
                  : onPath  ? color
                  : `${color}44`
                }
                strokeWidth={onPath ? 2.5 : 1.5}
                filter={onPath || isHovered ? 'url(#glow)' : ''}
              />
              {/* Emergency exit marker */}
              {b.isEmergencyExit && (
                <text x={b.svgX} y={b.svgY + 5} textAnchor="middle" fontSize="12" fill="white">
                  🚨
                </text>
              )}
              {/* Building label */}
              <text
                x={b.svgX}
                y={b.svgY + r + 14}
                textAnchor="middle"
                fill={onPath ? '#f0f0ff' : 'rgba(200,200,230,0.7)'}
                fontSize={isHovered ? '11' : '10'}
                fontWeight={onPath ? '700' : '400'}
                fontFamily="Inter, sans-serif"
              >
                {b.name}
              </text>
            </g>
          );
        })}

        {/* ── Route start/end indicators ──────────────────────────────── */}
        {routeResult?.path && (
          <>
            <text
              x={buildingPos[routeResult.path[0]]?.x}
              y={(buildingPos[routeResult.path[0]]?.y || 0) - 20}
              textAnchor="middle" fill="#22d3ee" fontSize="11" fontWeight="700"
            >
              START
            </text>
            <text
              x={buildingPos[routeResult.path[routeResult.path.length - 1]]?.x}
              y={(buildingPos[routeResult.path[routeResult.path.length - 1]]?.y || 0) - 20}
              textAnchor="middle" fill="#f472b6" fontSize="11" fontWeight="700"
            >
              {routeResult.exit ? 'EXIT' : 'END'}
            </text>
          </>
        )}
      </svg>

      {/* ── Tooltip ──────────────────────────────────────────────────── */}
      {tooltip && (
        <div
          className="absolute z-20 glass-card px-3 py-2 text-xs pointer-events-none"
          style={{
            left: `${(tooltip.x / SVG_W) * 100}%`,
            top:  `${(tooltip.y / SVG_H) * 100}%`,
            transform: 'translate(-50%, -130%)',
          }}
        >
          <p className="font-semibold">{tooltip.name}</p>
          <p className="opacity-60 capitalize">{tooltip.category}</p>
        </div>
      )}

      {/* No route placeholder */}
      {!routeResult && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-xs opacity-40 text-center pointer-events-none">
          Select buildings in the panel to visualise a route
        </div>
      )}
    </div>
  );
}

function LegendItem({ color, label }) {
  return (
    <div className="flex items-center gap-1">
      <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
      <span className="text-[9px] opacity-50">{label}</span>
    </div>
  );
}
