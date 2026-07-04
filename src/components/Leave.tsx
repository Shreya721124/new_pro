import React, { useState } from 'react';
import { Plus, X, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import api from '../lib/api';
import { useApi, getApiError } from '../hooks/useApi';
import { LoadingSpinner, ErrorMessage } from './ui/LoadingSpinner';

interface LeaveProps { role: string; }

interface ApiLeave {
  _id: string;
  employee: { firstName: string; lastName: string; department: string; employeeCode: string } | null;
  leaveType: string;
  startDate: string;
  endDate: string;
  totalDays: number;
  reason: string;
  status: string;
  appliedDate: string;
}

interface LeaveBalance {
  casual: number;
  sick: number;
  earned: number;
  wfh: number;
}

export const Leave: React.FC<LeaveProps> = ({ role }) => {
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [leaveType, setLeaveType] = useState('casual');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const endpoint = role === 'Employee' ? '/leave/my' : '/leave';
  const { data, loading, error, refetch } = useApi<{ leaveRequests: ApiLeave[] }>(
    () => api.get(endpoint).then(r => r.data.data),
    [role]
  );
  const requests = data?.leaveRequests ?? [];

  // Leave balance (from my leave data for employees)
  const { data: balanceData } = useApi<{ balance: LeaveBalance }>(
    () => api.get('/leave/my').then(r => ({ balance: r.data.data.balance })),
    []
  );
  const balances = balanceData?.balance ?? { casual: 12, sick: 10, earned: 15, wfh: 8 };

  const handleApplyLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate || !endDate) return;
    setSubmitLoading(true);
    setSubmitError('');
    try {
      await api.post('/leave', { leaveType, startDate, endDate, reason });
      refetch();
      setShowApplyModal(false);
      setStartDate(''); setEndDate(''); setReason('');
      alert('Leave request submitted successfully!');
    } catch (err) {
      setSubmitError(getApiError(err));
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleAction = async (reqId: string, action: 'approve' | 'reject') => {
    setActionLoading(reqId + action);
    try {
      await api.patch(`/leave/${reqId}/${action}`);
      refetch();
    } catch (err) {
      alert(getApiError(err));
    } finally {
      setActionLoading(null);
    }
  };

  const getEmployeeName = (leave: ApiLeave) => {
    if (leave.employee && typeof leave.employee === 'object') {
      return `${leave.employee.firstName} ${leave.employee.lastName}`;
    }
    return 'Me';
  };

  const getDepartment = (leave: ApiLeave) => {
    if (leave.employee && typeof leave.employee === 'object') {
      return leave.employee.department;
    }
    return '—';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold text-slate-400 block uppercase tracking-wider">Time Off Hub</span>
          <h2 className="font-outfit text-xl font-bold text-slate-950 dark:text-white">Leave Management System</h2>
        </div>
        <button
          onClick={() => setShowApplyModal(true)}
          className="flex items-center justify-center space-x-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/10 font-semibold text-xs transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>Apply For Leave</span>
        </button>
      </div>

      {/* Leave Balances */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Object.entries(balances).map(([type, bal]) => (
          <div key={type} className="p-4 rounded-2xl border border-slate-200/40 dark:border-slate-800/40 glass-card text-center">
            <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-2">{type} Balance</span>
            <span className="text-3xl font-extrabold font-outfit text-indigo-600 dark:text-indigo-400">{bal}</span>
            <p className="text-[9px] text-slate-500 mt-2">Days available</p>
          </div>
        ))}
      </div>

      {/* Requests + Calendar */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        {/* Leave Requests Table */}
        <div className="xl:col-span-2 p-5 rounded-2xl border border-slate-200/40 dark:border-slate-800/40 glass-card">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-outfit text-sm font-bold text-slate-950 dark:text-white">Requests Ledger</h3>
            <span className="text-[10px] font-semibold bg-slate-100 dark:bg-slate-900 text-slate-500 px-2 py-0.5 rounded border border-slate-200/30">All status logs</span>
          </div>

          {loading && <LoadingSpinner message="Loading leave requests..." />}
          {error && <ErrorMessage message={error} onRetry={refetch} />}
          {!loading && !error && (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200/40 dark:border-slate-800/40 text-slate-400 font-bold uppercase text-[9px] tracking-wider">
                    <th className="pb-3">Employee</th>
                    <th className="pb-3">Type</th>
                    <th className="pb-3">Dates</th>
                    <th className="pb-3">Days</th>
                    <th className="pb-3">Reason</th>
                    <th className="pb-3">Status</th>
                    {role !== 'Employee' && <th className="pb-3 text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {requests.map(req => (
                    <tr key={req._id} className="border-b border-slate-100/50 dark:border-slate-900/50 hover:bg-slate-50/50 dark:hover:bg-slate-900/20 transition-colors text-slate-700 dark:text-slate-300">
                      <td className="py-3 font-semibold text-slate-900 dark:text-white">
                        {getEmployeeName(req)}
                        <span className="block text-[9px] text-slate-400 font-normal">{getDepartment(req)}</span>
                      </td>
                      <td className="py-3 font-medium capitalize">{req.leaveType}</td>
                      <td className="py-3 font-mono text-[10px]">{req.startDate?.split('T')[0]} to {req.endDate?.split('T')[0]}</td>
                      <td className="py-3 text-indigo-600 dark:text-indigo-400 font-semibold">{req.totalDays} Days</td>
                      <td className="py-3 italic text-[11px] text-slate-500 max-w-[120px] truncate" title={req.reason}>"{req.reason}"</td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 text-[9px] font-bold rounded-full border
                          ${req.status === 'approved' ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 border-emerald-200/30'
                            : req.status === 'pending' ? 'bg-amber-50 dark:bg-amber-950/20 text-amber-600 border-amber-200/30'
                            : 'bg-rose-50 dark:bg-rose-950/20 text-rose-600 border-rose-200/30'}`}>
                          {req.status}
                        </span>
                      </td>
                      {role !== 'Employee' && (
                        <td className="py-3 text-right">
                          {req.status === 'pending' ? (
                            <div className="flex items-center justify-end space-x-1.5">
                              <button
                                onClick={() => handleAction(req._id, 'approve')}
                                disabled={actionLoading === req._id + 'approve'}
                                className="p-1 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-950/30 text-emerald-600 disabled:opacity-50"
                              >
                                {actionLoading === req._id + 'approve' ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle className="h-4 w-4" />}
                              </button>
                              <button
                                onClick={() => handleAction(req._id, 'reject')}
                                disabled={actionLoading === req._id + 'reject'}
                                className="p-1 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30 text-rose-600 disabled:opacity-50"
                              >
                                {actionLoading === req._id + 'reject' ? <Loader2 className="h-4 w-4 animate-spin" /> : <XCircle className="h-4 w-4" />}
                              </button>
                            </div>
                          ) : (
                            <span className="text-[10px] text-slate-400 font-semibold">Processed</span>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                  {requests.length === 0 && (
                    <tr><td colSpan={7} className="py-8 text-center text-slate-400 text-[11px]">No leave requests found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Calendar */}
        <div className="p-5 rounded-2xl border border-slate-200/40 dark:border-slate-800/40 glass-card space-y-4">
          <h4 className="font-outfit text-sm font-bold text-slate-950 dark:text-white">Leave Calendar (July 2026)</h4>
          <p className="text-[10px] text-slate-500 leading-normal mt-0.5">Summary of department absences for project planning.</p>

          <div className="grid grid-cols-7 gap-1.5 text-center text-[10px] font-bold text-slate-400 uppercase pt-2">
            <span>S</span><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span>
          </div>
          <div className="grid grid-cols-7 gap-1.5 text-center text-xs">
            {Array.from({ length: 3 }).map((_, i) => <span key={`pad-${i}`} className="p-1.5 text-slate-300 dark:text-slate-800"></span>)}
            {Array.from({ length: 28 }).map((_, i) => {
              const day = i + 1;
              const leaveDays = requests
                .filter(r => r.status === 'approved')
                .some(r => {
                  const start = new Date(r.startDate).getDate();
                  const end = new Date(r.endDate).getDate();
                  return day >= start && day <= end;
                });
              return (
                <div key={day} className={`p-1.5 rounded-lg flex flex-col items-center justify-center relative font-semibold
                  ${leaveDays ? 'bg-indigo-600 text-white shadow-sm' : 'hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300'}`}>
                  <span>{day}</span>
                  {leaveDays && <span className="absolute bottom-0.5 h-1 w-1 rounded-full bg-white animate-pulse"></span>}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Apply Leave Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm animate-in fade-in duration-200">
          <form onSubmit={handleApplyLeave} className="w-full max-w-sm rounded-2xl border border-slate-200/50 dark:border-slate-800/50 bg-white dark:bg-slate-950 p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex justify-between items-center pb-2 border-b border-slate-200/40 dark:border-slate-800/40">
              <h3 className="font-outfit text-sm font-bold text-slate-900 dark:text-white">Apply for Time Off</h3>
              <button type="button" onClick={() => setShowApplyModal(false)} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors">
                <X className="h-4 w-4 text-slate-400" />
              </button>
            </div>

            {submitError && (
              <p className="text-[11px] text-rose-500 bg-rose-50 dark:bg-rose-950/20 border border-rose-200/30 px-3 py-2 rounded-lg">{submitError}</p>
            )}

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 font-medium mb-1">Leave Type *</label>
                <select value={leaveType} onChange={e => setLeaveType(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-100/55 dark:bg-slate-900/40 border border-slate-200/40 dark:border-slate-800/40 focus:outline-none focus:border-indigo-500">
                  <option value="casual">Casual Leave</option>
                  <option value="sick">Sick Leave</option>
                  <option value="earned">Earned Leave</option>
                  <option value="wfh">Work From Home</option>
                  <option value="comp-off">Compensatory Off</option>
                  <option value="unpaid">Unpaid Leave</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Start Date *</label>
                  <input type="date" required value={startDate} onChange={e => setStartDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-100/55 dark:bg-slate-900/40 border border-slate-200/40 dark:border-slate-800/40 focus:outline-none focus:border-indigo-500" />
                </div>
                <div>
                  <label className="block text-slate-400 font-medium mb-1">End Date *</label>
                  <input type="date" required value={endDate} onChange={e => setEndDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-100/55 dark:bg-slate-900/40 border border-slate-200/40 dark:border-slate-800/40 focus:outline-none focus:border-indigo-500" />
                </div>
              </div>
              <div>
                <label className="block text-slate-400 font-medium mb-1">Reason *</label>
                <textarea required value={reason} onChange={e => setReason(e.target.value)} rows={3} placeholder="State the reason for requesting time off..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-100/55 dark:bg-slate-900/40 border border-slate-200/40 dark:border-slate-800/40 focus:outline-none focus:border-indigo-500 resize-none" />
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-4 border-t border-slate-200/40 dark:border-slate-800/40">
              <button type="button" onClick={() => setShowApplyModal(false)}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors">Cancel</button>
              <button type="submit" disabled={submitLoading}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/10 transition-colors flex items-center space-x-1.5 disabled:opacity-70">
                {submitLoading && <Loader2 className="h-3 w-3 animate-spin" />}
                <span>Submit Application</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
