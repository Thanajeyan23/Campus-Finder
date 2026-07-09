import useAppStore from '../store/useAppStore';
import { CATEGORY_ICONS } from '../data/campusData';

export default function RoutePanel() {
  const { routeResult, routeType, clearRoute } = useAppStore();

  if (!routeResult?.path) return null;

  const { path, distance, walkingTimeMin, dangerBuilding, exit, nearest } = routeResult;

  const typeColors = {
    shortest:   'from-primary-600 to-violet-600',
    nearest:    'from-cyan-600 to-blue-600',
    evacuation: 'from-red-600 to-orange-600',
  };
  const typeLabels = {
    shortest:   '🗺️ Shortest Route',
    nearest:    '📍 Nearest Facility',
    evacuation: '🚨 Evacuation Route',
  };

  return (
    <div className="space-y-3 animate-fade-in">
      {/* Header */}
      <div className={`flex items-center justify-between bg-gradient-to-r ${typeColors[routeType] || typeColors.shortest} rounded-xl px-4 py-3`}>
        <div>
          <p className="text-xs font-semibold opacity-80">{typeLabels[routeType]}</p>
          {dangerBuilding && (
            <p className="text-xs opacity-70 mt-0.5">Avoiding: {dangerBuilding}</p>
          )}
        </div>
        <button onClick={clearRoute} className="text-white/60 hover:text-white text-lg transition-colors">×</button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-2">
        <StatCard icon="📏" label="Distance" value={`${distance}m`} />
        <StatCard icon="⏱️" label="Walk time" value={`~${walkingTimeMin} min`} />
        {exit && <StatCard icon="🚨" label="Safe exit" value={exit} className="col-span-2" />}
        {nearest && <StatCard icon="📍" label="Facility" value={nearest.name} className="col-span-2" />}
      </div>

      {/* Turn-by-turn instructions */}
      <div className="space-y-1">
        <p className="text-xs font-semibold opacity-50 uppercase tracking-wider">Turn-by-turn</p>
        <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
          {path.map((building, idx) => {
            const isLast  = idx === path.length - 1;
            const isFirst = idx === 0;
            const nextBuilding = path[idx + 1];

            return (
              <div key={idx} className="flex items-start gap-3">
                {/* Step indicator */}
                <div className="flex flex-col items-center flex-shrink-0">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border
                    ${isFirst  ? 'bg-cyan-500 border-cyan-400 text-white'
                    : isLast   ? 'bg-pink-500 border-pink-400 text-white'
                    : 'bg-primary-600/30 border-primary-500/40 text-primary-300'}`}
                  >
                    {isFirst ? '▶' : isLast ? '★' : idx}
                  </div>
                  {!isLast && <div className="step-connector mt-1" />}
                </div>

                {/* Step text */}
                <div className="pb-3">
                  <p className={`text-sm font-medium ${isFirst ? 'text-cyan-300' : isLast ? 'text-pink-300' : ''}`}>
                    {isFirst ? 'Start at ' : isLast ? 'Arrive at ' : 'Head to '}
                    <span className="font-bold">{building}</span>
                  </p>
                  {nextBuilding && (
                    <p className="text-xs opacity-50">→ Continue towards {nextBuilding}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, className = '' }) {
  return (
    <div className={`bg-white/5 rounded-xl px-3 py-2 border border-white/5 ${className}`}>
      <p className="text-xs opacity-50">{icon} {label}</p>
      <p className="text-sm font-bold mt-0.5 truncate">{value}</p>
    </div>
  );
}
