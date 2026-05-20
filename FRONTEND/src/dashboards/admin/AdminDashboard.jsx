import { useState, useEffect } from 'react';
import { useTicketStats } from '../../hooks/useTicketStats';
import { usersAPI } from '../../services/api';
import { useQueue } from '../../hooks/useQueue';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import {
  Users, Ticket, Clock, CheckCircle2, AlertTriangle,
  PhoneCall, Monitor, TrendingUp, UserCheck
} from 'lucide-react';

const AdminDashboard = () => {
  const { stats, loading: statsLoading } = useTicketStats();
  const { queue } = useQueue();
  const [userStats, setUserStats] = useState(null);

  useEffect(() => {
    usersAPI.getStats().then(({ data }) => setUserStats(data.data)).catch(() => {});
  }, []);

  if (statsLoading) return <LoadingSpinner text="Loading dashboard..." />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
          <p className="text-muted text-sm mt-1">System overview and management</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-muted">{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
        <StatCard icon={Ticket} label="Total Today" value={stats.total} color="primary-500" />
        <StatCard icon={Clock} label="Waiting" value={stats.waiting} color="warning" />
        <StatCard icon={PhoneCall} label="Called" value={stats.called} color="primary-500" />
        <StatCard icon={Monitor} label="Serving" value={stats.serving} color="success" />
        <StatCard icon={CheckCircle2} label="Resolved" value={stats.resolved} color="success" />
        <StatCard icon={AlertTriangle} label="Pending" value={stats.pending} color="warning" />
        <StatCard icon={TrendingUp} label="Avg Wait" value={`${stats.avgWaitTime}m`} color="primary-500" />
        <StatCard icon={Users} label="Total Users" value={userStats?.total || 0} color="primary-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Live Queue */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary-500" />
            Live Queue
            <span className="ml-auto badge badge-waiting">{queue.filter(t => t.status === 'WAITING').length} waiting</span>
          </h3>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {queue.length === 0 ? (
              <p className="text-muted text-sm text-center py-8">No active tickets</p>
            ) : (
              queue.slice(0, 15).map((ticket, i) => (
                <div key={ticket._id} className="flex items-center justify-between p-3 bg-dark-300 rounded-lg hover:bg-dark-200 transition-colors">
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-muted w-6">#{i + 1}</span>
                    <div>
                      <p className="text-sm font-medium">{ticket.customerName}</p>
                      <p className="text-xs text-muted font-mono">{ticket.ticketNo}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {ticket.deskNumber && (
                      <span className="text-xs text-muted">Desk {ticket.deskNumber}</span>
                    )}
                    <StatusBadge status={ticket.status} />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* User Stats */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-primary-500" />
            System Users
          </h3>
          {userStats ? (
            <div className="space-y-3">
              {Object.entries(userStats.byRole || {}).map(([role, count]) => (
                <div key={role} className="flex items-center justify-between p-3 bg-dark-300 rounded-lg">
                  <div className="flex items-center gap-3">
                    <UserCheck className="w-4 h-4 text-primary-500" />
                    <span className="text-sm capitalize">{role.replace('_', ' ')}</span>
                  </div>
                  <span className="text-sm font-semibold text-primary-500">{count}</span>
                </div>
              ))}
              <div className="pt-3 border-t border-dark-50/20">
                <div className="flex justify-between text-sm">
                  <span className="text-muted">Active</span>
                  <span className="text-success font-semibold">{userStats.byStatus?.active || 0}</span>
                </div>
                <div className="flex justify-between text-sm mt-1">
                  <span className="text-muted">Suspended</span>
                  <span className="text-danger font-semibold">{userStats.byStatus?.suspended || 0}</span>
                </div>
              </div>
            </div>
          ) : (
            <LoadingSpinner size="sm" />
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
