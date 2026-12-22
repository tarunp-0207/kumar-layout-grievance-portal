import React, { useEffect, useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { fetchAllGrievances } from '../../services/grievanceService';
import { fetchProfilesByRole } from '../../services/adminService';
import { exportToCsv, formatDate } from '../../utils/formatters';
import { PageHeader } from '../../components/dashboard/StatCard';
import { ErrorAlert, LoadingSpinner } from '../../components/common/FeedbackStates';

export default function AnalyticsReports() {
  const [grievances, setGrievances] = useState([]);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      setLoading(true);
      setError('');
      const [gData, sData] = await Promise.all([fetchAllGrievances(), fetchProfilesByRole('staff')]);
      setGrievances(gData);
      setStaff(sData);
    } catch (err) {
      setError(err.message || 'Failed to load reports.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const categorySummary = useMemo(() => {
    const map = {};
    grievances.forEach((g) => {
      const cat = g.category?.name || 'Uncategorized';
      if (!map[cat]) map[cat] = { category: cat, total: 0, open: 0, resolved: 0, reopened: 0 };
      map[cat].total += 1;
      if (['Resolved', 'Closed'].includes(g.status)) map[cat].resolved += 1;
      else map[cat].open += 1;
      if (g.status === 'Reopened') map[cat].reopened += 1;
    });
    return Object.values(map);
  }, [grievances]);

  const staffWorkload = useMemo(() => {
    return staff.map((s) => {
      const assigned = grievances.filter((g) => g.assigned_staff_id === s.id);
      return {
        staff: s.full_name,
        email: s.email,
        total_assigned: assigned.length,
        open: assigned.filter((g) => !['Resolved', 'Closed'].includes(g.status)).length,
        resolved: assigned.filter((g) => ['Resolved', 'Closed'].includes(g.status)).length,
      };
    });
  }, [staff, grievances]);

  const exportFullCsv = () => {
    const rows = grievances.map((g) => ({
      Grievance_ID: g.grievance_number,
      Title: g.title,
      Category: g.category?.name || '',
      Location: g.location,
      Priority: g.priority,
      Status: g.status,
      Resident: g.resident?.full_name || '',
      Assigned_Staff: g.assigned_staff?.full_name || 'Unassigned',
      Submitted_Date: formatDate(g.created_at),
      Resolved_Date: formatDate(g.resolved_at),
    }));
    exportToCsv(`kumar-layout-grievances-${new Date().toISOString().slice(0, 10)}.csv`, rows);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics & Reports"
        description="Category-wise summaries, staff workload reports, and CSV exports generated from live database records."
        actions={
          <button
            type="button"
            disabled={grievances.length === 0}
            onClick={exportFullCsv}
            className="btn-primary"
          >
            <Download className="h-4 w-4" />
            Export All Grievances (CSV)
          </button>
        }
      />

      <ErrorAlert message={error} onRetry={load} />

      {loading ? (
        <LoadingSpinner label="Generating reports..." />
      ) : (
        <>
          <section className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h2 className="text-base font-semibold text-navy-900">Category-Wise Report</h2>
              <button
                type="button"
                disabled={categorySummary.length === 0}
                onClick={() => exportToCsv('category-summary.csv', categorySummary)}
                className="btn-secondary px-3 py-1.5 text-xs"
              >
                <Download className="h-3.5 w-3.5" /> CSV
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3 text-right">Total</th>
                    <th className="px-4 py-3 text-right">Open</th>
                    <th className="px-4 py-3 text-right">Resolved / Closed</th>
                    <th className="px-4 py-3 text-right">Reopened</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {categorySummary.length === 0 ? (
                    <tr><td colSpan={5} className="px-4 py-6 text-center text-slate-500">No data recorded yet.</td></tr>
                  ) : categorySummary.map((row) => (
                    <tr key={row.category}>
                      <td className="px-4 py-3 font-medium text-slate-900">{row.category}</td>
                      <td className="px-4 py-3 text-right">{row.total}</td>
                      <td className="px-4 py-3 text-right">{row.open}</td>
                      <td className="px-4 py-3 text-right text-emerald-700 font-medium">{row.resolved}</td>
                      <td className="px-4 py-3 text-right text-red-700">{row.reopened}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h2 className="text-base font-semibold text-navy-900">Staff Workload Report</h2>
              <button
                type="button"
                disabled={staffWorkload.length === 0}
                onClick={() => exportToCsv('staff-workload.csv', staffWorkload)}
                className="btn-secondary px-3 py-1.5 text-xs"
              >
                <Download className="h-3.5 w-3.5" /> CSV
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Staff Member</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3 text-right">Total Assigned</th>
                    <th className="px-4 py-3 text-right">Active / Open</th>
                    <th className="px-4 py-3 text-right">Resolved</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {staffWorkload.length === 0 ? (
                    <tr><td colSpan={5} className="px-4 py-6 text-center text-slate-500">No staff accounts found.</td></tr>
                  ) : staffWorkload.map((row) => (
                    <tr key={row.email}>
                      <td className="px-4 py-3 font-medium text-slate-900">{row.staff}</td>
                      <td className="px-4 py-3 text-slate-600">{row.email}</td>
                      <td className="px-4 py-3 text-right">{row.total_assigned}</td>
                      <td className="px-4 py-3 text-right text-amber-700">{row.open}</td>
                      <td className="px-4 py-3 text-right text-emerald-700 font-medium">{row.resolved}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
