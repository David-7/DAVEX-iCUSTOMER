import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useTicketStats } from '../../hooks/useTicketStats';
import { ticketsAPI } from '../../services/api';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import { Ticket, Clock, CheckCircle2, Users, PhoneCall, AlertTriangle } from 'lucide-react';

const AgentDashboard = () => {
  const { user } = useAuth();
  const { stats, loading: statsLoading } = useTicketStats();
  const [myTickets, setMyTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyTickets = async () => {
      try {
        const { data } = await ticketsAPI.getAll({ limit: 10 });
        const mine = data.data.filter(t =>
          t.assignedAgent?._id === user?.id || t.assignedAgent === user?.id
        );
        setMyTickets(mine);
      } catch (e) { /* ignore */ }
      setLoading(false);
    };
    fetchMyTickets();
  }, [user]);

  if (statsLoading) return <LoadingSpinner text="Loading dashboard..." />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Agent Dashboard</h1>
        <p className="text-muted text-sm mt-1">
          {user?.name} — Desk {user?.deskNumber || 'Unassigned'}
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard icon={Clock} label="Waiting" value={stats.waiting} color="warning" />
        <StatCard icon={PhoneCall} label="Called" value={stats.called} color="primary-500" />
        <StatCard icon={Users} label="Serving" value={stats.serving} color="success" />
        <StatCard icon={CheckCircle2} label="Resolved" value={stats.resolved} color="success" />
        <StatCard icon={AlertTriangle} label="Pending" value={stats.pending} color="warning" />
        <StatCard icon={Ticket} label="Total" value={stats.total} color="primary-500" />
      </div>

      <div className="card">
        <h3 className="text-lg font-semibold mb-4">My Active Tickets</h3>
        <div className="space-y-2">
          {myTickets.length === 0 ? (
            <p className="text-muted text-sm text-center py-8">No active tickets assigned to you</p>
          ) : (
            myTickets.map((t) => (
              <div key={t._id} className="flex items-center justify-between p-3 bg-dark-300 rounded-lg">
                <div>
                  <p className="text-sm font-medium">{t.customerName}</p>
                  <p className="text-xs text-muted font-mono">{t.ticketNo}</p>
                </div>
                <StatusBadge status={t.status} />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default AgentDashboard;
