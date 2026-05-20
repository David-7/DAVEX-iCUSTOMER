import { useState, useEffect, useCallback } from 'react';
import { ticketsAPI } from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import { Search, Ticket, Filter, Calendar, ChevronDown, ChevronUp, FileText } from 'lucide-react';

const AdminTickets = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [expandedTicket, setExpandedTicket] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await ticketsAPI.getAll({
        search, status: statusFilter, archived: showArchived ? 'true' : 'false',
        page: pagination.page, limit: 30,
      });
      setTickets(data.data);
      setPagination(data.pagination);
    } catch (error) {
      console.error('Failed to fetch tickets');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, showArchived, pagination.page]);

  useEffect(() => { fetchTickets(); }, [fetchTickets]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Ticket Management</h1>
        <p className="text-muted text-sm mt-1">View and manage all tickets</p>
      </div>

      {/* Filters */}
      <div className="flex gap-4 flex-wrap">
        <div className="flex-1 min-w-[200px] relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search tickets..." className="input-field pl-10" />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field w-auto">
          <option value="">All Status</option>
          {['WAITING', 'CALLED', 'SERVING', 'PENDING', 'REFERRED', 'RESOLVED', 'CLOSED'].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <button onClick={() => setShowArchived(!showArchived)} className={`btn-outline text-sm ${showArchived ? 'bg-primary-500/10' : ''}`}>
          {showArchived ? 'Showing Archived' : 'Show Archived'}
        </button>
      </div>

      {loading ? <LoadingSpinner /> : (
        <div className="card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-dark-50/20">
                  <th className="text-left p-4 text-sm font-medium text-muted">Ticket No</th>
                  <th className="text-left p-4 text-sm font-medium text-muted">Customer</th>
                  <th className="text-left p-4 text-sm font-medium text-muted">Service</th>
                  <th className="text-left p-4 text-sm font-medium text-muted">Priority</th>
                  <th className="text-left p-4 text-sm font-medium text-muted">Agent</th>
                  <th className="text-left p-4 text-sm font-medium text-muted">Desk</th>
                  <th className="text-left p-4 text-sm font-medium text-muted">Status</th>
                  <th className="text-left p-4 text-sm font-medium text-muted">Time</th>
                  <th className="text-right p-4 text-sm font-medium text-muted"></th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((t) => (
                  <tr key={t._id} className="table-row cursor-pointer" onClick={() => setExpandedTicket(expandedTicket === t._id ? null : t._id)}>
                    <td className="p-4 font-mono text-sm text-primary-500">{t.ticketNo}</td>
                    <td className="p-4 text-sm">{t.customerName}</td>
                    <td className="p-4 text-sm text-muted">{t.serviceType}</td>
                    <td className="p-4"><span className={`badge ${t.priority === 'urgent' ? 'bg-danger/20 text-danger border border-danger/30' : t.priority === 'high' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' : t.priority === 'low' ? 'bg-gray-500/20 text-gray-400 border border-gray-500/30' : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'}`}>{t.priority}</span></td>
                    <td className="p-4 text-sm">{t.assignedAgentName || '-'}</td>
                    <td className="p-4 text-sm">{t.deskNumber || '-'}</td>
                    <td className="p-4"><StatusBadge status={t.status} /></td>
                    <td className="p-4 text-xs text-muted">{new Date(t.createdAt).toLocaleTimeString()}</td>
                    <td className="p-4 text-right">{expandedTicket === t._id ? <ChevronUp className="w-4 h-4 text-muted inline" /> : <ChevronDown className="w-4 h-4 text-muted inline" />}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {tickets.length === 0 && <p className="text-center text-muted py-8">No tickets found</p>}
          {pagination.pages > 1 && (
            <div className="flex items-center justify-between p-4 border-t border-dark-50/20">
              <p className="text-sm text-muted">Total: {pagination.total}</p>
              <div className="flex gap-2">
                <button disabled={pagination.page <= 1} onClick={() => setPagination(p => ({ ...p, page: p.page - 1 }))} className="btn-outline text-sm py-1 px-3 disabled:opacity-50">Prev</button>
                <span className="text-sm text-muted py-1">{pagination.page} / {pagination.pages}</span>
                <button disabled={pagination.page >= pagination.pages} onClick={() => setPagination(p => ({ ...p, page: p.page + 1 }))} className="btn-outline text-sm py-1 px-3 disabled:opacity-50">Next</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminTickets;
