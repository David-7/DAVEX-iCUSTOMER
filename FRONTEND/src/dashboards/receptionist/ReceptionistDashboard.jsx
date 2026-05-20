import { useTicketStats } from '../../hooks/useTicketStats';
import { useQueue } from '../../hooks/useQueue';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import { Ticket, Clock, Users, CheckCircle2, TrendingUp, AlertTriangle } from 'lucide-react';

const ReceptionistDashboard = () => {
  const { stats, loading } = useTicketStats();
  const { queue } = useQueue();

  if (loading) return <LoadingSpinner text="Loading dashboard..." />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Receptionist Dashboard</h1>
        <p className="text-muted text-sm mt-1">Customer intake and ticket management</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard icon={Ticket} label="Total Today" value={stats.total} color="primary-500" />
        <StatCard icon={Clock} label="Waiting" value={stats.waiting} color="warning" />
        <StatCard icon={Users} label="Serving" value={stats.serving} color="success" />
        <StatCard icon={CheckCircle2} label="Resolved" value={stats.resolved} color="success" />
        <StatCard icon={AlertTriangle} label="Pending" value={stats.pending} color="warning" />
        <StatCard icon={TrendingUp} label="Avg Wait" value={`${stats.avgWaitTime}m`} color="primary-500" />
      </div>

      <div className="card">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Clock className="w-5 h-5 text-primary-500" /> Current Queue
        </h3>
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {queue.length === 0 ? (
            <p className="text-muted text-sm text-center py-8">No active tickets in queue</p>
          ) : (
            queue.map((t, i) => (
              <div key={t._id} className="flex items-center justify-between p-3 bg-dark-300 rounded-lg">
                <div className="flex items-center gap-3">
                  <span className="text-xs text-muted w-6">#{i + 1}</span>
                  <div>
                    <p className="text-sm font-medium">{t.customerName}</p>
                    <p className="text-xs text-muted font-mono">{t.ticketNo}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-muted">{t.serviceType}</span>
                  <StatusBadge status={t.status} />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default ReceptionistDashboard;
