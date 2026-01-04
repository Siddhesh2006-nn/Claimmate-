import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../api/axios';

const InsurerDashboard = () => {
    const navigate = useNavigate();
    const [insurerData, setInsurerData] = useState(null);
    const [claims, setClaims] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                // Parallel fetching for better performance
                const [profileRes, claimsRes] = await Promise.all([
                    API.get('/auth/profile'),
                    API.get('/claims/all') 
                ]);

                setInsurerData(profileRes.data.user);
                setClaims(claimsRes.data.claims || []);
            } catch (err) {
                console.error("Dashboard Load Error:", err);
                // Redirect if token expired
                if (err.response?.status === 401) navigate('/login');
            } finally {
                setLoading(false);
            }
        };
        fetchDashboardData();
    }, [navigate]);

    const handleLogout = () => {
        localStorage.clear();
        sessionStorage.clear();
        navigate('/login');
    };

    // Helper to calculate stats from the live claims array
    const pendingCount = claims.filter(c => c.status === 'pending').length;
    const flaggedCount = claims.filter(c => c.aiScore < 70).length;

    if (loading) return (
        <div className="h-screen w-full flex items-center justify-center bg-[#F9FAFB]">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#FF8800]"></div>
        </div>
    );

    return (
        <div className="bg-[#F9FAFB] text-slate-900 font-display min-h-screen flex">
            {/* --- SIDEBAR --- */}
            <aside className="hidden lg:flex w-72 flex-col justify-between border-r border-slate-100 bg-white p-6 h-screen sticky top-0 shadow-sm z-20">
                <div className="flex flex-col gap-8">
                    <div className="flex items-center gap-3">
                        <div className="bg-[#FF8800] rounded-xl size-10 flex items-center justify-center text-white shadow-lg shadow-orange-100">
                            <span className="material-symbols-outlined">shield_person</span>
                        </div>
                        <div className="flex flex-col">
                            <h1 className="text-slate-900 text-lg font-black leading-tight">ClaimMate</h1>
                            <p className="text-[#FF8800] text-[10px] font-black uppercase tracking-widest">Insurer Portal</p>
                        </div>
                    </div>
                    
                    <nav className="flex flex-col gap-2">
                        <SidebarLink icon="grid_view" label="Overview" active />
                        <SidebarLink icon="priority_high" label="Fraud Alerts" />
                        <SidebarLink icon="history" label="Resolved Claims" />
                        <SidebarLink icon="settings" label="Settings" />
                    </nav>
                </div>

                <div className="flex flex-col gap-4">
                    <div className="p-3 bg-slate-50 rounded-xl flex items-center gap-3">
                        <div className="size-8 rounded-full bg-orange-200 flex items-center justify-center text-orange-700 font-bold text-xs">
                            {insurerData?.name?.charAt(0) || 'A'}
                        </div>
                        <div className="flex flex-col overflow-hidden">
                            <p className="text-xs font-bold truncate">{insurerData?.name || 'Adjuster'}</p>
                            <p className="text-[10px] text-slate-400 font-medium">Claims Officer</p>
                        </div>
                    </div>
                    <button onClick={handleLogout} className="flex w-full items-center justify-center gap-2 rounded-xl h-11 border border-slate-200 text-slate-500 hover:bg-red-50 hover:text-red-600 hover:border-red-100 transition-all text-xs font-bold">
                        <span className="material-symbols-outlined text-lg">logout</span>
                        <span>Log Out</span>
                    </button>
                </div>
            </aside>

            {/* --- MAIN CONTENT --- */}
            <main className="flex-1 px-4 md:px-10 py-8 max-w-7xl mx-auto w-full">
                <header className="mb-10 flex justify-between items-end">
                    <div>
                        <h2 className="text-3xl font-black tracking-tight text-slate-900">Welcome, {insurerData?.name}</h2>
                        <p className="text-slate-500 font-medium mt-1">Review queue: <span className="text-[#FF8800]">{pendingCount} claims</span> need your attention.</p>
                    </div>
                    <div className="text-right hidden md:block">
                        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">System Status</p>
                        <p className="text-xs font-bold text-green-500 flex items-center justify-end gap-1">
                            <span className="size-1.5 rounded-full bg-green-500 animate-pulse"></span> AI Engine Online
                        </p>
                    </div>
                </header>

                {/* --- STATS GRID --- */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                    <StatCard title="Pending" value={pendingCount} icon="timer" subtext="Awaiting Review" color="orange" />
                    <StatCard title="Flagged" value={flaggedCount} icon="warning" subtext="AI Alerts" color="red" />
                    <StatCard title="Approved" value="142" icon="check_circle" subtext="+8 Today" color="green" />
                    <StatCard title="Efficiency" value="94%" icon="bolt" subtext="Target: 90%" color="blue" />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* --- CLAIM QUEUE TABLE --- */}
                    <div className="lg:col-span-2 space-y-4">
                        <div className="flex justify-between items-center">
                            <h3 className="font-black text-xl flex items-center gap-2 uppercase tracking-tight text-slate-700">
                                <span className="w-2 h-6 bg-[#FF8800] rounded-full"></span>
                                Active Claims
                            </h3>
                            <button className="text-xs font-bold text-[#FF8800] hover:underline">View All</button>
                        </div>
                        
                        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50/50 border-b border-slate-100">
                                    <tr>
                                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Claim Details</th>
                                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">AI Validation</th>
                                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {claims.length > 0 ? claims.map((claim) => (
                                        <tr key={claim._id} className="hover:bg-slate-50/80 transition-colors group">
                                            <td className="px-6 py-5">
                                                <div className="flex flex-col">
                                                    <span className="font-bold text-slate-900 group-hover:text-[#FF8800] transition-colors">
                                                        #{claim._id.slice(-6).toUpperCase()}
                                                    </span>
                                                    <span className="text-[11px] text-slate-500 font-medium uppercase tracking-tight">
                                                        {claim.claimType || 'General Claim'}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex-1 h-1.5 bg-slate-100 rounded-full max-w-[80px] overflow-hidden">
                                                        <div 
                                                            className={`h-full rounded-full ${claim.aiScore > 80 ? 'bg-green-500' : 'bg-orange-500'}`}
                                                            style={{ width: `${claim.aiScore || 70}%` }}
                                                        ></div>
                                                    </div>
                                                    <span className={`text-xs font-black ${claim.aiScore > 80 ? 'text-green-600' : 'text-orange-600'}`}>
                                                        {claim.aiScore || 70}% Safe
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5 text-right">
                                                <button 
                                                    onClick={() => navigate(`/insurer/claims/${claim._id}`)}
                                                    className="bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest px-5 py-2.5 rounded-lg hover:bg-[#FF8800] transition-all shadow-sm active:scale-95"
                                                >
                                                    Review
                                                </button>
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr>
                                            <td colSpan="3" className="p-16 text-center">
                                                <span className="material-symbols-outlined text-slate-200 text-5xl">inventory_2</span>
                                                <p className="text-slate-400 font-bold mt-2">Zero pending claims found.</p>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* --- RIGHT SIDEBAR: AUDIT LOG --- */}
                    <div className="space-y-4">
                        <h3 className="font-black text-xl uppercase tracking-tight text-slate-700">Audit Log</h3>
                        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-2">
                            <ActivityItem title="Policy Verified" desc="Michael Vance (Auto-Policy)" time="Just now" icon="verified" />
                            <ActivityItem title="AI Flagged: #CM-112" desc="Format mismatch in docs" time="42m ago" icon="report" color="text-red-500" />
                            <ActivityItem title="New Claim: #CM-901" desc="Submitted by Rahul S." time="2h ago" icon="add_circle" />
                            <button className="w-full py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-[#FF8800] transition-colors">
                                View History
                            </button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

// --- Sub-components ---

const SidebarLink = ({ icon, label, active }) => (
    <button className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl transition-all group ${active ? 'bg-orange-50 text-[#FF8800] font-black shadow-inner shadow-orange-100/50' : 'text-slate-500 hover:bg-slate-50 font-bold'}`}>
        <span className={`material-symbols-outlined text-[22px] ${active ? 'filled-icon' : ''}`}>{icon}</span>
        <span className="text-sm">{label}</span>
    </button>
);

const StatCard = ({ title, value, icon, subtext, color }) => {
    const theme = {
        orange: "text-orange-600 bg-orange-50 border-orange-100",
        green: "text-green-600 bg-green-50 border-green-100",
        red: "text-red-600 bg-red-50 border-red-100",
        blue: "text-blue-600 bg-blue-50 border-blue-100"
    };
    return (
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all">
            <div className="flex justify-between items-start mb-4">
                <div className={`p-2 rounded-lg ${theme[color]} border`}>
                    <span className="material-symbols-outlined text-xl">{icon}</span>
                </div>
                <span className={`text-[9px] font-black uppercase tracking-tighter px-2 py-1 rounded-md ${theme[color]} border`}>
                    {subtext}
                </span>
            </div>
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">{title}</p>
            <p className="text-3xl font-black text-slate-900 mt-1">{value}</p>
        </div>
    );
};

const ActivityItem = ({ title, desc, time, icon, color = "text-slate-400" }) => (
    <div className="flex gap-4 p-4 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer">
        <div className={`size-10 bg-slate-50 rounded-full flex items-center justify-center shrink-0 ${color}`}>
            <span className="material-symbols-outlined text-lg">{icon}</span>
        </div>
        <div className="flex flex-col">
            <p className="text-sm font-bold text-slate-800 leading-tight">{title}</p>
            <p className="text-[11px] text-slate-500 font-medium">{desc}</p>
            <p className="text-[9px] text-slate-400 font-bold mt-1 uppercase tracking-tighter">{time}</p>
        </div>
    </div>
);

export default InsurerDashboard;