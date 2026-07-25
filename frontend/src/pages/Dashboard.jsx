import React, { useEffect, useState } from 'react';
import api from '../api';

function StatCard({ label, value, sub, color }) {
  return (
    <div className="card">
      <p className="text-sm text-gray-500">{label}</p>
      <p className={`text-3xl font-bold mt-1 ${color || 'text-gray-800'}`}>{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  );
}

function BarRow({ label, count, total, colorClass }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="mb-2">
      <div className="flex justify-between text-sm mb-1">
        <span className="text-gray-600">{label}</span>
        <span className="font-medium text-gray-800">{count}</span>
      </div>
      <div className="w-full bg-gray-100 rounded-full h-2">
        <div className={`h-2 rounded-full ${colorClass}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/dashboard').then((res) => setStats(res.data)).catch((err) => {
      setError(err.response?.data?.message || 'Failed to load dashboard');
    });
  }, []);

  if (error) return <div className="p-6 text-red-600">{error}</div>;
  if (!stats) return <div className="p-6 text-gray-500">Loading dashboard...</div>;

  const tcTotal = stats.totalTestCases;
  const bugTotal = stats.totalBugs;

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Test Cases" value={tcTotal} />
        <StatCard label="Pass Rate" value={`${stats.passRate}%`} color="text-green-600" sub="Of executed test cases" />
        <StatCard label="Total Bugs" value={bugTotal} />
        <StatCard label="Open Bugs" value={stats.openBugs} color="text-red-600" sub="Open + In Progress + Reopened" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="font-semibold text-gray-800 mb-4">Test Cases by Status</h2>
          <BarRow label="Pass" count={stats.testCasesByStatus.Pass} total={tcTotal} colorClass="bg-green-500" />
          <BarRow label="Fail" count={stats.testCasesByStatus.Fail} total={tcTotal} colorClass="bg-red-500" />
          <BarRow label="Blocked" count={stats.testCasesByStatus.Blocked} total={tcTotal} colorClass="bg-gray-400" />
          <BarRow label="Not Run" count={stats.testCasesByStatus['Not Run']} total={tcTotal} colorClass="bg-blue-400" />
        </div>

        <div className="card">
          <h2 className="font-semibold text-gray-800 mb-4">Bugs by Severity</h2>
          <BarRow label="Critical" count={stats.bugsBySeverity.Critical} total={bugTotal} colorClass="bg-red-600" />
          <BarRow label="High" count={stats.bugsBySeverity.High} total={bugTotal} colorClass="bg-orange-500" />
          <BarRow label="Medium" count={stats.bugsBySeverity.Medium} total={bugTotal} colorClass="bg-yellow-500" />
          <BarRow label="Low" count={stats.bugsBySeverity.Low} total={bugTotal} colorClass="bg-gray-400" />
        </div>
      </div>

      <div className="card">
        <h2 className="font-semibold text-gray-800 mb-4">Recently Reported Bugs</h2>
        {stats.recentBugs.length === 0 ? (
          <p className="text-sm text-gray-400">No bugs reported yet.</p>
        ) : (
          <div className="divide-y divide-gray-100">
            {stats.recentBugs.map((bug) => (
              <div key={bug._id} className="py-3 flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-800 text-sm">{bug.title}</p>
                  <p className="text-xs text-gray-400">
                    Reported by {bug.reportedBy?.name || 'Unknown'} · {new Date(bug.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <span className={`badge badge-${bug.severity.toLowerCase()}`}>{bug.severity}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
