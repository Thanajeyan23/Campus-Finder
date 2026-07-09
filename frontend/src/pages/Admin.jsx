import AdminPanel from '../components/AdminPanel';

export default function Admin() {
  return (
    <div className="min-h-screen pt-[70px] p-4">
      <div className="max-w-4xl mx-auto space-y-4">
        {/* Header */}
        <div className="glass-card p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center text-lg">
              🔧
            </div>
            <div>
              <h1 className="font-display font-bold text-lg gradient-text">Admin Panel</h1>
              <p className="text-xs opacity-50 mt-0.5">
                Manage road blocks, congestion levels, and campus infrastructure.
              </p>
            </div>
          </div>
        </div>

        {/* Road Manager */}
        <div className="glass-card p-5">
          <h2 className="font-semibold text-sm mb-4 flex items-center gap-2">
            <span>🛣️</span> Road Manager
          </h2>
          <AdminPanel />
        </div>

        {/* Info box */}
        <div className="glass-card p-4 bg-amber-500/5 border-amber-500/20">
          <p className="text-xs text-amber-300/80 font-medium">
            ⚠️ Changes take effect immediately on all new route calculations.
            Blocking a road redirects students around it via the next-best path.
          </p>
        </div>
      </div>
    </div>
  );
}
