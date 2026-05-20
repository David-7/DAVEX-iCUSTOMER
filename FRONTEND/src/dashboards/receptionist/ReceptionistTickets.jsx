import { useState, useEffect, useCallback } from 'react';
import { ticketsAPI } from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import { Search, Ticket } from 'lucide-react';

const ReceptionistTickets = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await ticketsAPI.getAll({ search, page: pagination.page, limit: 30 });
      setTickets(data.data);
      setPagination(data.pagination);
    } catch (error) { /* ignore */ }
    setLoading(false);
  }, [search, pagination.page]);

  useEffect(() => { fetchTickets(); }, [fetchTickets]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Today's Tickets</h1>
        <p className="text-muted text-sm mt-1">All tickets created today</p>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search tickets..." className="input-field pl-10" />
      </div>

      {loading ? <LoadingSpinner /> : (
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
                  <th className="text-left p-4 text-sm font-medium text-muted">Created</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((t) => (
                  <tr key={t._id} className="table-row">
                    <td className="p-4 font-mono text-sm text-primary-500">{t.ticketNo}</td>
                    <td className="p-4 text-sm">{t.customerName}</td>
                    <td className="p-4 text-sm text-muted">{t.serviceType}</td>
                    <td className="p-4"><span className={`badge ${t.priority === 'urgent' ? 'bg-danger/20 text-danger border border-danger/30' : t.priority === 'high' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'}`}>{t.priority}</span></td>
                    <td className="p-4"><StatusBadge status={t.status} /></td>
                    <td className="p-4 text-xs text-muted">{new Date(t.createdAt).toLocaleTimeString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {tickets.length === 0 && <p className="text-center text-muted py-8">No tickets found</p>}
        </div>
      )}
    </div>
  );
};

export default ReceptionistTickets;
