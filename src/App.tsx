import { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { EmployeeManagement } from './components/EmployeeManagement';
import { Recruitment } from './components/Recruitment';
import { Attendance } from './components/Attendance';
import { Leave } from './components/Leave';
import { Payroll } from './components/Payroll';
import { Performance } from './components/Performance';
import { AssetHelpdesk } from './components/AssetHelpdesk';
import { AdminSettings } from './components/AdminSettings';
import { AIChatbot } from './components/AIChatbot';
import { Authentication } from './components/Authentication';
import { useAuth } from './context/AuthContext';

// Map API role → display role string the components already understand
const mapRole = (apiRole: string | undefined): string => {
  if (apiRole === 'admin') return 'Super Admin';
  if (apiRole === 'employee') return 'Employee';
  return 'Employee';
};

function App() {
  const { user, logout } = useAuth();

  const isAuthenticated = !!user;
  const role = mapRole(user?.role);

  const [currentTab, setCurrentTab] = useState('dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const handleLoginSuccess = (_selectedRole: string) => {
    setCurrentTab('dashboard');
  };

  const handleLogout = async () => {
    await logout();
    setCurrentTab('dashboard');
  };

  const renderTabContent = () => {
    if (user?.role === 'employee') {
      const forbiddenTabs = ['employees', 'recruitment', 'settings'];
      if (forbiddenTabs.includes(currentTab)) {
        return (
          <div className="p-8 rounded-2xl border border-rose-200/50 dark:border-rose-950/40 bg-rose-500/5 dark:bg-rose-950/10 text-center space-y-4 animate-in fade-in duration-150">
            <h3 className="font-outfit text-sm font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider">Access Denied</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
              Your account permissions do not cover this administrative division. Contact HR.
            </p>
          </div>
        );
      }
    }

    switch (currentTab) {
      case 'dashboard':
        return <Dashboard role={role} setCurrentTab={setCurrentTab} />;
      case 'employees':
        return <EmployeeManagement role={role} />;
      case 'recruitment':
        return <Recruitment />;
      case 'attendance':
        return <Attendance role={role} />;
      case 'leave':
        return <Leave role={role} />;
      case 'payroll':
        return <Payroll role={role} />;
      case 'performance':
        return <Performance defaultSubTab="okrs" />;
      case 'lms':
        return <Performance defaultSubTab="lms" />;
      case 'assets':
        return <AssetHelpdesk role={role} defaultSubTab="assets" />;
      case 'helpdesk':
        return <AssetHelpdesk role={role} defaultSubTab="tickets" />;
      case 'settings':
        return <AdminSettings />;
      default:
        return <Dashboard role={role} setCurrentTab={setCurrentTab} />;
    }
  };

  if (!isAuthenticated) {
    return <Authentication onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 bg-grid-pattern transition-colors duration-200">
      <div className="fixed top-0 left-0 -mt-24 -ml-24 w-96 h-96 rounded-full bg-violet-500/5 dark:bg-violet-500/10 blur-3xl pointer-events-none"></div>
      <div className="fixed bottom-0 right-0 -mb-24 -mr-24 w-96 h-96 rounded-full bg-indigo-500/5 dark:bg-indigo-500/10 blur-3xl pointer-events-none"></div>

      <Header
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        role={role}
        setRole={() => {}}
        onLogout={handleLogout}
      />

      <div className="flex pt-16">
        <Sidebar
          currentTab={currentTab}
          setCurrentTab={setCurrentTab}
          role={role}
          isCollapsed={isSidebarCollapsed}
          setIsCollapsed={setIsSidebarCollapsed}
          onLogout={handleLogout}
        />

        <main
          className={`flex-1 min-h-[calc(100vh-4rem)] p-6 transition-all duration-300
            ${isSidebarCollapsed ? 'ml-16' : 'ml-64'}`}
        >
          <div className="max-w-7xl mx-auto">
            {renderTabContent()}
          </div>
        </main>
      </div>

      <AIChatbot />
    </div>
  );
}

export default App;
