import React, { useState } from 'react';
import {
  Plus, Search, Filter, Mail, Briefcase, FileText,
  Laptop, X, User, Paperclip, Loader2
} from 'lucide-react';
import api from '../lib/api';
import { useApi, getApiError } from '../hooks/useApi';
import { LoadingSpinner, ErrorMessage } from './ui/LoadingSpinner';

interface EmployeeManagementProps { role: string; }

interface ApiEmployee {
  _id: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  workEmail: string;
  department: string;
  jobTitle: string;
  employmentType: string;
  status: string;
  dateOfJoining: string;
  salary?: { basicSalary: number; hra: number; allowances: number; deductions: number; incomeTax: number; netSalary: number; pf: number; esi: number };
  avatar?: string;
  personalInfo?: { dateOfBirth?: string; gender?: string; nationality?: string; maritalStatus?: string; bloodGroup?: string; phone?: string };
  emergencyContact?: { name?: string; relationship?: string; phone?: string };
  bankDetails?: { accountName?: string; accountNumber?: string; bankName?: string };
  skills?: string[];
  education?: string;
  experienceYears?: number;
  reportingManager?: string;
  assets?: Array<{ id: string; type: string; name: string; serialNumber: string; assignedDate: string }>;
}

export const EmployeeManagement: React.FC<EmployeeManagementProps> = ({ role }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
  const [selectedEmployee, setSelectedEmployee] = useState<ApiEmployee | null>(null);
  const [profileTab, setProfileTab] = useState<'personal' | 'professional' | 'salary' | 'documents' | 'assets'>('personal');
  const [showAddModal, setShowAddModal] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // Form states
  const [newFirstName, setNewFirstName] = useState('');
  const [newLastName, setNewLastName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newDept, setNewDept] = useState('Engineering');
  const [newDesignation, setNewDesignation] = useState('');
  const [newPassword, setNewPassword] = useState('Employee@1234');
  const [newSalary, setNewSalary] = useState(4000);

  // Fetch employees from API
  const { data, loading, error, refetch } = useApi<{ employees: ApiEmployee[] }>(
    () => api.get('/employees').then(r => r.data.data),
    []
  );

  const employees = data?.employees ?? [];

  const filteredEmployees = employees.filter(emp => {
    const fullName = `${emp.firstName} ${emp.lastName}`.toLowerCase();
    const matchesSearch =
      fullName.includes(searchTerm.toLowerCase()) ||
      emp.employeeCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.jobTitle.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = selectedDept === 'All' || emp.department === selectedDept;
    return matchesSearch && matchesDept;
  });

  const handleAddEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFirstName || !newLastName || !newEmail) return;
    setSubmitLoading(true);
    setSubmitError('');
    try {
      await api.post('/employees', {
        firstName: newFirstName,
        lastName: newLastName,
        workEmail: newEmail,
        phone: newPhone,
        department: newDept,
        jobTitle: newDesignation || 'Junior Associate',
        password: newPassword,
        salary: {
          basicSalary: Math.round(newSalary * 0.5),
          hra: Math.round(newSalary * 0.3),
          allowances: Math.round(newSalary * 0.2),
          deductions: 200,
          incomeTax: 300,
        }
      });
      refetch();
      setShowAddModal(false);
      setNewFirstName(''); setNewLastName(''); setNewEmail('');
      setNewPhone(''); setNewDesignation(''); setNewSalary(4000);
    } catch (err) {
      setSubmitError(getApiError(err));
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top action block */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold text-slate-400 block uppercase tracking-wider">Directory</span>
          <h2 className="font-outfit text-xl font-bold text-slate-950 dark:text-white">Employee Administration</h2>
        </div>
        {role !== 'Employee' && (
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center justify-center space-x-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/10 font-semibold text-xs transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Add New Employee</span>
          </button>
        )}
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row gap-4 p-4 rounded-xl border border-slate-200/40 dark:border-slate-800/40 glass-card">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name, employee ID, designation..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-xs rounded-xl bg-slate-100/55 dark:bg-slate-900/40 border border-slate-200/40 dark:border-slate-800/40 focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </div>
        <div className="w-full md:w-48 relative">
          <Filter className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <select
            value={selectedDept}
            onChange={e => setSelectedDept(e.target.value)}
            className="w-full pl-9 pr-8 py-2.5 text-xs rounded-xl bg-slate-100/55 dark:bg-slate-900/40 border border-slate-200/40 dark:border-slate-800/40 focus:outline-none focus:border-indigo-500 appearance-none font-medium cursor-pointer"
          >
            <option value="All">All Departments</option>
            <option value="Engineering">Engineering</option>
            <option value="Product">Product</option>
            <option value="HR">HR</option>
            <option value="Sales">Sales</option>
            <option value="Finance">Finance</option>
            <option value="Marketing">Marketing</option>
          </select>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        {/* Employee List */}
        <div className={`xl:col-span-2 space-y-4 ${selectedEmployee ? 'hidden lg:block' : ''}`}>
          {loading && <LoadingSpinner message="Loading employees..." />}
          {error && <ErrorMessage message={error} onRetry={refetch} />}
          {!loading && !error && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredEmployees.map(emp => (
                <div
                  key={emp._id}
                  onClick={() => { setSelectedEmployee(emp); setProfileTab('personal'); }}
                  className={`p-4 rounded-2xl border transition-all duration-300 cursor-pointer flex flex-col justify-between h-44 hover:translate-y-[-2px]
                    ${selectedEmployee?._id === emp._id
                      ? 'border-indigo-500 bg-indigo-50/10 dark:bg-indigo-950/15 shadow-md'
                      : 'border-slate-200/40 dark:border-slate-800/40 glass-card hover:shadow-md'}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      {emp.avatar ? (
                        <img src={emp.avatar} alt={emp.firstName} className="h-12 w-12 rounded-xl object-cover border border-slate-200 dark:border-slate-800" />
                      ) : (
                        <div className="h-12 w-12 rounded-xl bg-indigo-100 dark:bg-indigo-950/30 flex items-center justify-center border border-slate-200 dark:border-slate-800">
                          <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">{emp.firstName[0]}{emp.lastName[0]}</span>
                        </div>
                      )}
                      <div>
                        <h4 className="text-xs font-bold font-outfit text-slate-950 dark:text-white">{emp.firstName} {emp.lastName}</h4>
                        <p className="text-[10px] text-slate-400 mt-0.5">{emp.jobTitle}</p>
                      </div>
                    </div>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border
                      ${emp.status === 'active'
                        ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border-emerald-200/30'
                        : emp.status === 'on-leave'
                        ? 'bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 border-amber-200/30'
                        : 'bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200'}`}>
                      {emp.status}
                    </span>
                  </div>

                  <div className="mt-4 space-y-1 text-[10px] text-slate-500">
                    <div className="flex items-center space-x-1.5">
                      <Briefcase className="h-3.5 w-3.5 flex-shrink-0 text-slate-400" />
                      <span>{emp.department} • {emp.employmentType}</span>
                    </div>
                    <div className="flex items-center space-x-1.5">
                      <Mail className="h-3.5 w-3.5 flex-shrink-0 text-slate-400" />
                      <span className="truncate">{emp.workEmail}</span>
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t border-slate-200/30 dark:border-slate-800/30 flex justify-between items-center text-[10px]">
                    <span className="font-semibold text-slate-400">ID: {emp.employeeCode}</span>
                    <span className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline">View Profile →</span>
                  </div>
                </div>
              ))}
              {filteredEmployees.length === 0 && (
                <div className="col-span-2 p-8 text-center text-slate-400 font-medium">
                  No employees matching criteria were found.
                </div>
              )}
            </div>
          )}
        </div>

        {/* Employee Profile Panel */}
        {selectedEmployee ? (
          <div className="p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 glass-card space-y-5 animate-in slide-in-from-right-3 duration-250">
            <div className="flex justify-between items-start">
              <h3 className="font-outfit text-sm font-bold text-slate-950 dark:text-white">Profile Details</h3>
              <button onClick={() => setSelectedEmployee(null)} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors">
                <X className="h-4 w-4 text-slate-400" />
              </button>
            </div>

            <div className="flex items-center space-x-3.5 pb-4 border-b border-slate-200/40 dark:border-slate-800/40">
              {selectedEmployee.avatar ? (
                <img src={selectedEmployee.avatar} alt={selectedEmployee.firstName} className="h-14 w-14 rounded-2xl object-cover border border-slate-200 dark:border-slate-800" />
              ) : (
                <div className="h-14 w-14 rounded-2xl bg-indigo-100 dark:bg-indigo-950/30 flex items-center justify-center border border-slate-200 dark:border-slate-800">
                  <span className="text-lg font-bold text-indigo-600 dark:text-indigo-400">{selectedEmployee.firstName[0]}{selectedEmployee.lastName[0]}</span>
                </div>
              )}
              <div>
                <h4 className="font-outfit font-bold text-slate-900 dark:text-white">{selectedEmployee.firstName} {selectedEmployee.lastName}</h4>
                <p className="text-xs text-slate-500 mt-0.5">{selectedEmployee.jobTitle}</p>
                <span className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400">{selectedEmployee.employeeCode}</span>
              </div>
            </div>

            {/* Sub-tabs */}
            <div className="flex space-x-1 border-b border-slate-200/30 dark:border-slate-800/30 pb-2 overflow-x-auto">
              {(['personal', 'professional', 'salary', 'documents', 'assets'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setProfileTab(tab)}
                  className={`px-3 py-1.5 text-[10px] font-bold rounded-lg capitalize whitespace-nowrap transition-colors
                    ${profileTab === tab ? 'bg-indigo-500 text-white shadow-sm' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900'}`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="text-xs text-slate-700 dark:text-slate-300 space-y-3 pt-2">
              {profileTab === 'personal' && (
                <div className="space-y-2">
                  <div className="flex justify-between py-1 border-b border-slate-100/50 dark:border-slate-900/50"><span className="text-slate-400 font-medium">Birth Date</span><span>{selectedEmployee.personalInfo?.dateOfBirth ?? '—'}</span></div>
                  <div className="flex justify-between py-1 border-b border-slate-100/50 dark:border-slate-900/50"><span className="text-slate-400 font-medium">Gender</span><span>{selectedEmployee.personalInfo?.gender ?? '—'}</span></div>
                  <div className="flex justify-between py-1 border-b border-slate-100/50 dark:border-slate-900/50"><span className="text-slate-400 font-medium">Blood Group</span><span>{selectedEmployee.personalInfo?.bloodGroup ?? '—'}</span></div>
                  <div className="flex justify-between py-1 border-b border-slate-100/50 dark:border-slate-900/50"><span className="text-slate-400 font-medium">Nationality</span><span>{selectedEmployee.personalInfo?.nationality ?? '—'}</span></div>
                  <div className="flex justify-between py-1 border-b border-slate-100/50 dark:border-slate-900/50"><span className="text-slate-400 font-medium">Marital Status</span><span>{selectedEmployee.personalInfo?.maritalStatus ?? '—'}</span></div>
                  <div className="flex justify-between py-1 border-b border-slate-100/50 dark:border-slate-900/50"><span className="text-slate-400 font-medium">Phone</span><span>{selectedEmployee.personalInfo?.phone ?? '—'}</span></div>
                  {selectedEmployee.emergencyContact && (
                    <div className="mt-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/30 border border-slate-200/20">
                      <span className="font-semibold block text-[10px] text-slate-400 uppercase tracking-wider">Emergency Contact</span>
                      <div className="flex justify-between mt-1"><span className="font-medium">{selectedEmployee.emergencyContact.name} ({selectedEmployee.emergencyContact.relationship})</span><span>{selectedEmployee.emergencyContact.phone}</span></div>
                    </div>
                  )}
                </div>
              )}

              {profileTab === 'professional' && (
                <div className="space-y-2">
                  <div className="flex justify-between py-1 border-b border-slate-100/50 dark:border-slate-900/50"><span className="text-slate-400 font-medium">Department</span><span>{selectedEmployee.department}</span></div>
                  <div className="flex justify-between py-1 border-b border-slate-100/50 dark:border-slate-900/50"><span className="text-slate-400 font-medium">Joining Date</span><span>{selectedEmployee.dateOfJoining?.split('T')[0]}</span></div>
                  <div className="flex justify-between py-1 border-b border-slate-100/50 dark:border-slate-900/50"><span className="text-slate-400 font-medium">Employment Type</span><span>{selectedEmployee.employmentType}</span></div>
                  <div className="flex justify-between py-1 border-b border-slate-100/50 dark:border-slate-900/50"><span className="text-slate-400 font-medium">Experience</span><span>{selectedEmployee.experienceYears ?? '—'} Yrs</span></div>
                  <div className="flex justify-between py-1 border-b border-slate-100/50 dark:border-slate-900/50"><span className="text-slate-400 font-medium">Education</span><span className="text-right w-1/2 overflow-hidden text-ellipsis whitespace-nowrap">{selectedEmployee.education ?? '—'}</span></div>
                  {selectedEmployee.skills && selectedEmployee.skills.length > 0 && (
                    <div className="mt-4">
                      <span className="font-semibold block text-[10px] text-slate-400 uppercase tracking-wider mb-1.5">Skills</span>
                      <div className="flex flex-wrap gap-1">
                        {selectedEmployee.skills.map((skill, i) => (
                          <span key={i} className="px-2 py-0.5 text-[9px] bg-slate-100 dark:bg-slate-900 border border-slate-200/40 rounded">{skill}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {profileTab === 'salary' && (
                <div className="space-y-2">
                  <div className="flex justify-between py-1 border-b border-slate-100/50 dark:border-slate-900/50"><span className="text-slate-400 font-medium">Basic</span><span>${selectedEmployee.salary?.basicSalary ?? '—'} / mo</span></div>
                  <div className="flex justify-between py-1 border-b border-slate-100/50 dark:border-slate-900/50"><span className="text-slate-400 font-medium">HRA</span><span>${selectedEmployee.salary?.hra ?? '—'} / mo</span></div>
                  <div className="flex justify-between py-1 border-b border-slate-100/50 dark:border-slate-900/50"><span className="text-slate-400 font-medium">Allowances</span><span>${selectedEmployee.salary?.allowances ?? '—'} / mo</span></div>
                  <div className="flex justify-between py-1 border-b border-slate-100/50 dark:border-slate-900/50"><span className="text-rose-500 font-medium">Deductions</span><span className="text-rose-500">-${selectedEmployee.salary?.deductions ?? '—'}</span></div>
                  <div className="flex justify-between py-1 border-b border-slate-100/50 dark:border-slate-900/50"><span className="text-rose-500 font-medium">Income Tax</span><span className="text-rose-500">-${selectedEmployee.salary?.incomeTax ?? '—'}</span></div>
                  <div className="flex justify-between py-1 font-bold border-t border-slate-200/50 dark:border-slate-800/50 pt-2"><span className="text-slate-900 dark:text-white">Net Salary</span><span className="text-indigo-600 dark:text-indigo-400">${selectedEmployee.salary?.netSalary ?? '—'} / mo</span></div>
                  <div className="mt-4 p-3 rounded-xl bg-indigo-500/5 border border-indigo-500/10 grid grid-cols-2 gap-2 text-[10px]">
                    <div><span className="text-slate-400">PF:</span> <span className="font-semibold block">${selectedEmployee.salary?.pf ?? '—'}</span></div>
                    <div><span className="text-slate-400">ESI:</span> <span className="font-semibold block">${selectedEmployee.salary?.esi ?? '—'}</span></div>
                  </div>
                </div>
              )}

              {profileTab === 'documents' && (
                <div className="space-y-3">
                  <span className="font-semibold block text-[10px] text-slate-400 uppercase tracking-wider mb-2">Verified Attachments</span>
                  <div className="space-y-2">
                    {['Offer_Letter.pdf', 'ID_Document.pdf', 'Educational_Degree.pdf'].map((doc, i) => (
                      <div key={i} className="flex justify-between items-center p-2 rounded-lg bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200/25 dark:border-slate-800/25">
                        <span className="flex items-center"><FileText className="h-4 w-4 mr-2 text-slate-400" />{doc}</span>
                        <button onClick={() => alert(`Downloading: ${doc}`)} className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline">Download</button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {profileTab === 'assets' && (
                <div className="space-y-3">
                  <span className="font-semibold block text-[10px] text-slate-400 uppercase tracking-wider mb-2">Assigned IT Hardware</span>
                  {(selectedEmployee.assets && selectedEmployee.assets.length > 0) ? (
                    <div className="space-y-2">
                      {selectedEmployee.assets.map(asset => (
                        <div key={asset.id} className="p-3 rounded-xl bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200/25 dark:border-slate-800/25">
                          <div className="flex justify-between items-center">
                            <span className="font-bold flex items-center"><Laptop className="h-4 w-4 mr-2 text-indigo-500" />{asset.name}</span>
                            <span className="text-[9px] text-slate-400">Assigned: {asset.assignedDate}</span>
                          </div>
                          <div className="flex justify-between items-center mt-2 text-[10px]">
                            <span>Serial: <span className="font-mono text-slate-500">{asset.serialNumber}</span></span>
                            <span className="font-bold text-slate-400">{asset.id}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-slate-400 text-[10px] italic py-4 text-center">No assets assigned.</p>
                  )}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="hidden xl:block p-8 text-center rounded-2xl border border-slate-200/35 dark:border-slate-800/35 border-dashed text-slate-400">
            <User className="h-8 w-8 mx-auto text-slate-300 dark:text-slate-700 mb-2" />
            <p className="text-xs">Select any employee to view their complete profile.</p>
          </div>
        )}
      </div>

      {/* Add Employee Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm animate-in fade-in duration-200">
          <form
            onSubmit={handleAddEmployee}
            className="w-full max-w-md rounded-2xl border border-slate-200/50 dark:border-slate-800/50 bg-white dark:bg-slate-950 p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150"
          >
            <div className="flex justify-between items-center pb-2 border-b border-slate-200/40 dark:border-slate-800/40">
              <h3 className="font-outfit text-sm font-bold text-slate-900 dark:text-white">Add New Employee Record</h3>
              <button type="button" onClick={() => setShowAddModal(false)} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors">
                <X className="h-4 w-4 text-slate-400" />
              </button>
            </div>

            {submitError && (
              <p className="text-[11px] text-rose-500 bg-rose-50 dark:bg-rose-950/20 border border-rose-200/30 px-3 py-2 rounded-lg">{submitError}</p>
            )}

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-medium mb-1">First Name *</label>
                  <input type="text" required value={newFirstName} onChange={e => setNewFirstName(e.target.value)} placeholder="John"
                    className="w-full px-3 py-2 rounded-xl bg-slate-100/55 dark:bg-slate-900/40 border border-slate-200/40 dark:border-slate-800/40 focus:outline-none focus:border-indigo-500" />
                </div>
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Last Name *</label>
                  <input type="text" required value={newLastName} onChange={e => setNewLastName(e.target.value)} placeholder="Doe"
                    className="w-full px-3 py-2 rounded-xl bg-slate-100/55 dark:bg-slate-900/40 border border-slate-200/40 dark:border-slate-800/40 focus:outline-none focus:border-indigo-500" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Work Email *</label>
                  <input type="email" required value={newEmail} onChange={e => setNewEmail(e.target.value)} placeholder="john@company.com"
                    className="w-full px-3 py-2 rounded-xl bg-slate-100/55 dark:bg-slate-900/40 border border-slate-200/40 dark:border-slate-800/40 focus:outline-none focus:border-indigo-500" />
                </div>
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Phone</label>
                  <input type="text" value={newPhone} onChange={e => setNewPhone(e.target.value)} placeholder="+1 (555) 000-0000"
                    className="w-full px-3 py-2 rounded-xl bg-slate-100/55 dark:bg-slate-900/40 border border-slate-200/40 dark:border-slate-800/40 focus:outline-none focus:border-indigo-500" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Department</label>
                  <select value={newDept} onChange={e => setNewDept(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-100/55 dark:bg-slate-900/40 border border-slate-200/40 dark:border-slate-800/40 focus:outline-none focus:border-indigo-500">
                    <option>Engineering</option><option>Product</option><option>HR</option>
                    <option>Sales</option><option>Finance</option><option>Marketing</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Designation</label>
                  <input type="text" value={newDesignation} onChange={e => setNewDesignation(e.target.value)} placeholder="Software Engineer"
                    className="w-full px-3 py-2 rounded-xl bg-slate-100/55 dark:bg-slate-900/40 border border-slate-200/40 dark:border-slate-800/40 focus:outline-none focus:border-indigo-500" />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-medium mb-1">Basic Monthly Salary ($)</label>
                <input type="number" value={newSalary} onChange={e => setNewSalary(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-slate-100/55 dark:bg-slate-900/40 border border-slate-200/40 dark:border-slate-800/40 focus:outline-none focus:border-indigo-500" />
              </div>

              <div>
                <label className="block text-slate-400 font-medium mb-1">Initial Password *</label>
                <input type="password" required value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="Employee@1234"
                  className="w-full px-3 py-2 rounded-xl bg-slate-100/55 dark:bg-slate-900/40 border border-slate-200/40 dark:border-slate-800/40 focus:outline-none focus:border-indigo-500" />
              </div>

              <div className="p-3 border border-slate-200/35 dark:border-slate-800/35 border-dashed rounded-xl flex items-center justify-center text-slate-400 space-x-1 text-[11px] cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors">
                <Paperclip className="h-3.5 w-3.5" />
                <span>Upload Signed Offer Letter & ID Documents</span>
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-4 border-t border-slate-200/40 dark:border-slate-800/40">
              <button type="button" onClick={() => setShowAddModal(false)}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors">
                Cancel
              </button>
              <button type="submit" disabled={submitLoading}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/10 transition-colors flex items-center space-x-1.5 disabled:opacity-70">
                {submitLoading && <Loader2 className="h-3 w-3 animate-spin" />}
                <span>Create Employee</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
