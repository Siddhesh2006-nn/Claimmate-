import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../../api/axios';

const TrackClaim = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [claim, setClaim] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchClaimDetails = async () => {
            // AGAR ID NAHI HAI TO LOADING BAND KARO
            if (!id) {
                console.error("No Claim ID provided in URL");
                setLoading(false);
                return;
            }

            try {
                const res = await API.get(`/claims/${id}`);
                const claimData = res.data.claim || res.data;
                setClaim(claimData);
            } catch (err) {
                console.error("Error fetching claim:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchClaimDetails();
    }, [id]); // id dependency yahan zaroori hai
    if (loading) return (
        <div className="flex flex-col items-center justify-center min-h-screen">
            <div className="size-10 border-4 border-orange-200 border-t-orange-500 animate-spin rounded-full mb-4"></div>
            <p className="font-bold text-slate-500">Loading Tracking Data...</p>
        </div>
    );

    if (!claim) return <div className="p-10 text-center font-bold">Claim not found.</div>;

    const getProgress = (status) => {
        const stages = {
            "Draft": 10,
            "Processing": 30,
            "Submitted": 60,
            "Under Review": 80,
            "Approved": 100,
            "Rejected": 100
        };
        return stages[status] || 0;
    };

    const needsPhoto = claim.documents?.some(doc => doc.aiStatus === "Needs Clearer Scan");

    return (
        <div className="bg-[#F9FAFB] min-h-screen font-display text-slate-900">
            <main className="max-w-[1000px] mx-auto px-4 py-10">

                {/* Header with Back Button */}
                <div className="flex justify-between items-center mb-8">
                    <div className="flex items-center gap-4">
                        <button onClick={() => navigate('/dashboard')} className="material-symbols-outlined p-2 hover:bg-slate-200 rounded-full transition-colors">arrow_back</button>
                        <h1 className="text-3xl font-black">Track Claim</h1>
                    </div>
                    <span className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest ${claim.status === 'Approved' ? 'bg-green-100 text-green-600' : 'bg-orange-500 text-white'}`}>
                        {claim.status}
                    </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-6">

                        {/* Summary Card */}
                        <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
                            <div className="flex justify-between items-start mb-6">
                                <div>
                                    <p className="text-slate-400 text-[10px] font-black uppercase tracking-[2px] mb-1">Claim Identifier</p>
                                    <h2 className="text-2xl font-bold">#{claim._id.slice(-6).toUpperCase()}</h2>
                                    <p className="text-slate-500 font-medium">{claim.claimType || "Medical Reimbursement"}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Progress</p>
                                    <p className="text-3xl font-black text-[#FF8800]">{getProgress(claim.status)}%</p>
                                </div>
                            </div>

                            <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                                <div
                                    className="bg-[#FF8800] h-full transition-all duration-1000 ease-out shadow-[0_0_15px_rgba(255,136,0,0.4)]"
                                    style={{ width: `${getProgress(claim.status)}%` }}
                                ></div>
                            </div>
                        </div>

                        {/* AI Action Alert */}
                        {needsPhoto && (
                            <div className="bg-amber-50 border border-amber-200 p-6 rounded-2xl flex gap-5 items-center animate-pulse">
                                <div className="bg-amber-500 text-white size-12 rounded-xl flex items-center justify-center shrink-0">
                                    <span className="material-symbols-outlined">add_a_photo</span>
                                </div>
                                <div className="flex-1">
                                    <h3 className="font-bold text-amber-900">Action Required: Document Issue</h3>
                                    <p className="text-sm text-amber-700">The AI detected blurry text in your bills. Re-upload now to avoid rejection.</p>
                                </div>
                                <button
                                    onClick={() => navigate(`/upload-docs/${claim._id}`)}
                                    className="bg-white text-amber-600 border border-amber-200 px-4 py-2 rounded-lg text-sm font-bold hover:bg-amber-100 transition-colors"
                                >
                                    Fix Now
                                </button>
                            </div>
                        )}

                        {/* Timeline */}
                        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
                            <h3 className="text-xl font-bold mb-10">Processing Timeline</h3>
                            <div className="border-l-2 border-slate-100 ml-4 pl-10 space-y-2">
                                <TimelineItem
                                    title="Claim Initiated"
                                    desc="Your claim has been registered on the blockchain ledger."
                                    date={new Date(claim.createdAt).toLocaleDateString()}
                                    status="completed"
                                />
                                <TimelineItem
                                    title="AI Document Extraction"
                                    desc="SmartScan is verifying bills and detecting fraud."
                                    date={claim.status === "Processing" ? "Live" : "Done"}
                                    status={claim.status === "Processing" ? "active" : "completed"}
                                />
                                <TimelineItem
                                    title="Insurer Verification"
                                    desc="The insurance provider is performing final audit."
                                    date="Awaiting"
                                    status={claim.status === "Under Review" ? "active" : claim.status === "Approved" ? "completed" : "pending"}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        <div className="bg-[#181411] text-white p-6 rounded-2xl shadow-xl">
                            <h3 className="font-bold mb-2">Need Help?</h3>
                            <p className="text-slate-400 text-sm mb-6">Our AI Assistant can explain any part of your claim status.</p>
                            <button className="w-full bg-[#FF8800] text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-[#e67a00] transition-all">
                                <span className="material-symbols-outlined text-sm">smart_toy</span>
                                Ask ClaimAI
                            </button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

const TimelineItem = ({ title, desc, date, status }) => {
    const isCompleted = status === "completed";
    const isActive = status === "active";

    return (
        <div className="mb-10 relative">
            {/* Circle Icon */}
            <div className={`absolute -left-[51px] size-5 rounded-full border-4 border-[#F9FAFB] transition-colors duration-500 
                ${isCompleted ? 'bg-green-500' : isActive ? 'bg-[#FF8800] animate-pulse' : 'bg-slate-200'}`}>
            </div>

            <div className="flex justify-between items-start">
                <div>
                    <h4 className={`font-bold transition-colors ${isActive ? 'text-[#FF8800]' : isCompleted ? 'text-slate-900' : 'text-slate-400'}`}>
                        {title}
                    </h4>
                    <p className="text-sm text-slate-500 mt-1 max-w-xs">{desc}</p>
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 bg-slate-50 px-2 py-1 rounded-md">{date}</span>
            </div>
        </div>
    );
};

export default TrackClaim;