import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { ticketsAPI } from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import { Ticket, Clock } from 'lucide-react';

const AgentMyTickets = () => {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTickets = useCallback(async () => {
    try {
      const { data } = await ticketsAPI.getAll({ limit: 100 });
      const mine = data.data.filter(t =>
        t.assignedAgent?._id === user?.id ||
        t.assignedAgent === user?.id ||
        t.assignedAgentName === user?.name
      );
      setTickets(mine);
    } catch (e) { /* ignore */ }
    setLoading(false);
  }, [user]);

  useEffect(() => { fetchTickets(); }, [fetchTickets]);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">My Tickets</h1>
        <p className="text-muted text-sm mt-1">All tickets assigned to you today</p>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-dark-50/20">
                <th className="text-left p-4 text-sm font-medium text-muted">Ticket</th>
                <th className="text-left p-4 text-sm font-medium text-muted">Customer</th>
                <th className="text-left p-4 text-sm font-medium text-muted">Service</th>
                <th className="text-left p-4 text-sm font-medium text-muted">Priority</th>
                <th className="text-left p-4 text-sm font-medium text-muted">Status</th>
                <th className="text-left p-4 text-sm font-medium text-muted">Time</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((t) => (
                <tr key={t._id} className="table-row">
                  <td className="p-4 font-mono text-sm text-primary-500">{t.ticketNo}</td>
                  <td className="p-4 text-sm">{t.customerName}</td>
                  <td className="p-4 text-sm text-muted">{t.serviceType}</td>
                  <td className="p-4 text-sm capitalize">{t.priority}</td>
                  <td className="p-4"><StatusBadge status={t.status} /></td>
                  <td className="p-4 text-xs text-muted">{new Date(t.createdAt).toLocaleTimeString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {tickets.length === 0 && <p className="text-center text-muted py-8">No tickets assigned to you today</p>}
      </div>
    </div>
  );
};

export default AgentMyTickets;
