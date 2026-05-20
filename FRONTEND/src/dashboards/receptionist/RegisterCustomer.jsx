import { useState } from 'react';
import { ticketsAPI } from '../../services/api';
import { UserPlus, Ticket, CheckCircle2, AlertCircle, Copy, Printer } from 'lucide-react';

const RegisterCustomer = () => {
  const [form, setForm] = useState({
    customerName: '', email: '', phone: '',
    serviceType: '', issueSummary: '', priority: 'medium', branch: 'PRE4',
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const serviceTypes = [
    'General Inquiry', 'Technical Support', 'Account Issues',
    'Billing', 'New Registration', 'Document Processing',
    'Complaints', 'Returns', 'Consultation', 'Other',
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data } = await ticketsAPI.create(form);
      setResult(data.data);
      setForm({
        customerName: '', email: '', phone: '',
        serviceType: '', issueSummary: '', priority: 'medium', branch: 'PRE4',
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create ticket');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <UserPlus className="w-6 h-6 text-primary-500" /> Register Customer
        </h1>
        <p className="text-muted text-sm mt-1">Create a new ticket for walk-in customer</p>
      </div>

      {error && (
        <div className="p-3 bg-danger/10 border border-danger/30 rounded-lg text-danger text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4" /> {error}
        </div>
      )}

      {/* Success Result */}
      {result && (
        <div className="card border-success/30 animate-slide-up">
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle2 className="w-6 h-6 text-success" />
            <h3 className="text-lg font-semibold text-success">Ticket Created Successfully</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div className="p-4 bg-dark-300 rounded-lg">
              <p className="text-xs text-muted mb-1">Ticket Number</p>
              <div className="flex items-center gap-2">
                <p className="text-xl font-mono font-bold text-primary-500">{result.ticket.ticketNo}</p>
                <button onClick={() => copyToClipboard(result.ticket.ticketNo)} className="p-1 hover:bg-dark-200 rounded text-muted hover:text-white">
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="p-4 bg-dark-300 rounded-lg">
              <p className="text-xs text-muted mb-1">Secure PIN</p>
              <div className="flex items-center gap-2">
                <p className="text-xl font-mono font-bold text-warning">{result.securePin}</p>
                <button onClick={() => copyToClipboard(result.securePin)} className="p-1 hover:bg-dark-200 rounded text-muted hover:text-white">
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
          <p className="text-sm text-muted">
            Please provide the ticket number and PIN to the customer for tracking their queue status.
          </p>
          <button onClick={() => setResult(null)} className="btn-primary mt-4 text-sm">
            Register Another Customer
          </button>
        </div>
      )}

      {/* Registration Form */}
      {!result && (
        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="md:col-span-2">
                <label className="label">Customer Name *</label>
                <input
                  type="text"
                  value={form.customerName}
                  onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                  className="input-field"
                  placeholder="Full name"
                  required
                />
              </div>

              <div>
                <label className="label">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="input-field"
                  placeholder="customer@email.com"
                />
              </div>

              <div>
                <label className="label">Phone Number</label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="input-field"
                  placeholder="+1234567890"
                />
              </div>

              <div>
                <label className="label">Service Type *</label>
                <select
                  value={form.serviceType}
                  onChange={(e) => setForm({ ...form, serviceType: e.target.value })}
                  className="input-field"
                  required
                >
                  <option value="">Select service type</option>
                  {serviceTypes.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <div>
                <label className="label">Priority</label>
                <select
                  value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: e.target.value })}
                  className="input-field"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="label">Issue Summary</label>
                <textarea
                  value={form.issueSummary}
                  onChange={(e) => setForm({ ...form, issueSummary: e.target.value })}
                  className="input-field"
                  rows={3}
                  placeholder="Brief description of the issue or service needed"
                  maxLength={500}
                />
                <p className="text-xs text-muted mt-1">{form.issueSummary.length}/500</p>
              </div>

              <div>
                <label className="label">Branch Code</label>
                <input
                  type="text"
                  value={form.branch}
                  onChange={(e) => setForm({ ...form, branch: e.target.value.toUpperCase() })}
                  className="input-field font-mono"
                  placeholder="PRE4"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full md:w-auto flex items-center justify-center gap-2 py-3"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Ticket className="w-5 h-5" />
                  Generate Ticket
                </>
              )}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default RegisterCustomer;
