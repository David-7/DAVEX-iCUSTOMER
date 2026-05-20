import { useTicketStats } from '../../hooks/useTicketStats';
import LoadingSpinner from '../../components/LoadingSpinner';
import { BarChart3, TrendingUp, Clock, Users, CheckCircle2 } from 'lucide-react';

const SupervisorAnalytics = () => {
  const { stats, loading } = useTicketStats();

  if (loading) return <LoadingSpinner />;

  const total = stats.total || 1;
  const resolutionRate = total > 0 ? Math.round(((stats.resolved + stats.closed) / total) * 100) : 0;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-primary-500" /> Analytics
        </h1>
        <p className="text-muted text-sm mt-1">Performance insights for today</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Resolution Rate */}
        <div className="card flex flex-col items-center justify-center py-8">
          <div className="relative w-28 h-28 mb-4">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="8" className="text-dark-300" />
              <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="8" className="text-success" strokeDasharray={`${resolutionRate * 2.64} 264`} strokeLinecap="round" />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-2xl font-bold text-success">{resolutionRate}%</span>
            </div>
          </div>
          <p className="text-muted text-sm">Resolution Rate</p>
        </div>

        {/* Avg Wait Time */}
        <div className="card flex flex-col items-center justify-center py-8">
          <Clock className="w-12 h-12 text-primary-500 mb-3" />
          <p className="text-4xl font-bold">{stats.avgWaitTime}</p>
          <p className="text-muted text-sm mt-1">Avg Wait (minutes)</p>
        </div>

        {/* Throughput */}
        <div className="card flex flex-col items-center justify-center py-8">
          <TrendingUp className="w-12 h-12 text-success mb-3" />
          <p className="text-4xl font-bold">{stats.resolved + stats.closed}</p>
          <p className="text-muted text-sm mt-1">Resolved Today</p>
        </div>

        {/* Active Queue */}
        <div className="card flex flex-col items-center justify-center py-8">
          <Users className="w-12 h-12 text-warning mb-3" />
          <p className="text-4xl font-bold">{stats.waiting + stats.called + stats.serving}</p>
          <p className="text-muted text-sm mt-1">Active in Queue</p>
        </div>
      </div>

      {/* Status Breakdown */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Status Breakdown</h3>
        <div className="space-y-3">
          {[
            { label: 'Waiting', value: stats.waiting, color: 'bg-warning', max: total },
            { label: 'Called', value: stats.called, color: 'bg-primary-500', max: total },
            { label: 'Serving', value: stats.serving, color: 'bg-blue-500', max: total },
            { label: 'Resolved', value: stats.resolved, color: 'bg-success', max: total },
            { label: 'Pending', value: stats.pending, color: 'bg-orange-500', max: total },
            { label: 'Closed', value: stats.closed, color: 'bg-gray-500', max: total },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-4">
              <span className="text-sm text-muted w-20">{item.label}</span>
              <div className="flex-1 h-3 bg-dark-300 rounded-full overflow-hidden">
                <div className={`h-full ${item.color} rounded-full transition-all duration-500`} style={{ width: `${(item.value / item.max) * 100}%` }} />
              </div>
              <span className="text-sm font-semibold w-8 text-right">{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SupervisorAnalytics;
