import React, { useEffect, useState } from 'react';
import api from '../api';

const emptyForm = { title: '', module: 'General', preconditions: '', steps: '', expectedResult: '', priority: 'Medium', status: 'Not Run' };
const statusClass = { Pass: 'badge-pass', Fail: 'badge-fail', Blocked: 'badge-blocked', 'Not Run': 'badge-notrun' };
const priorityClass = { Low: 'badge-low', Medium: 'badge-medium', High: 'badge-high', Critical: 'badge-critical' };

export default function TestCases() {
  const [testCases, setTestCases] = useState([]);
  const [filters, setFilters] = useState({ status: '', priority: '', search: '' });
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);

  async function load() {
    setLoading(true);
    const params = {};
    if (filters.status) params.status = filters.status;
    if (filters.priority) params.priority = filters.priority;
    if (filters.search) params.search = filters.search;
    const res = await api.get('/testcases', { params });
    setTestCases(res.data);
    setLoading(false);
  }

  useEffect(() => { load(); }, [filters]);

  function openCreate() {
    setForm(emptyForm);
    setEditingId(null);
    setShowModal(true);
  }

  function openEdit(tc) {
    setForm({ title: tc.title, module: tc.module, preconditions: tc.preconditions, steps: tc.steps, expectedResult: tc.expectedResult, priority: tc.priority, status: tc.status });
    setEditingId(tc._id);
    setShowModal(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    if (editingId) {
      await api.put(`/testcases/${editingId}`, form);
    } else {
      await api.post('/testcases', form);
    }
    setShowModal(false);
    load();
  }

  async function handleDelete(id) {
    if (!confirm('Delete this test case?')) return;
    await api.delete(`/testcases/${id}`);
    load();
  }

  async function quickStatus(tc, status) {
    await api.put(`/testcases/${tc._id}`, { status });
    load();
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-800">Test Cases</h1>
        <button onClick={openCreate} className="btn-primary">+ New Test Case</button>
      </div>

      <div className="flex flex-wrap gap-3">
        <input placeholder="Search title..." className="input-field w-56"
          value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
        <select className="input-field w-40" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
          <option value="">All Statuses</option>
          <option>Not Run</option><option>Pass</option><option>Fail</option><option>Blocked</option>
        </select>
        <select className="input-field w-40" value={filters.priority} onChange={(e) => setFilters({ ...filters, priority: e.target.value })}>
          <option value="">All Priorities</option>
          <option>Low</option><option>Medium</option><option>High</option><option>Critical</option>
        </select>
      </div>

      <div className="card overflow-x-auto">
        {loading ? (
          <p className="text-gray-400 text-sm">Loading...</p>
        ) : testCases.length === 0 ? (
          <p className="text-gray-400 text-sm">No test cases found. Create one to get started.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b border-gray-100">
                <th className="pb-2 pr-4">Title</th>
                <th className="pb-2 pr-4">Module</th>
                <th className="pb-2 pr-4">Priority</th>
                <th className="pb-2 pr-4">Status</th>
                <th className="pb-2 pr-4">Created By</th>
                <th className="pb-2"></th>
              </tr>
            </thead>
            <tbody>
              {testCases.map((tc) => (
                <tr key={tc._id} className="border-b border-gray-50 last:border-0">
                  <td className="py-3 pr-4 font-medium text-gray-800">{tc.title}</td>
                  <td className="py-3 pr-4 text-gray-500">{tc.module}</td>
                  <td className="py-3 pr-4"><span className={`badge ${priorityClass[tc.priority]}`}>{tc.priority}</span></td>
                  <td className="py-3 pr-4">
                    <select
                      className={`badge ${statusClass[tc.status]} border-0 cursor-pointer`}
                      value={tc.status}
                      onChange={(e) => quickStatus(tc, e.target.value)}
                    >
                      <option>Not Run</option><option>Pass</option><option>Fail</option><option>Blocked</option>
                    </select>
                  </td>
                  <td className="py-3 pr-4 text-gray-500">{tc.createdBy?.name || '—'}</td>
                  <td className="py-3 text-right space-x-2 whitespace-nowrap">
                    <button onClick={() => openEdit(tc)} className="text-brand-600 hover:underline">Edit</button>
                    <button onClick={() => handleDelete(tc._id)} className="text-red-500 hover:underline">Delete</button>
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
            <h2 className="text-lg font-bold text-gray-800 mb-4">{editingId ? 'Edit Test Case' : 'New Test Case'}</h2>
            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-700">Title</label>
                <input required className="input-field mt-1" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium text-gray-700">Module</label>
                  <input className="input-field mt-1" value={form.module} onChange={(e) => setForm({ ...form, module: e.target.value })} />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Priority</label>
                  <select className="input-field mt-1" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                    <option>Low</option><option>Medium</option><option>High</option><option>Critical</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Preconditions</label>
                <textarea className="input-field mt-1" rows={2} value={form.preconditions} onChange={(e) => setForm({ ...form, preconditions: e.target.value })} />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Steps</label>
                <textarea required className="input-field mt-1" rows={3} value={form.steps} onChange={(e) => setForm({ ...form, steps: e.target.value })} />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Expected Result</label>
                <textarea required className="input-field mt-1" rows={2} value={form.expectedResult} onChange={(e) => setForm({ ...form, expectedResult: e.target.value })} />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Status</label>
                <select className="input-field mt-1" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option>Not Run</option><option>Pass</option><option>Fail</option><option>Blocked</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">{editingId ? 'Save Changes' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
