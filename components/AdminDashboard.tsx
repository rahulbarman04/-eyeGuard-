
import React, { useState, useEffect } from 'react';
import { firebase } from '../services/firebaseService';
import { DashboardStats, User, License } from '../types';

interface AdminDashboardProps {
  onExit: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onExit }) => {
  const [stats, setStats] = useState<DashboardStats>(firebase.getAdminStats());
  const [users, setUsers] = useState<User[]>(firebase.getUsers());
  const [licenses, setLicenses] = useState<License[]>(firebase.getLicenses());
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'licenses'>('overview');

  useEffect(() => {
    // Refresh data simulation
    const interval = setInterval(() => {
      setStats(firebase.getAdminStats());
      setUsers(firebase.getUsers());
      setLicenses(firebase.getLicenses());
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleExpire = (id: string) => {
    firebase.expireLicense(id);
    setLicenses(firebase.getLicenses());
    setStats(firebase.getAdminStats());
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex flex-col">
        <div className="p-8 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-black dark:bg-white rounded-lg flex items-center justify-center text-white dark:text-black font-bold">A</div>
            <span className="font-bold dark:text-white">Admin Console</span>
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <NavBtn active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} label="Overview" icon="📊" />
          <NavBtn active={activeTab === 'users'} onClick={() => setActiveTab('users')} label="Users" icon="👥" />
          <NavBtn active={activeTab === 'licenses'} onClick={() => setActiveTab('licenses')} label="Licenses" icon="🔑" />
        </nav>
        <div className="p-4 border-t border-gray-100 dark:border-gray-800">
          <button onClick={onExit} className="w-full py-3 bg-red-50 dark:bg-red-900/10 text-red-600 dark:text-red-400 font-bold rounded-xl text-sm">
            Exit Admin Mode
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-10 overflow-y-auto">
        <header className="mb-10">
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white capitalize">{activeTab}</h1>
          <p className="text-gray-500 dark:text-gray-400">Platform management & analytics dashboard</p>
        </header>

        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard label="Total Revenue" value={`₹${stats.totalRevenue}`} trend="+₹11 today" />
              <StatCard label="Active Licenses" value={stats.activeLicenses} trend="Live" />
              <StatCard label="Verified Users" value={stats.verifiedUsers} trend={`${stats.totalUsers} total`} />
              <StatCard label="Today's Revenue" value={`₹${stats.todayRevenue}`} trend="Verified" />
            </div>
            
            <div className="bg-white dark:bg-gray-900 p-8 rounded-[2rem] border border-gray-100 dark:border-gray-800 shadow-sm">
              <h2 className="text-lg font-bold mb-6 dark:text-white">Revenue Activity</h2>
              <div className="h-48 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-dashed border-gray-200 dark:border-gray-700 flex items-center justify-center text-gray-400 text-sm italic">
                Revenue visualization data (Generated via Firebase Insights)
              </div>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="bg-white dark:bg-gray-900 rounded-[2rem] border border-gray-200 dark:border-gray-800 overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-gray-50 dark:bg-gray-800/50 text-xs font-bold uppercase text-gray-400">
                <tr>
                  <th className="px-6 py-4">User Email</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {users.map(u => (
                  <tr key={u.id} className="text-sm">
                    <td className="px-6 py-4 font-medium dark:text-white">{u.email}</td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded text-[10px] font-bold">VERIFIED</span>
                    </td>
                    <td className="px-6 py-4 text-gray-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'licenses' && (
          <div className="bg-white dark:bg-gray-900 rounded-[2rem] border border-gray-200 dark:border-gray-800 overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-gray-50 dark:bg-gray-800/50 text-xs font-bold uppercase text-gray-400">
                <tr>
                  <th className="px-6 py-4">License Key</th>
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">Expiry</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {licenses.map(l => (
                  <tr key={l.id} className="text-sm">
                    <td className="px-6 py-4 font-mono font-bold dark:text-white">{l.activationKey}</td>
                    <td className="px-6 py-4 text-gray-500">{l.email}</td>
                    <td className="px-6 py-4 text-gray-500">{new Date(l.expiresAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded text-[10px] font-bold ${
                        l.status === 'active' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
                      }`}>
                        {l.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {l.status === 'active' && (
                        <button onClick={() => handleExpire(l.id)} className="text-red-500 font-bold hover:underline">Force Expire</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
};

const NavBtn: React.FC<{ active: boolean; onClick: () => void; label: string; icon: string }> = ({ active, onClick, label, icon }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
      active ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800'
    }`}
  >
    <span className="text-lg">{icon}</span>
    <span className="font-bold text-sm">{label}</span>
  </button>
);

const StatCard: React.FC<{ label: string; value: string | number; trend: string }> = ({ label, value, trend }) => (
  <div className="bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm">
    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">{label}</p>
    <p className="text-2xl font-extrabold text-gray-900 dark:text-white">{value}</p>
    <p className="text-[10px] font-bold text-blue-600 dark:text-blue-400 mt-2">{trend}</p>
  </div>
);

export default AdminDashboard;
