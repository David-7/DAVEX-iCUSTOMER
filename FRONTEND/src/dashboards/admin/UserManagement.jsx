import { useState, useEffect, useCallback } from 'react';
import { usersAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import {
  Users, Plus, Search, Edit, ShieldOff, ShieldCheck,
  Key, X, Eye, EyeOff, UserPlus, AlertCircle, CheckCircle2
} from 'lucide-react';

const roleOptions = [
  { value: 'receptionist', label: 'Receptionist', prefix: 'RC' },
  { value: 'support_agent', label: 'Support Agent', prefix: 'SA' },
  { value: 'moderator', label: 'Moderator', prefix: 'MD' },
  { value: 'supervisor', label: 'Supervisor', prefix: 'SP' },
  { value: 'admin', label: 'Admin', prefix: 'AD' },
];

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [showResetPw, setShowResetPw] = useState(null);
  const [showEditUser, setShowEditUser] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });

  // Create form
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'receptionist', department: '', deskNumber: '' });
  const [showPw, setShowPw] = useState(false);
  const [creating, setCreating] = useState(false);

  // Reset password
  const [newPassword, setNewPassword] = useState('');
  const [showResetPwVisible, setShowResetPwVisible] = useState(false);

  // Edit form
  const [editForm, setEditForm] = useState({ name: '', email: '', department: '', deskNumber: '', status: '' });

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await usersAPI.getAll({ search, role: roleFilter, page: pagination.page, limit: 20 });
      setUsers(data.data);
      setPagination(data.pagination);
    } catch (error) {
      console.error('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter, pagination.page]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const showMsg = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 4000);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const payload = {
        ...form,
        deskNumber: form.deskNumber ? parseInt(form.deskNumber) : null,
      };
      const { data } = await usersAPI.create(payload);
      showMsg('success', `User created! System ID: ${data.data.systemId}`);
      setShowCreate(false);
      setForm({ name: '', email: '', password: '', role: 'receptionist', department: '', deskNumber: '' });
      fetchUsers();
    } catch (err) {
      showMsg('error', err.response?.data?.message || 'Failed to create user');
    } finally {
      setCreating(false);
    }
  };

  const handleToggleStatus = async (userId) => {
    try {
      const { data } = await usersAPI.toggleStatus(userId);
      showMsg('success', `User ${data.data.status}`);
      fetchUsers();
    } catch (err) {
      showMsg('error', err.response?.data?.message || 'Failed to update status');
    }
  };

  const handleResetPassword = async (userId) => {
    if (!newPassword || newPassword.length < 8) {
      showMsg('error', 'Password must be at least 8 characters');
      return;
    }
    try {
      await usersAPI.resetPassword(userId, { newPassword });
      showMsg('success', 'Password reset successfully');
      setShowResetPw(null);
      setNewPassword('');
    } catch (err) {
      showMsg('error', err.response?.data?.message || 'Failed to reset password');
    }
  };

  const handleEditUser = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...editForm,
        deskNumber: editForm.deskNumber ? parseInt(editForm.deskNumber) : null,
      };
      await usersAPI.update(showEditUser._id, payload);
      showMsg('success', 'User updated');
      setShowEditUser(null);
      fetchUsers();
    } catch (err) {
      showMsg('error', err.response?.data?.message || 'Failed to update user');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold">User Management</h1>
          <p className="text-muted text-sm mt-1">Create and manage dashboard accounts</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Create User
        </button>
      </div>

      {/* Message */}
      {message.text && (
        <div className={`p-3 rounded-lg flex items-center gap-2 text-sm animate-slide-down ${message.type === 'success' ? 'bg-success/10 border border-success/30 text-success' : 'bg-danger/10 border border-danger/30 text-danger'}`}>
          {message.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          {message.text}
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-4 flex-wrap">
        <div className="flex-1 min-w-[200px]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search users..." className="input-field pl-10" />
          </div>
        </div>
        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="input-field w-auto">
          <option value="">All Roles</option>
          {roleOptions.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
        </select>
      </div>

      {/* Users Table */}
      {loading ? <LoadingSpinner /> : (
        <div className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-dark-50/20">
                  <th className="text-left p-4 text-sm font-medium text-muted">System ID</th>
                  <th className="text-left p-4 text-sm font-medium text-muted">Name</th>
                  <th className="text-left p-4 text-sm font-medium text-muted">Email</th>
                  <th className="text-left p-4 text-sm font-medium text-muted">Role</th>
                  <th className="text-left p-4 text-sm font-medium text-muted">Desk</th>
                  <th className="text-left p-4 text-sm font-medium text-muted">Status</th>
                  <th className="text-right p-4 text-sm font-medium text-muted">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id} className="table-row">
                    <td className="p-4 font-mono text-sm text-primary-500">{u.systemId}</td>
                    <td className="p-4 text-sm">{u.name}</td>
                    <td className="p-4 text-sm text-muted">{u.email}</td>
                    <td className="p-4 text-sm capitalize">{u.role.replace('_', ' ')}</td>
                    <td className="p-4 text-sm">{u.deskNumber || '-'}</td>
                    <td className="p-4">
                      <span className={`badge ${u.status === 'active' ? 'bg-success/20 text-success border border-success/30' : u.status === 'suspended' ? 'bg-danger/20 text-danger border border-danger/30' : 'bg-muted/20 text-muted border border-muted/30'}`}>
                        {u.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => { setShowEditUser(u); setEditForm({ name: u.name, email: u.email, department: u.department || '', deskNumber: u.deskNumber || '', status: u.status }); }} className="p-2 hover:bg-dark-200 rounded-lg text-muted hover:text-white transition-colors" title="Edit">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button onClick={() => setShowResetPw(u)} className="p-2 hover:bg-dark-200 rounded-lg text-muted hover:text-warning transition-colors" title="Reset Password">
                          <Key className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleToggleStatus(u._id)} className={`p-2 hover:bg-dark-200 rounded-lg transition-colors ${u.status === 'suspended' ? 'text-success hover:text-green-400' : 'text-danger hover:text-red-400'}`} title={u.status === 'suspended' ? 'Activate' : 'Suspend'}>
                          {u.status === 'suspended' ? <ShieldCheck className="w-4 h-4" /> : <ShieldOff className="w-4 h-4" />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {users.length === 0 && <p className="text-center text-muted py-8">No users found</p>}
          {pagination.pages > 1 && (
            <div className="flex items-center justify-between p-4 border-t border-dark-50/20">
              <p className="text-sm text-muted">Total: {pagination.total}</p>
              <div className="flex gap-2">
                <button disabled={pagination.page <= 1} onClick={() => setPagination(p => ({ ...p, page: p.page - 1 }))} className="btn-outline text-sm py-1 px-3 disabled:opacity-50">Prev</button>
                <span className="text-sm text-muted py-1 px-2">{pagination.page} / {pagination.pages}</span>
                <button disabled={pagination.page >= pagination.pages} onClick={() => setPagination(p => ({ ...p, page: p.page + 1 }))} className="btn-outline text-sm py-1 px-3 disabled:opacity-50">Next</button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Create User Modal */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-lg animate-slide-up max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold flex items-center gap-2"><UserPlus className="w-5 h-5 text-primary-500" /> Create Dashboard User</h3>
              <button onClick={() => setShowCreate(false)} className="text-muted hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="label">Full Name</label>
                <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" required />
              </div>
              <div>
                <label className="label">Email</label>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-field" required />
              </div>
              <div>
                <label className="label">Password</label>
                <div className="relative">
                  <input type={showPw ? 'text' : 'password'} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="input-field pr-10" required minLength={8} />
                  <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-white">
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="label">Role</label>
                <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="input-field">
                  {roleOptions.map(r => <option key={r.value} value={r.value}>{r.label} ({r.prefix}-XXXXXX)</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Department</label>
                  <input type="text" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className="input-field" placeholder="Optional" />
                </div>
                <div>
                  <label className="label">Desk Number</label>
                  <input type="number" value={form.deskNumber} onChange={(e) => setForm({ ...form, deskNumber: e.target.value })} className="input-field" placeholder="Optional" min="1" />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowCreate(false)} className="btn-outline flex-1">Cancel</button>
                <button type="submit" disabled={creating} className="btn-primary flex-1 flex items-center justify-center gap-2">
                  {creating ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Plus className="w-4 h-4" /> Create</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {showResetPw && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-md animate-slide-up">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold flex items-center gap-2"><Key className="w-5 h-5 text-warning" /> Reset Password</h3>
              <button onClick={() => { setShowResetPw(null); setNewPassword(''); setShowResetPwVisible(false); }} className="text-muted hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-3 bg-dark-300 rounded-lg mb-4">
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <p className="text-xs text-muted">System ID</p>
                  <p className="text-primary-500 font-mono font-semibold">{showResetPw.systemId}</p>
                </div>
                <div>
                  <p className="text-xs text-muted">Name</p>
                  <p className="font-medium">{showResetPw.name}</p>
                </div>
                <div>
                  <p className="text-xs text-muted">Role</p>
                  <p className="capitalize">{showResetPw.role?.replace('_', ' ')}</p>
                </div>
                <div>
                  <p className="text-xs text-muted">Email</p>
                  <p className="text-muted">{showResetPw.email}</p>
                </div>
              </div>
            </div>
            <div className="mb-4">
              <label className="label">New Password</label>
              <div className="relative">
                <input type={showResetPwVisible ? 'text' : 'password'} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="input-field pr-20" placeholder="Min 8 characters" minLength={8} />
                <button type="button" onClick={() => setShowResetPwVisible(!showResetPwVisible)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-white">
                  {showResetPwVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button type="button" onClick={() => { const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$%'; let pw = ''; for (let i = 0; i < 12; i++) pw += chars.charAt(Math.floor(Math.random() * chars.length)); setNewPassword(pw); setShowResetPwVisible(true); }} className="text-sm text-primary-500 hover:text-primary-400 mb-4 flex items-center gap-1">
              <Key className="w-3 h-3" /> Generate secure password
            </button>
            {newPassword && (
              <div className="p-3 bg-warning/10 border border-warning/30 rounded-lg mb-4 text-sm">
                <p className="text-warning font-semibold mb-1">New password will be:</p>
                <p className="font-mono text-white tracking-wider">{newPassword}</p>
                <p className="text-xs text-muted mt-1">Make sure to securely share this with the user.</p>
              </div>
            )}
            <div className="flex gap-3">
              <button onClick={() => { setShowResetPw(null); setNewPassword(''); setShowResetPwVisible(false); }} className="btn-outline flex-1">Cancel</button>
              <button onClick={() => handleResetPassword(showResetPw._id)} disabled={!newPassword || newPassword.length < 8} className="btn-warning flex-1 disabled:opacity-50">Reset Password</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {showEditUser && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-lg animate-slide-up">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold">Edit User — <span className="text-primary-500 font-mono">{showEditUser.systemId}</span></h3>
              <button onClick={() => setShowEditUser(null)} className="text-muted hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleEditUser} className="space-y-4">
              <div>
                <label className="label">Name</label>
                <input type="text" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} className="input-field" required />
              </div>
              <div>
                <label className="label">Email</label>
                <input type="email" value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} className="input-field" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Department</label>
                  <input type="text" value={editForm.department} onChange={(e) => setEditForm({ ...editForm, department: e.target.value })} className="input-field" />
                </div>
                <div>
                  <label className="label">Desk Number</label>
                  <input type="number" value={editForm.deskNumber} onChange={(e) => setEditForm({ ...editForm, deskNumber: e.target.value })} className="input-field" min="1" />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowEditUser(null)} className="btn-outline flex-1">Cancel</button>
                <button type="submit" className="btn-primary flex-1">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
