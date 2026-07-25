import React, { useEffect, useState } from 'react';
import api from '../api';

const emptyForm = {
  title: '', description: '', stepsToReproduce: '', severity: 'Medium', priority: 'Medium',
  status: 'Open', module: 'General', environment: '', screenshotUrl: ''
};
const severityClass = { Low: 'badge-low', Medium: 'badge-medium', High: 'badge-high', Critical: 'badge-critical' };
const statusClass = { Open: 'badge-open', 'In Progress': 'badge-inprogress', Resolved: 'badge-resolved', Closed: 'badge-closed', Reopened: 'badge-reopened' };

export default function Bugs() {
  const [bugs, setBugs] = useState([]);
  const [filters, setFilters] = useState({ status: '', severity: '', search: '' });
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);

  async function load() {
    setLoading(true);
    const params = {};
    if (filters.status) params.status = filters.status;
    if (filters.severity) params.severity = filters.severity;
    if (filters.search) params.search = filters.search;
    const res = await api.get('/bugs', { params });
    setBugs(res.data);
    setLoading(false);
  }

  useEffect(() => { load(); }, [filters]);

  function openCreate() {
    setForm(emptyForm);
    setEditingId(null);
    setShowModal(true);
  }

  function openEdit(bug) {
    setForm({
      title: bug.title, description: bug.description, stepsToReproduce: bug.stepsToReproduce,
      severity: bug.severity, priority: bug.priority, status: bug.status, module: bug.module,
      environment: bug.environment, screenshotUrl: bug.screenshotUrl
    });
    setEditingId(bug._id);
    setShowModal(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    if (editingId) {
      await api.put(`/bugs/${editingId}`, form);
    } else {
      await api.post('/bugs', form);
    }
    setShowModal(false);
    load();
  }

  async function handleDelete(id) {
    if (!confirm('Delete this bug?')) return;
    await api.delete(`/bugs/${id}`);
    load();
  }

  async function quickStatus(bug, status) {
    await api.put(`/bugs/${bug._id}`, { status });
    load();
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-800">Bugs</h1>
        <button onClick={openCreate} className="btn-primary">+ Report Bug</button>
      </div>

      <div className="flex flex-wrap gap-3">
        <input placeholder="Search title..." className="input-field w-56"
          value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
        <select className="input-field w-40" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
          <option value="">All Statuses</option>
          <option>Open</option><option>In Progress</option><option>Resolved</option><option>Closed</option><option>Reopened</option>
        </select>
        <select className="input-field w-40" value={filters.severity} onChange={(e) => setFilters({ ...filters, severity: e.target.value })}>
          <option value="">All Severities</option>
          <option>Low</option><option>Medium</option><option>High</option><option>Critical</option>
        </select>
      </div>

      <div className="card overflow-x-auto">
        {loading ? (
          <p className="text-gray-400 text-sm">Loading...</p>
        ) : bugs.length === 0 ? (
          <p className="text-gray-400 text-sm">No bugs found. Report one to get started.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b border-gray-100">
                <th className="pb-2 pr-4">Title</th>
                <th className="pb-2 pr-4">Module</th>
                <th className="pb-2 pr-4">Severity</th>
                <th className="pb-2 pr-4">Status</th>
                <th className="pb-2 pr-4">Reported By</th>
                <th className="pb-2"></th>
              </tr>
            </thead>
            <tbody>
              {bugs.map((bug) => (
                <tr key={bug._id} className="border-b border-gray-50 last:border-0">
                  <td className="py-3 pr-4 font-medium text-gray-800">{bug.title}</td>
                  <td className="py-3 pr-4 text-gray-500">{bug.module}</td>
                  <td className="py-3 pr-4"><span className={`badge ${severityClass[bug.severity]}`}>{bug.severity}</span></td>
                  <td className="py-3 pr-4">
                    <select
                      className={`badge ${statusClass[bug.status]} border-0 cursor-pointer`}
                      value={bug.status}
                      onChange={(e) => quickStatus(bug, e.target.value)}
                    >
                      <option>Open</option><option>In Progress</option><option>Resolved</option><option>Closed</option><option>Reopened</option>
                    </select>
                  </td>
                  <td className="py-3 pr-4 text-gray-500">{bug.reportedBy?.name || '—'}</td>
                  <td className="py-3 text-right space-x-2 whitespace-nowrap">
                    <button onClick={() => openEdit(bug)} className="text-brand-600 hover:underline">Edit</button>
                    <button onClick={() => handleDelete(bug._id)} className="text-red-500 hover:underline">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-20">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-bold text-gray-800 mb-4">{editingId ? 'Edit Bug' : 'Report New Bug'}</h2>
            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-700">Title</label>
                <input required className="input-field mt-1" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Description</label>
                <textarea required className="input-field mt-1" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Steps to Reproduce</label>
                <textarea className="input-field mt-1" rows={3} value={form.stepsToReproduce} onChange={(e) => setForm({ ...form, stepsToReproduce: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium text-gray-700">Module</label>
                  <input className="input-field mt-1" value={form.module} onChange={(e) => setForm({ ...form, module: e.target.value })} />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Environment</label>
                  <input placeholder="e.g. Windows 11 / Chrome 126" className="input-field mt-1" value={form.environment} onChange={(e) => setForm({ ...form, environment: e.target.value })} />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-sm font-medium text-gray-700">Severity</label>
                  <select className="input-field mt-1" value={form.severity} onChange={(e) => setForm({ ...form, severity: e.target.value })}>
                    <option>Low</option><option>Medium</option><option>High</option><option>Critical</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Priority</label>
                  <select className="input-field mt-1" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                    <option>Low</option><option>Medium</option><option>High</option><option>Critical</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Status</label>
                  <select className="input-field mt-1" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                    <option>Open</option><option>In Progress</option><option>Resolved</option><option>Closed</option><option>Reopened</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Screenshot URL (optional)</label>
                <input className="input-field mt-1" placeholder="https://..." value={form.screenshotUrl} onChange={(e) => setForm({ ...form, screenshotUrl: e.target.value })} />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">{editingId ? 'Save Changes' : 'Report Bug'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
