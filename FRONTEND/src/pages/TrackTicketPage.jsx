import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ticketsAPI } from '../services/api';
import Logo from '../components/Logo';
import StatusBadge from '../components/StatusBadge';
import {
  Search, ArrowLeft, Ticket, User, Clock, MapPin,
  AlertCircle, CheckCircle2, Loader2
} from 'lucide-react';

const TrackTicketPage = () => {
  const [ticketNo, setTicketNo] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleTrack = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setLoading(true);

    try {
      const { data } = await ticketsAPI.track({
        ticketNo: ticketNo.trim().toUpperCase(),
        identifier: identifier.trim(),
      });
      setResult(data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to find ticket. Please check your details.');
    } finally {
      setLoading(false);
    }
  };

  const statusMessages = {
    WAITING: 'Your ticket is in the queue. Please wait for your number to be called.',
    CALLED: 'You are being called! Please proceed to the assigned desk.',
    SERVING: 'You are currently being served.',
    PENDING: 'Your ticket is pending. Please wait for further updates.',
    REFERRED: 'Your ticket has been referred to another department.',
    RESOLVED: 'Your issue has been resolved.',
    CLOSED: 'This ticket has been closed.',
  };

  return (
    <div className="min-h-screen bg-dark-400 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary-500/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-primary-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-lg">
        <div className="text-center mb-8 animate-fade-in">
          <Logo size="lg" showTagline />
        </div>

        {/* Search Form */}
        <div className="card-glass animate-slide-up">
          <div className="flex items-center gap-2 mb-6">
            <Search className="w-5 h-5 text-primary-500" />
            <h2 className="text-xl font-semibold">Track Your Ticket</h2>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-danger/10 border border-danger/30 rounded-lg text-danger text-sm flex items-center gap-2 animate-slide-down">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleTrack} className="space-y-4">
            <div>
              <label className="label">Ticket Number</label>
              <input
                type="text"
                value={ticketNo}
                onChange={(e) => setTicketNo(e.target.value.toUpperCase())}
                placeholder="e.g. PRE4-20260520-0001"
                className="input-field font-mono tracking-wider"
                required
              />
            </div>

            <div>
              <label className="label">Email or Secure PIN</label>
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Enter email or 6-digit PIN"
                className="input-field"
                required
              />
              <p className="text-xs text-muted mt-1">Use the email or PIN provided during registration</p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 py-3"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <Search className="w-5 h-5" />
                  Track Ticket
                </>
              )}
            </button>
          </form>
        </div>

        {/* Results */}
        {result && (
          <div className="card-glass mt-6 animate-slide-up">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Ticket className="w-5 h-5 text-primary-500" />
                <h3 className="text-lg font-semibold">{result.ticketNo}</h3>
              </div>
              <StatusBadge status={result.status} />
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted">Customer</p>
                  <p className="text-sm font-medium flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-muted" />
                    {result.customerName}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted">Service</p>
                  <p className="text-sm font-medium">{result.serviceType}</p>
                </div>
              </div>

              {result.queuePosition && (
                <div className="p-4 bg-primary-500/10 border border-primary-500/30 rounded-lg text-center">
                  <p className="text-sm text-muted">Queue Position</p>
                  <p className="text-4xl font-bold text-primary-500 mt-1">#{result.queuePosition}</p>
                </div>
              )}

              {result.deskNumber && (
                <div className="p-4 bg-success/10 border border-success/30 rounded-lg text-center">
                  <p className="text-sm text-muted flex items-center justify-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    Assigned Desk
                  </p>
                  <p className="text-3xl font-bold text-success mt-1">Desk {result.deskNumber}</p>
                  {result.assignedAgent && (
                    <p className="text-sm text-muted mt-1">Agent: {result.assignedAgent}</p>
                  )}
                </div>
              )}

              <div className="p-3 bg-dark-300 rounded-lg">
                <p className="text-sm text-muted">
                  {statusMessages[result.status] || 'Please check with the receptionist.'}
                </p>
              </div>

              <div className="text-xs text-muted flex items-center gap-1">
                <Clock className="w-3 h-3" />
                Created: {new Date(result.createdAt).toLocaleString()}
              </div>
            </div>
          </div>
        )}

        <div className="mt-6 text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-muted hover:text-primary-500 transition-colors text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Staff Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default TrackTicketPage;
