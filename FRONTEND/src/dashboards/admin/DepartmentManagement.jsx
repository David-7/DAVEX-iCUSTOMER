import { useState, useEffect } from 'react';
import { departmentsAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { Building2, Plus, Edit, Trash2, X, CheckCircle2, AlertCircle } from 'lucide-react';

const DepartmentManagement = () => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [form, setForm] = useState({ name: '', branchCode: '', description: '' });
  const [message, setMessage] = useState({ type: '', text: '' });

  const fetchDepartments = async () => {
    try {
      const { data } = await departmentsAPI.getAll();
      setDepartments(data.data);
    } catch (e) { /* ignore */ }
    setLoading(false);
  };

  useEffect(() => { fetchDepartments(); }, []);

  const showMsg = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 3000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingDept) {
        await departmentsAPI.update(editingDept._id, form);
        showMsg('success', 'Department updated');
      } else {
        await departmentsAPI.create(form);
        showMsg('success', 'Department created');
      }
      setShowForm(false);
      setEditingDept(null);
      setForm({ name: '', branchCode: '', description: '' });
      fetchDepartments();
    } catch (err) {
      showMsg('error', err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this department?')) return;
    try {
      await departmentsAPI.delete(id);
      showMsg('success', 'Department deleted');
      fetchDepartments();
    } catch (err) {
      showMsg('error', 'Failed to delete');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Departments</h1>
          <p className="text-muted text-sm mt-1">Manage departments and branch codes</p>
        </div>
        <button onClick={() => { setShowForm(true); setEditingDept(null); setForm({ name: '', branchCode: '', description: '' }); }} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Department
        </button>
      </div>

      {message.text && (
        <div className={`p-3 rounded-lg flex items-center gap-2 text-sm ${message.type === 'success' ? 'bg-success/10 border border-success/30 text-success' : 'bg-danger/10 border border-danger/30 text-danger'}`}>
          {message.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {departments.map((dept) => (
          <div key={dept._id} className="card hover:border-primary-500/30 transition-colors">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-primary-500" />
                <h3 className="font-semibold">{dept.name}</h3>
              </div>
              <div className="flex gap-1">
                <button onClick={() => { setEditingDept(dept); setForm({ name: dept.name, branchCode: dept.branchCode, description: dept.description }); setShowForm(true); }} className="p-1.5 hover:bg-dark-200 rounded text-muted hover:text-white">
                  <Edit className="w-4 h-4" />
                </button>
                <button onClick={() => handleDelete(dept._id)} className="p-1.5 hover:bg-dark-200 rounded text-muted hover:text-danger">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <p className="text-sm text-muted">{dept.description || 'No description'}</p>
            <p className="text-xs text-primary-500 font-mono mt-2">Branch: {dept.branchCode}</p>
          </div>
        ))}
        {departments.length === 0 && (
          <div className="col-span-full text-center text-muted py-12">No departments created yet</div>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-md animate-slide-up">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold">{editingDept ? 'Edit' : 'Add'} Department</h3>
              <button onClick={() => setShowForm(false)} className="text-muted hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Department Name</label>
                <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" required />
              </div>
              <div>
                <label className="label">Branch Code</label>
                <input type="text" value={form.branchCode} onChange={(e) => setForm({ ...form, branchCode: e.target.value.toUpperCase() })} className="input-field font-mono" placeholder="e.g. PRE4" required />
              </div>
              <div>
                <label className="label">Description</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field" rows={3} />
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowForm(false)} className="btn-outline flex-1">Cancel</button>
                <button type="submit" className="btn-primary flex-1">{editingDept ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DepartmentManagement;
