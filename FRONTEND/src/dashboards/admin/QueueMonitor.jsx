import { useQueue } from '../../hooks/useQueue';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import { Clock, Users, Wifi } from 'lucide-react';

const QueueMonitor = () => {
  const { queue, loading } = useQueue();

  const waiting = queue.filter(t => t.status === 'WAITING');
  const called = queue.filter(t => t.status === 'CALLED');
  const serving = queue.filter(t => t.status === 'SERVING');

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Queue Monitor</h1>
          <p className="text-muted text-sm mt-1 flex items-center gap-2">
            <Wifi className="w-3 h-3 text-success animate-pulse" /> Real-time updates
          </p>
        </div>
        <div className="flex gap-3 text-sm">
          <span className="badge badge-waiting">Waiting: {waiting.length}</span>
          <span className="badge badge-called">Called: {called.length}</span>
          <span className="badge badge-serving">Serving: {serving.length}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Waiting */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-warning" /> Waiting
            <span className="ml-auto text-sm text-warning">{waiting.length}</span>
          </h3>
          <div className="space-y-2 max-h-[60vh] overflow-y-auto">
            {waiting.map((t, i) => (
              <div key={t._id} className="p-3 bg-dark-300 rounded-lg border-l-2 border-warning">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">#{i + 1} {t.customerName}</span>
                  <span className={`text-xs ${t.priority === 'urgent' ? 'text-danger' : t.priority === 'high' ? 'text-orange-400' : 'text-muted'}`}>{t.priority}</span>
                </div>
                <p className="text-xs text-muted font-mono mt-1">{t.ticketNo}</p>
                <p className="text-xs text-muted mt-1">{t.serviceType}</p>
              </div>
            ))}
            {waiting.length === 0 && <p className="text-sm text-muted text-center py-4">No waiting tickets</p>}
          </div>
        </div>

        {/* Called */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-primary-500" /> Called
            <span className="ml-auto text-sm text-primary-500">{called.length}</span>
          </h3>
          <div className="space-y-2 max-h-[60vh] overflow-y-auto">
            {called.map((t) => (
              <div key={t._id} className="p-3 bg-dark-300 rounded-lg border-l-2 border-primary-500 animate-pulse-slow">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{t.customerName}</span>
                  <span className="text-xs text-primary-500">Desk {t.deskNumber}</span>
                </div>
                <p className="text-xs text-muted font-mono mt-1">{t.ticketNo}</p>
                <p className="text-xs text-muted mt-1">Agent: {t.assignedAgentName || 'N/A'}</p>
              </div>
            ))}
            {called.length === 0 && <p className="text-sm text-muted text-center py-4">No called tickets</p>}
          </div>
        </div>

        {/* Serving */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-success" /> Serving
            <span className="ml-auto text-sm text-success">{serving.length}</span>
          </h3>
          <div className="space-y-2 max-h-[60vh] overflow-y-auto">
            {serving.map((t) => (
              <div key={t._id} className="p-3 bg-dark-300 rounded-lg border-l-2 border-success">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{t.customerName}</span>
                  <span className="text-xs text-success">Desk {t.deskNumber}</span>
                </div>
                <p className="text-xs text-muted font-mono mt-1">{t.ticketNo}</p>
                <p className="text-xs text-muted mt-1">Agent: {t.assignedAgentName || 'N/A'}</p>
              </div>
            ))}
            {serving.length === 0 && <p className="text-sm text-muted text-center py-4">No serving tickets</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default QueueMonitor;
