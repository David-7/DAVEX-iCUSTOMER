import { useState, useEffect } from 'react';
import { useTicketStats } from '../../hooks/useTicketStats';
import { useQueue } from '../../hooks/useQueue';
import { usersAPI } from '../../services/api';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import {
  BarChart3, Clock, Users, CheckCircle2, Ticket,
  AlertTriangle, TrendingUp, Monitor, PhoneCall
} from 'lucide-react';

const SupervisorDashboard = () => {
  const { stats, loading: statsLoading } = useTicketStats();
  const { queue } = useQueue();
  const [agents, setAgents] = useState([]);

  useEffect(() => {
    usersAPI.getAll({ role: 'support_agent', limit: 50 })
      .then(({ data }) => setAgents(data.data))
      .catch(() => {});
  }, []);

  const serving = queue.filter(t => t.status === 'SERVING');

  if (statsLoading) return <LoadingSpinner text="Loading dashboard..." />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Supervisor Dashboard</h1>
        <p className="text-muted text-sm mt-1">Operational oversight and monitoring</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
        <StatCard icon={Ticket} label="Total" value={stats.total} color="primary-500" />
        <StatCard icon={Clock} label="Waiting" value={stats.waiting} color="warning" />
        <StatCard icon={PhoneCall} label="Called" value={stats.called} color="primary-500" />
        <StatCard icon={Monitor} label="Serving" value={stats.serving} color="success" />
        <StatCard icon={CheckCircle2} label="Resolved" value={stats.resolved} color="success" />
        <StatCard icon={AlertTriangle} label="Pending" value={stats.pending} color="warning" />
        <StatCard icon={TrendingUp} label="Avg Wait" value={`${stats.avgWaitTime}m`} color="primary-500" />
        <StatCard icon={Users} label="Agents" value={agents.length} color="primary-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Desks */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Monitor className="w-5 h-5 text-success" /> Active Desks
          </h3>
          <div className="space-y-2">
            {serving.length === 0 ? (
              <p className="text-muted text-sm text-center py-8">No active desks</p>
            ) : (
              serving.map((t) => (
                <div key={t._id} className="flex items-center justify-between p-3 bg-dark-300 rounded-lg border-l-2 border-success">
                  <div>
                    <p className="text-sm font-medium">Desk {t.deskNumber}</p>
                    <p className="text-xs text-muted">Agent: {t.assignedAgentName || 'N/A'}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm">{t.customerName}</p>
                    <p className="text-xs text-muted font-mono">{t.ticketNo}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Agent List */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-primary-500" /> Support Agents
          </h3>
          <div className="space-y-2">
            {agents.map((a) => {
              const agentServing = queue.find(t =>
                (t.assignedAgent?._id === a._id || t.assignedAgent === a._id) &&
                t.status === 'SERVING'
              );
              return (
                <div key={a._id} className="flex items-center justify-between p-3 bg-dark-300 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${agentServing ? 'bg-success animate-pulse' : 'bg-muted'}`} />
                    <div>
                      <p className="text-sm font-medium">{a.name}</p>
                      <p className="text-xs text-muted">Desk {a.deskNumber || 'N/A'} — {a.systemId}</p>
                    </div>
                  </div>
                  <span className={`badge ${agentServing ? 'bg-success/20 text-success border border-success/30' : a.status === 'active' ? 'bg-muted/20 text-muted border border-muted/30' : 'bg-danger/20 text-danger border border-danger/30'}`}>
                    {agentServing ? 'Busy' : a.status}
                  </span>
                </div>
              );
            })}
            {agents.length === 0 && <p className="text-muted text-sm text-center py-4">No agents found</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SupervisorDashboard;
