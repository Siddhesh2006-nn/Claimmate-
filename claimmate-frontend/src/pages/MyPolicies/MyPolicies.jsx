import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import API from '../../api/axios';

// 1. Move ICON_MAP outside to prevent re-creation on every render
const ICON_MAP = {
    health: 'medical_services',
    motor: 'directions_car',
    bike: 'moped',
    life: 'family_restroom',
    default: 'shield'
};

// 2. The helper function to get the icon string
const getIcon = (type) => {
    if (!type) return ICON_MAP.default;
    const lowerType = type.toLowerCase();

    // Check for partial matches (e.g., if type is "Health Insurance", it finds "health")
    if (lowerType.includes('health')) return ICON_MAP.health;
    if (lowerType.includes('motor') || lowerType.includes('car')) return ICON_MAP.motor;
    if (lowerType.includes('bike')) return ICON_MAP.bike;
    if (lowerType.includes('life')) return ICON_MAP.life;

    return ICON_MAP[lowerType] || ICON_MAP.default;
};

const MyPolicies = () => {
    const navigate = useNavigate();
    const [policies, setPolicies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('Health');

    useEffect(() => {
        const fetchPolicies = async () => {
            try {
                const res = await API.get('/policies/my-policies');
                const data = res.data.policies || res.data || [];
                setPolicies(Array.isArray(data) ? data : []);

                if (data.length > 0 && !data.some(p => p.policyType === 'Health')) {
                    setActiveTab(data[0].policyType);
                }
            } catch (err) {
                console.error("Fetch error:", err);
                setPolicies([]);
            } finally {
                setLoading(false);
            }
        };
        fetchPolicies();
    }, []);

    const dynamicCategories = [...new Set(policies.map(p => p.policyType))];
    const tabs = dynamicCategories.length > 0 ? dynamicCategories : ['Health', 'Motor', 'Life'];

    const filteredPolicies = policies.filter(p =>
        p?.policyType?.toLowerCase() === activeTab?.toLowerCase()
    );

    const handleLogout = () => {
        localStorage.clear();
        navigate('/login');
    };

    if (loading) return (
        <div className="h-screen w-full flex items-center justify-center bg-slate-50">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-orange-500"></div>
        </div>
    );

    return (
        <div className="relative flex h-auto min-h-screen w-full flex-col overflow-x-hidden bg-background-light font-display text-text-main-light antialiased">
            {/* --- HEADER --- */}
            <header className="sticky top-0 z-50 flex items-center justify-between border-b border-solid border-slate-200 bg-white/80 backdrop-blur-md px-6 py-3 shadow-sm lg:px-10">
                <div className="flex items-center gap-3">
                    <div className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-400 to-orange-600 text-white shadow-lg">
                        <span className="material-symbols-outlined text-2xl">shield_person</span>
                    </div>
                    <h2 className="text-xl font-bold leading-tight tracking-tight text-slate-900">ClaimMate</h2>
                </div>
                <div className="hidden items-center gap-8 md:flex">
                    <nav className="flex items-center gap-6">
                        <Link className="text-sm font-bold text-orange-600 relative after:content-[''] after:absolute after:-bottom-1 after:left-0 after:w-full after:h-0.5 after:bg-orange-500 after:rounded-full" to="/my-policies">My Policies</Link>
                        <Link className="text-sm font-medium text-slate-500 hover:text-orange-500 transition-colors" to="/claims">Claims</Link>
                        <Link className="text-sm font-medium text-slate-500 hover:text-orange-500 transition-colors" to="/profile">Profile</Link>
                    </nav>
                    <button onClick={handleLogout} className="text-sm font-medium text-slate-500 hover:text-red-500 transition-colors">Logout</button>
                    <button onClick={() => navigate('/claims')} className="flex cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-orange-400 to-orange-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg transition-all hover:-translate-y-0.5">
                        <span className="material-symbols-outlined text-[20px]">post_add</span>
                        <span>File a Claim</span>
                    </button>
                </div>
            </header>

            <main className="layout-container flex grow flex-col bg-slate-50">
                <div className="flex flex-1 justify-center py-8 md:px-6 lg:px-8">
                    <div className="layout-content-container flex w-full max-w-[1200px] flex-col gap-8">

                        {/* Title Section */}
                        <div className="flex flex-wrap items-end justify-between gap-4 px-4 sm:px-0">
                            <div className="flex flex-col gap-2">
                                <h1 className="text-3xl font-black leading-tight tracking-tight md:text-4xl">My Policies</h1>
                                <p className="text-base font-normal text-slate-500">
                                    You have <span className="font-bold text-orange-600">{policies.length} active policies</span> in your portfolio
                                </p>
                            </div>
                            <button className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-500 hover:text-orange-500 hover:bg-orange-50 transition-all">
                                <span className="material-symbols-outlined text-[18px]">download</span>
                                <span>Export Portfolio</span>
                            </button>
                        </div>

                        {/* Tabs Navigation */}
                        <div className="sticky top-[73px] z-40 bg-slate-50/95 px-4 backdrop-blur-sm sm:px-0 pt-2">
                            <div className="flex w-full overflow-x-auto no-scrollbar pb-1">
                                <div className="flex min-w-full gap-4 rounded-xl bg-white p-1.5 shadow-sm border border-slate-200 w-fit">
                                    {tabs.map((tab) => (
                                        <button
                                            key={tab}
                                            onClick={() => setActiveTab(tab)}
                                            className={`group flex items-center justify-center gap-2 rounded-lg px-6 py-2.5 transition-all ${activeTab === tab
                                                ? 'bg-orange-50 text-orange-600 shadow-sm ring-1 ring-orange-100 font-bold'
                                                : 'text-slate-500 hover:bg-gray-50'
                                                }`}
                                        >
                                            <span className="material-symbols-outlined text-[20px]">
                                                {getIcon(tab)}
                                            </span>
                                            <p className="whitespace-nowrap text-sm tracking-wide">{tab} Insurance</p>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Main Grid */}
                        <div className="grid grid-cols-1 gap-6 px-4 lg:grid-cols-3 lg:gap-8 sm:px-0">
                            <div className="flex flex-col gap-8 lg:col-span-2">
                                {filteredPolicies.length > 0 ? (
                                    filteredPolicies.map((policy) => (
                                        <div key={policy._id} className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5 group hover:shadow-lg transition-all">
                                            <div className="relative flex flex-col-reverse justify-between gap-6 p-8 sm:flex-row sm:items-start bg-gradient-to-r from-white to-orange-50/30">
                                                <div className="flex flex-col gap-4">
                                                    <div className="flex flex-col gap-2">
                                                        <div className="flex items-center gap-3">
                                                            <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-600 ring-1 ring-emerald-200">
                                                                <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span> Active
                                                            </span>
                                                            <p className="text-sm font-semibold text-slate-400">Policy #{policy.policyNumber}</p>
                                                        </div>
                                                        <h3 className="mt-1 text-3xl font-bold text-slate-900">{policy.insurerName}</h3>
                                                        <p className="text-sm text-slate-500 font-medium">
                                                            Next renewal: <span className="font-bold text-slate-900">
                                                                {policy.expiryDate ? new Date(policy.expiryDate).toLocaleDateString() : 'N/A'}
                                                            </span>
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white shadow-md ring-1 ring-orange-50 sm:h-24 sm:w-24">
                                                    <span className="material-symbols-outlined text-5xl text-orange-500">
                                                        {getIcon(policy.policyType)}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="h-px w-full bg-slate-100"></div>
                                            <div className="grid grid-cols-2 divide-x divide-slate-100">
                                                <div className="p-8 hover:bg-orange-50/20 transition-colors">
                                                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Coverage</p>
                                                    <p className="text-xl font-bold text-slate-900 mt-0.5">₹{policy.coverageAmount?.toLocaleString('en-IN') || '5,00,000'}</p>
                                                </div>
                                                <div className="p-8 hover:bg-orange-50/20 transition-colors">
                                                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Type</p>
                                                    <p className="text-xl font-bold text-slate-900 mt-0.5">{policy.policyType}</p>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="bg-white border-2 border-dashed border-slate-200 rounded-2xl p-20 text-center">
                                        <span className="material-symbols-outlined text-5xl text-slate-200">policy</span>
                                        <p className="mt-4 text-slate-400 italic font-medium">No {activeTab} policies found in your account.</p>
                                    </div>
                                )}
                            </div>

                            {/* Right Side */}
                            <div className="flex flex-col gap-6">
                                <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-black/5">
                                    <h4 className="mb-5 text-xs font-bold uppercase tracking-wider text-slate-400">Quick Actions</h4>
                                    <div className="flex flex-col gap-3">
                                        <QuickAction icon="id_card" label="View ID Card" />
                                        <QuickAction icon="edit_document" label="Edit Policy Info" />
                                        <QuickAction icon="group_add" label="Add Member" />
                                    </div>
                                </div>

                                <div className="rounded-xl bg-slate-900 p-6 text-white shadow-xl">
                                    <div className="mb-5 flex items-center gap-4">
                                        <div className="relative">
                                            <div className="size-12 rounded-full bg-orange-500 flex items-center justify-center font-bold text-white">MR</div>
                                            <div className="absolute bottom-0 right-0 size-3 rounded-full bg-green-500 ring-2 ring-slate-900"></div>
                                        </div>
                                        <div>
                                            <p className="text-xs font-medium text-slate-400 uppercase tracking-wide">Your Agent</p>
                                            <p className="text-lg font-bold">Mike Ross</p>
                                        </div>
                                    </div>
                                    <p className="mb-5 text-sm text-slate-300 leading-relaxed">Have questions about your coverage or need to make changes?</p>
                                    <button className="flex w-full items-center justify-center gap-2 rounded-lg bg-white text-slate-900 py-3 text-sm font-bold shadow-md hover:bg-slate-100 transition-colors">
                                        <span className="material-symbols-outlined text-lg">call</span>
                                        Contact Agent
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

const QuickAction = ({ icon, label }) => (
    <button className="group flex w-full items-center justify-between rounded-lg border border-slate-100 bg-white p-3.5 text-left transition-all hover:border-orange-200 hover:shadow-md">
        <div className="flex items-center gap-3">
            <div className="flex items-center justify-center size-8 rounded-lg bg-orange-50 text-orange-600 group-hover:bg-orange-500 group-hover:text-white transition-colors">
                <span className="material-symbols-outlined text-[20px]">{icon}</span>
            </div>
            <span className="text-sm font-semibold text-slate-700">{label}</span>
        </div>
        <span className="material-symbols-outlined text-lg text-slate-300 group-hover:text-orange-600 transition-colors">chevron_right</span>
    </button>
);

export default MyPolicies;