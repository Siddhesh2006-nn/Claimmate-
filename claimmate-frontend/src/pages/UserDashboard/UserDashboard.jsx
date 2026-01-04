import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import API from '../../api/axios';

const UserDashboard = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [userData, setUserData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const token = localStorage.getItem('token') || sessionStorage.getItem('token');
                if (!token) {
                    navigate('/login');
                    return;
                }

                const res = await API.get('/auth/dashboard');
                const user = res.data.user;

                localStorage.setItem('user', JSON.stringify(user));
                setUserData(user);

                // Progress Calculation Logic
                const mandatoryFields = [
                    user.name, user.dob, user.mobile, user.address,
                    user.nominee?.name, user.nominee?.relationship
                ];

                const filledCount = mandatoryFields.filter(field =>
                    field !== undefined && field !== null && String(field).trim() !== ""
                ).length;

                setProgress(Math.round((filledCount / mandatoryFields.length) * 100));

            } catch (err) {
                console.error("Fetch Profile Error:", err);
                if (err.response?.status === 401) {
                    localStorage.clear();
                    navigate('/login');
                }
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [navigate]);

    const handleLogout = () => {
        localStorage.clear();
        sessionStorage.clear();
        navigate('/login');
    };

    if (loading) return (
        <div className="h-screen w-full flex items-center justify-center bg-[#F9FAFB]">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#FF8800]"></div>
        </div>
    );

    return (
        <div className="bg-[#F9FAFB] text-slate-900 font-display min-h-screen overflow-hidden flex transition-colors duration-200">

            {/* --- SIDEBAR --- */}
            <aside className="hidden lg:flex w-72 flex-col justify-between border-r border-slate-100 bg-white p-6 h-screen overflow-y-auto shadow-[4px_0_24px_-4px_rgba(0,0,0,0.02)] z-10">
                <div className="flex flex-col gap-8">
                    <div className="flex items-center gap-3">
                        <div className="bg-orange-500 rounded-full size-10 flex items-center justify-center text-white shadow-lg">
                            <span className="material-symbols-outlined">shield_person</span>
                        </div>
                        <div className="flex flex-col">
                            <h1 className="text-slate-900 text-lg font-bold leading-tight tracking-tight">ClaimMate</h1>
                            <p className="text-[#FF8800] text-xs font-medium">User Portal</p>
                        </div>
                    </div>
                    <nav className="flex flex-col gap-2">
                        <SidebarLink to="/dashboard" icon="dashboard" label="Dashboard" active={location.pathname === '/dashboard'} />
                        <SidebarLink to="/my-policies" icon="description" label="My Policies" active={location.pathname === '/my-policies'} />
                        <SidebarLink to="/claim-prep" icon="add_circle" label="New Claim" active={location.pathname === '/claim-prep'} />
                        <SidebarLink to="/track-claim" icon="analytics" label="Track Status" active={location.pathname === '/track-claim'} />
                        <SidebarLink to="/complete-profile" icon="settings" label="Settings" active={location.pathname === '/complete-profile'} />
                    </nav>
                </div>
                <button onClick={handleLogout} className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl h-12 px-4 border border-slate-200 bg-white text-slate-600 hover:bg-red-50 hover:text-red-600 transition-all text-sm font-bold shadow-sm">
                    <span className="material-symbols-outlined text-[20px]">logout</span>
                    <span className="truncate">Log Out</span>
                </button>
            </aside>

            {/* --- MAIN CONTENT --- */}
            <main className="flex-1 flex flex-col h-screen overflow-y-auto relative bg-[#F9FAFB]">
                {/* Mobile Header */}
                <div className="lg:hidden flex items-center justify-between p-4 bg-white border-b border-slate-200 shadow-sm sticky top-0 z-20">
                    <div className="flex items-center gap-2">
                        <div className="bg-[#FF8800] rounded-full w-8 h-8 flex items-center justify-center text-white font-bold text-xs">CM</div>
                        <span className="font-bold text-slate-900">ClaimMate</span>
                    </div>
                    <button className="text-slate-600"><span className="material-symbols-outlined">menu</span></button>
                </div>

                <div className="flex-1 px-4 md:px-8 py-8 max-w-7xl mx-auto w-full flex flex-col gap-8">
                    {/* Welcome Header */}
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                        <div className="flex flex-col gap-2">
                            <h2 className="text-slate-900 text-3xl md:text-4xl font-black leading-tight tracking-tight">
                                Welcome back, {userData?.name?.split(' ')[0] || 'User'}
                            </h2>
                            <p className="text-slate-500 text-base font-normal">Manage your policies, track claims, and level up your coverage score.</p>
                        </div>
                        <button onClick={() => navigate('/add-policy')} className="flex shrink-0 items-center justify-center gap-2 rounded-xl h-12 px-8 bg-[#FF8800] hover:bg-[#e67a00] text-white text-sm font-bold shadow-[0_4px_20px_-2px_rgba(255,136,0,0.3)] transition-all transform active:scale-95">
                            <span className="material-symbols-outlined text-[20px]">add_circle</span>
                            <span className="truncate">Add New Policy</span>
                        </button>
                    </div>

                    {/* Profile Completion Widget */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-5">
                            <div className="relative w-16 h-16">
                                <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                                    <circle cx="18" cy="18" r="16" fill="none" className="stroke-slate-100" strokeWidth="3"></circle>
                                    <circle cx="18" cy="18" r="16" fill="none"
                                        className={`stroke-current transition-all duration-1000 ${progress === 100 ? 'text-green-500' : 'text-orange-500'}`}
                                        strokeWidth="3" strokeDasharray="100" strokeDashoffset={100 - progress} strokeLinecap="round">
                                    </circle>
                                </svg>
                                <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-slate-700">{progress}%</span>
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-slate-800">{progress === 100 ? "Profile Verified" : "Incomplete Profile"}</h3>
                                <p className="text-slate-500 text-sm">{progress === 100 ? "Great! All security protocols met." : `Your profile is ${progress}% complete.`}</p>
                            </div>
                        </div>
                        {progress < 100 && (
                            <button onClick={() => navigate('/complete-profile')} className="w-full md:w-auto px-6 py-2.5 bg-orange-500 text-white rounded-xl font-bold text-sm hover:bg-orange-600 transition-all shadow-lg">
                                Complete Setup
                            </button>
                        )}
                    </div>

                    {/* --- STATS GRID --- */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <StatCard title="Total Policies" value={userData?.policies?.length || 0} icon="folder_open" subtext="View Portfolio" subColor="text-green-600" subBg="bg-green-50" onClick={() => navigate('/my-policies')} />
                        <StatCard title="Active Claims" value={userData?.activeClaimsCount || 0} icon="warning" subtext="Track Status" subColor="text-orange-500" subBg="bg-orange-50" onClick={() => navigate('/track-claim')} />
                        <StatCard title="Trust Points" value={userData?.trustPoints || "1,250"} icon="loyalty" subtext="Silver Tier" subColor="text-purple-500" subBg="bg-purple-50" />
                        <StatCard title="Health Score" value={`${userData?.healthScore || 85}%`} icon="health_and_safety" subtext="Coverage Stable" subColor="text-blue-500" subBg="bg-blue-50" />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2 flex flex-col gap-6">
                            <h3 className="text-slate-900 text-xl font-bold flex items-center gap-2">
                                <span className="w-1.5 h-6 bg-[#FF8800] rounded-full"></span> Coverage Health
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col h-full">
                                    <p className="text-slate-500 text-sm font-semibold mb-1">Claim Success Score</p>
                                    <div className="flex items-baseline gap-2">
                                        <h4 className="text-4xl font-bold text-slate-900">85<span className="text-xl text-slate-300">/100</span></h4>
                                        <span className="bg-green-100 text-green-600 text-xs px-2 py-0.5 rounded-full font-bold">+5%</span>
                                    </div>
                                    <div className="mt-auto pt-6">
                                        <svg className="w-full h-12 overflow-visible" viewBox="0 0 100 40">
                                            <path d="M0 35 Q 25 30, 50 20 T 100 5" fill="none" stroke="#FF8800" strokeWidth="3" />
                                        </svg>
                                    </div>
                                </div>
                                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col h-full">
                                    <p className="text-slate-500 text-sm font-semibold mb-4">Policy Status</p>
                                    <div className="space-y-4">
                                        <ProgressRow label="Coverage" percentage={92} color="bg-blue-500" />
                                        <ProgressRow label="Documentation" percentage={100} color="bg-[#0bda95]" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col gap-6">
                            <h3 className="text-slate-900 text-xl font-bold flex items-center gap-2">
                                <span className="w-1.5 h-6 bg-[#FF8800] rounded-full"></span> Recent Activity
                            </h3>
                            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col">
                                {userData?.activities?.length > 0 ? (
                                    userData.activities.slice(0, 3).map((activity, index) => (
                                        <ActivityItem key={index} activity={activity} navigate={navigate} />
                                    ))
                                ) : (
                                    <div className="p-10 text-center">
                                        <span className="material-symbols-outlined text-slate-200 text-4xl">history</span>
                                        <p className="text-sm text-slate-400 italic mt-2">No recent activity</p>
                                    </div>
                                )}
                                <button onClick={() => navigate('/track-claim')} className="w-full py-4 text-xs font-bold text-slate-400 uppercase tracking-wider hover:text-[#FF8800] transition-colors border-t border-slate-50">View All Activity</button>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

// --- Sub-Components ---
const SidebarLink = ({ to, icon, label, active }) => (
    <Link to={to} className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-all ${active ? 'bg-orange-50 text-[#FF8800] shadow-sm ring-1 ring-orange-500/10 font-bold' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900 font-medium'}`}>
        <span className="material-symbols-outlined text-[22px]">{icon}</span>
        <span className="text-sm">{label}</span>
    </Link>
);

const StatCard = ({ title, value, icon, subtext, subColor, subBg, onClick }) => (
    <div onClick={onClick} className={`flex flex-col gap-1 rounded-2xl p-6 bg-white border border-slate-100 shadow-sm hover:shadow-md transition-all group ${onClick ? 'cursor-pointer active:scale-95' : ''}`}>
        <div className="flex items-center justify-between mb-2">
            <p className="text-slate-500 text-sm font-semibold">{title}</p>
            <div className="p-2 bg-orange-50 rounded-lg text-[#FF8800] group-hover:bg-orange-500 group-hover:text-white transition-colors">
                <span className="material-symbols-outlined">{icon}</span>
            </div>
        </div>
        <p className="text-slate-900 text-3xl font-bold">{value}</p>
        <p className={`${subColor} ${subBg} text-[10px] font-black uppercase tracking-wider mt-2 px-2 py-0.5 rounded-md w-fit`}>{subtext}</p>
    </div>
);

const ProgressRow = ({ label, percentage, color }) => (
    <div>
        <div className="flex justify-between text-sm mb-1.5">
            <span className="text-slate-500 font-medium">{label}</span>
            <span className="text-slate-900 font-bold">{percentage}%</span>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-2">
            <div className={`${color} h-2 rounded-full transition-all duration-1000`} style={{ width: `${percentage}%` }}></div>
        </div>
    </div>
);

const ActivityItem = ({ activity, navigate }) => (
    <div onClick={() => {
            // Agar activity mein claimId hai toh specific claim par bhejo
            if(activity.claimId) {
                navigate(`/track-claim/${activity.claimId}`);
            } else {
                navigate('/track-claim'); 
            }
        }} className="flex gap-4 p-5 border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors cursor-pointer">
        <div className="size-10 rounded-full bg-orange-50 flex items-center justify-center shrink-0 text-[#FF8800]">
            <span className="material-symbols-outlined text-[20px]">{activity.type === 'claim' ? 'analytics' : 'notifications'}</span>
        </div>
        <div className="flex flex-col flex-1">
            <p className="text-slate-900 text-sm font-bold">{activity.title}</p>
            <p className="text-slate-500 text-xs mt-0.5">{activity.description}</p>
            <span className="text-slate-300 text-[10px] mt-1.5 font-bold uppercase">{activity.date || "Just Now"}</span>
        </div>
        <span className="material-symbols-outlined text-slate-300 text-sm self-center">arrow_forward_ios</span>
    </div>
);

export default UserDashboard;