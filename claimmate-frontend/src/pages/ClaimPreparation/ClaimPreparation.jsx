import React, { useState } from 'react'; // Added useState here
import { useNavigate } from 'react-router-dom';
import API from '../../api/axios';

const ClaimPreparation = () => {
    const navigate = useNavigate();
    const [isSubmitting, setIsSubmitting] = useState(false);
    // ClaimPreparation.jsx mein handleStartClaim ke andar:
    const handleStartClaim = async () => {
        setIsSubmitting(true);
        try {
            const response = await API.post('/claims/create', {
                status: 'Draft',
                claimType: 'Medical Reimbursement',
                policyNumber: 'PENDING_SELECTION',
                policyId: '65f000000000000000000001'
            });

            // Backend ke flexible structure ke liye ye check:
            const claimId = response.data.claim?._id || response.data._id;

            if (claimId) {
                console.log("Navigating to ID:", claimId);
                navigate(`/upload-docs/${claimId}`); // Sahi URL
            } else {
                console.error("No ID found in response:", response.data);
            }
        } catch (error) {
            // Agar yahan error aaya toh hi landing page par redirect hota hai
            console.error("Error Detail:", error.response?.data);
        } finally {
            setIsSubmitting(false);
        }
    };
    const docCards = [
        { title: "Discharge Summary", icon: "description", color: "text-blue-600", bg: "bg-blue-50", desc: "Official summary detailing treatment.", warning: "Don't upload the initial admission slip. We need final papers." },
        { title: "Hospital Bills", icon: "receipt_long", color: "text-green-600", bg: "bg-green-50", desc: "Itemized bill with GST and breakdown.", warning: "Ensure total bill matches your claim request exactly." },
        { title: "Diagnostic Reports", icon: "monitor_heart", color: "text-purple-600", bg: "bg-purple-50", desc: "X-rays, blood tests, and scan reports.", warning: "Patient name and date must be clearly visible." },
        { title: "Cancelled Cheque", icon: "check_circle", color: "text-amber-600", bg: "bg-amber-50", desc: "Used for bank details verification.", warning: "Must be from the policy holder's bank account." },
        { title: "Prescriptions", icon: "medication", color: "text-red-600", bg: "bg-red-50", desc: "Written prescriptions for medicines.", warning: "Registration number and signature are required.", full: true }
    ];

    return (
        <div className="min-h-screen bg-[#F9FAFB] font-display text-[#181411]">
            <main className="max-w-[1200px] mx-auto py-8 px-4 lg:px-8">
                <div className="flex flex-col lg:flex-row gap-8">

                    {/* Left Column */}
                    <div className="flex-1 flex flex-col gap-6">
                        <div className="space-y-3">
                            <div className="flex justify-between text-sm font-bold uppercase tracking-wider">
                                <span className="text-[#FF8800]">Step 1 of 4</span>
                                <span className="text-gray-500">Preparation</span>
                            </div>
                            <div className="h-2 w-full bg-gray-200 rounded-full overflow-hidden">
                                <div className="h-full bg-[#FF8800] w-1/4 transition-all duration-500"></div>
                            </div>
                        </div>

                        <h1 className="text-3xl md:text-4xl font-black tracking-tight mt-4">
                            Before we start, let's gather your documents
                        </h1>
                        <p className="text-gray-600 text-lg max-w-2xl">
                            To ensure a smooth approval without delays, please have these original documents ready.
                        </p>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                            {docCards.map((card, i) => (
                                <div key={i} className={`p-5 rounded-xl border border-gray-200 bg-white shadow-sm hover:border-[#FF8800]/50 transition-all ${card.full ? 'md:col-span-2' : ''}`}>
                                    <div className="flex justify-between items-start mb-3">
                                        <div className="flex items-center gap-3">
                                            <div className={`size-10 rounded-lg flex items-center justify-center ${card.bg} ${card.color}`}>
                                                <span className="material-symbols-outlined">{card.icon}</span>
                                            </div>
                                            <h3 className="font-bold text-slate-800">{card.title}</h3>
                                        </div>
                                    </div>
                                    <p className="text-sm text-gray-500 mb-4">{card.desc}</p>
                                    <div className="bg-orange-50 p-3 rounded text-xs text-orange-800 flex gap-2">
                                        <span className="material-symbols-outlined text-sm mt-0.5">warning</span>
                                        <span><strong>Common Mistake:</strong> {card.warning}</span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-8 pt-8 border-t border-gray-200 flex flex-col md:flex-row items-center justify-between gap-6">
                            <div className="flex items-center gap-2 text-gray-500 text-sm">
                                <span className="material-symbols-outlined text-green-600">lock</span>
                                <span>Your data is securely encrypted & protected.</span>
                            </div>
                            <button
                                onClick={handleStartClaim}
                                disabled={isSubmitting}
                                className={`w-full md:w-auto bg-[#FF8800] text-white px-8 py-4 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-orange-200 transition-all active:scale-95 ${isSubmitting ? 'opacity-70 cursor-not-allowed' : 'hover:bg-[#e67a00]'}`}
                            >
                                {isSubmitting ? (
                                    <div className="size-5 border-2 border-white/30 border-t-white animate-spin rounded-full"></div>
                                ) : (
                                    <>
                                        I have these ready - Start Claim
                                        <span className="material-symbols-outlined">arrow_forward</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Right Sidebar */}
                    <aside className="w-full lg:w-80 space-y-6">
                        <div className="bg-orange-50 p-5 rounded-2xl border border-orange-100">
                            <h3 className="font-bold text-slate-800 mb-2">Voice Guide</h3>
                            <p className="text-sm text-gray-600 mb-4">Listen to instructions in your preferred language.</p>
                            <button className="w-full bg-white text-[#FF8800] border border-orange-200 py-2.5 rounded-lg font-bold hover:bg-[#FF8800] hover:text-white transition-all flex items-center justify-center gap-2">
                                <span className="material-symbols-outlined">play_circle</span> Listen Now
                            </button>
                        </div>
                    </aside>
                </div>
            </main>
        </div>
    );
};

export default ClaimPreparation;