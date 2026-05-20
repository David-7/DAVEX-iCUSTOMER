import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useQueue } from '../../hooks/useQueue';
import { ticketsAPI } from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import {
  Clock, PhoneCall, Play, CheckCircle2, Pause, ArrowRight,
  FileText, X, AlertCircle, Wifi
} from 'lucide-react';

const AgentQueue = () => {
  const { user } = useAuth();
  const { queue, loading, refetch } = useQueue();
  const [actionLoading, setActionLoading] = useState(null);
  const [error, setError] = useState('');
  const [noteModal, setNoteModal] = useState(null);
  const [note, setNote] = useState('');
  const [statusModal, setStatusModal] = useState(null);

  const waiting = queue.filter(t => t.status === 'WAITING');
  const myTickets = queue.filter(t =>
    (t.assignedAgent?._id === user?.id || t.assignedAgent === user?.id) &&
    ['CALLED', 'SERVING'].includes(t.status)
  );

  const handlePick = async (ticketId) => {
    setActionLoading(ticketId);
    setError('');
    try {
      await ticketsAPI.pick(ticketId);
      refetch();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to pick ticket');
    }
    setActionLoading(null);
  };

  const handleServe = async (ticketId) => {
    setActionLoading(ticketId);
    try {
      await ticketsAPI.serve(ticketId);
      refetch();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to start serving');
    }
    setActionLoading(null);
  };

  const handleStatusUpdate = async (ticketId, status) => {
    setActionLoading(ticketId);
    try {
      await ticketsAPI.updateStatus(ticketId, { status, note: note || undefined });
      setStatusModal(null);
      setNote('');
      refetch();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status');
    }
    setActionLoading(null);
  };

  const handleAddNote = async (ticketId) => {
    if (!note.trim()) return;
    try {
      await ticketsAPI.addNote(ticketId, { note });
      setNoteModal(null);
      setNote('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add note');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Waiting Queue</h1>
          <p className="text-muted text-sm mt-1 flex items-center gap-2">
            <Wifi className="w-3 h-3 text-success animate-pulse" />
            Real-time — Desk {user?.deskNumber || 'N/A'}
          </p>
        </div>
        <span className="badge badge-waiting text-lg px-4 py-1">{waiting.length} waiting</span>
      </div>

      {error && (
        <div className="p-3 bg-danger/10 border border-danger/30 rounded-lg text-danger text-sm flex items-center gap-2 animate-slide-down">
          <AlertCircle className="w-4 h-4" /> {error}
          <button onClick={() => setError('')} className="ml-auto"><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* My Current Tickets */}
      {myTickets.length > 0 && (
        <div className="card border-primary-500/30">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Play className="w-5 h-5 text-success" /> My Active Tickets
          </h3>
          <div className="space-y-3">
            {myTickets.map((t) => (
              <div key={t._id} className="p-4 bg-dark-300 rounded-xl border border-dark-50/20">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="font-semibold text-lg">{t.customerName}</p>
                    <p className="text-sm text-primary-500 font-mono">{t.ticketNo}</p>
                  </div>
                  <StatusBadge status={t.status} />
                </div>
                <div className="grid grid-cols-3 gap-2 text-sm text-muted mb-3">
                  <span>Service: {t.serviceType}</span>
                  <span>Priority: <span className="capitalize">{t.priority}</span></span>
                  <span>Desk: {t.deskNumber}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {t.status === 'CALLED' && (
                    <button
                      onClick={() => handleServe(t._id)}
                      disabled={actionLoading === t._id}
                      className="btn-success text-sm py-2 px-4 flex items-center gap-1"
                    >
                      <Play className="w-4 h-4" /> SERVING
                    </button>
                  )}
                  {t.status === 'SERVING' && (
                    <>
                      <button onClick={() => { setStatusModal({ ticket: t, status: 'RESOLVED' }); }} className="btn-success text-sm py-2 px-4 flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" /> RESOLVED
                      </button>
                      <button onClick={() => { setStatusModal({ ticket: t, status: 'PENDING' }); }} className="btn-warning text-sm py-2 px-4 flex items-center gap-1">
                        <Pause className="w-4 h-4" /> PENDING
                      </button>
                      <button onClick={() => { setStatusModal({ ticket: t, status: 'REFERRED' }); }} className="btn-outline text-sm py-2 px-4 flex items-center gap-1">
                        <ArrowRight className="w-4 h-4" /> REFER
                      </button>
                    </>
                  )}
                  <button onClick={() => setNoteModal(t)} className="btn-outline text-sm py-2 px-4 flex items-center gap-1">
                    <FileText className="w-4 h-4" /> Add Note
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Waiting Queue */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Clock className="w-5 h-5 text-warning" /> Waiting Queue
        </h3>
        <div className="space-y-2">
          {waiting.length === 0 ? (
            <p className="text-muted text-sm text-center py-8">No customers waiting</p>
          ) : (
            waiting.map((t, i) => (
              <div key={t._id} className="flex items-center justify-between p-4 bg-dark-300 rounded-lg hover:bg-dark-200 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-warning/10 flex items-center justify-center">
                    <span className="text-lg font-bold text-warning">#{i + 1}</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium">{t.customerName}</p>
                    <p className="text-xs text-muted font-mono">{t.ticketNo}</p>
                    <p className="text-xs text-muted">{t.serviceType} — <span className="capitalize">{t.priority}</span></p>
                  </div>
                </div>
                <button
                  onClick={() => handlePick(t._id)}
                  disabled={actionLoading === t._id || myTickets.some(mt => mt.status === 'SERVING')}
                  className="btn-primary text-sm py-2 px-4 flex items-center gap-1 disabled:opacity-50"
                >
                  {actionLoading === t._id ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <PhoneCall className="w-4 h-4" /> CALL
                    </>
                  )}
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Status Update Modal */}
      {statusModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-md animate-slide-up">
            <h3 className="text-lg font-semibold mb-4">
              Mark as {statusModal.status}
            </h3>
            <p className="text-sm text-muted mb-4">
              Ticket: <span className="text-primary-500 font-mono">{statusModal.ticket.ticketNo}</span> — {statusModal.ticket.customerName}
            </p>
            <div className="mb-4">
              <label className="label">Note (optional)</label>
              <textarea value={note} onChange={(e) => setNote(e.target.value)} className="input-field" rows={3} placeholder="Add a note..." />
            </div>
            <div className="flex gap-3">
              <button onClick={() => { setStatusModal(null); setNote(''); }} className="btn-outline flex-1">Cancel</button>
              <button
                onClick={() => handleStatusUpdate(statusModal.ticket._id, statusModal.status)}
                className={`flex-1 font-semibold py-2.5 px-6 rounded-lg ${statusModal.status === 'RESOLVED' ? 'btn-success' : statusModal.status === 'PENDING' ? 'btn-warning' : 'btn-primary'}`}
              >
                Confirm {statusModal.status}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Note Modal */}
      {noteModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-md animate-slide-up">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Add Note</h3>
              <button onClick={() => { setNoteModal(null); setNote(''); }} className="text-muted hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <p className="text-sm text-muted mb-4">{noteModal.ticketNo} — {noteModal.customerName}</p>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} className="input-field mb-4" rows={4} placeholder="Type your note..." />
            <div className="flex gap-3">
              <button onClick={() => { setNoteModal(null); setNote(''); }} className="btn-outline flex-1">Cancel</button>
              <button onClick={() => handleAddNote(noteModal._id)} className="btn-primary flex-1">Save Note</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AgentQueue;
