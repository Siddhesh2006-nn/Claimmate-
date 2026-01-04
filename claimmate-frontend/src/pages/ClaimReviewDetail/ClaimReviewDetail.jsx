import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../../api/axios';

const ClaimReviewDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    
    const [claim, setClaim] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false); // New state for button loading
    
    // Issues state
    const [issues, setIssues] = useState([
        { id: 1, type: 'policy', label: 'Policy Number Format', current: 'A-882199-X', suggestion: '882199-A', resolved: false },
        { id: 2, type: 'date', label: 'Future Date Detected', current: '2024-12-25', suggestion: '2024-12-20', resolved: false },
        { id: 3, type: 'document', label: 'Missing Document', current: null, suggestion: 'Police Report', resolved: false }
    ]);

    useEffect(() => {
        const fetchClaimDetails = async () => {
            try {
                // Real implementation: const res = await API.get(`/claims/${id}`);
                setClaim({ id: id, holder: 'Michael T. Vance', type: 'Collision - Multi Vehicle' });
            } catch (err) {
                console.error("Error fetching claim:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchClaimDetails();
    }, [id]);

    const handleApplyFix = (issueId) => {
        setIssues(prev => prev.map(issue => 
            issue.id === issueId ? { ...issue, resolved: true } : issue
        ));
    };

    // --- NEW: FINAL APPROVE LOGIC ---
    const handleFinalApprove = async () => {
        const unresolvedCount = issues.filter(i => !i.resolved).length;
        
        if (unresolvedCount > 0) {
            alert(`Please resolve all ${unresolvedCount} AI flags before final approval.`);
            return;
        }

        setSubmitting(true);
        try {
            // API call to update claim status and save the "fixed" data
            await API.patch(`/claims/${id}/approve`, {
                status: 'Approved',
                verifiedAt: new Date(),
                resolvedIssues: issues.map(i => i.label)
            });

            // Show success and redirect
            alert("Claim approved successfully!");
            navigate('/insurer-dashboard');
        } catch (err) {
            console.error("Approval Error:", err);
            alert("Failed to approve claim. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="p-10 text-center font-bold text-[#897561]">Loading Claim Analysis...</div>;

    const remainingIssues = issues.filter(i => !i.resolved).length;

    return (
        <div className="flex min-h-screen w-full bg-[#f8f7f6] font-display antialiased">
            <main className="flex-1 flex flex-col h-screen overflow-y-auto relative">
                
                <header className="sticky top-0 z-10 bg-white/90 backdrop-blur-md border-b border-[#e6e0db] px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-[#897561]">
                        <button onClick={() => navigate(-1)} className="hover:text-[#ee8c2b] transition-colors">Claims</button>
                        <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                        <span className="text-[#181411] font-medium">#{id?.slice(-6).toUpperCase() || 'CM-8821'} Validation</span>
                    </div>
                    <div className="flex gap-3">
                         <button className="bg-white border border-[#e6e0db] px-4 py-2 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-colors">
                            Save Draft
                        </button>
                    </div>
                </header>

                <div className="max-w-[1200px] w-full mx-auto p-6 md:p-10 flex flex-col gap-8">
                    <div className="flex justify-between items-end">
                        <div>
                            <h1 className="text-3xl font-black tracking-tight text-[#181411]">Claim Validation Review</h1>
                            <p className="text-[#897561]">Policy Holder: <span className="font-semibold">{claim?.holder}</span></p>
                        </div>
                        
                        {/* UPDATED FINAL APPROVE BUTTON */}
                        <button 
                            onClick={handleFinalApprove}
                            disabled={submitting}
                            className={`px-6 py-3 rounded-lg font-bold shadow-lg flex items-center gap-2 transition-all 
                                ${remainingIssues === 0 
                                    ? 'bg-[#ee8c2b] text-white shadow-orange-500/20 hover:scale-105' 
                                    : 'bg-gray-200 text-gray-500 cursor-not-allowed opacity-70'}`}
                        >
                            <span>{submitting ? 'Processing...' : 'Final Approve'}</span>
                            {submitting ? (
                                <div className="size-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            ) : (
                                <span className="material-symbols-outlined">verified</span>
                            )}
                        </button>
                    </div>

                    {/* AI Banner */}
                    <div className={`relative overflow-hidden bg-white border rounded-xl p-5 shadow-sm flex items-center gap-4 transition-colors ${remainingIssues === 0 ? 'border-green-200' : 'border-orange-200'}`}>
                        <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${remainingIssues === 0 ? 'bg-green-500' : 'bg-[#ee8c2b]'}`}></div>
                        <div className={`p-3 rounded-full ${remainingIssues === 0 ? 'bg-green-50 text-green-500' : 'bg-orange-50 text-[#ee8c2b]'}`}>
                            <span className="material-symbols-outlined filled-icon">
                                {remainingIssues === 0 ? 'check_circle' : 'smart_toy'}
                            </span>
                        </div>
                        <div>
                            <h3 className="font-bold text-lg">
                                {remainingIssues === 0 ? 'All Issues Resolved' : `AI Assistant: ${remainingIssues} Issues Remaining`}
                            </h3>
                            <p className="text-sm text-[#897561]">
                                {remainingIssues === 0 
                                    ? 'Validation complete. You can now securely approve this claim for payout.' 
                                    : 'Reviewing these discrepancies now will expedite the final disbursement.'}
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                        {/* Form Section */}
                        <div className="lg:col-span-8 space-y-6">
                            <FormSection title="1. Policy Information" badge={!issues[0].resolved ? "1 Issue" : "Clean"}>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
                                    <InputField label="Policy Holder Name" value={claim?.holder} readonly />
                                    <InputField 
                                        label="Policy Number" 
                                        value={issues[0].resolved ? issues[0].suggestion : issues[0].current} 
                                        error={!issues[0].resolved}
                                        errorMsg="Format mismatch detected"
                                    />
                                </div>
                            </FormSection>

                            <FormSection title="2. Incident Details" badge={!issues[1].resolved ? "1 Issue" : "Clean"}>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
                                    <InputField 
                                        label="Date of Incident" 
                                        type="date" 
                                        value={issues[1].resolved ? issues[1].suggestion : issues[1].current} 
                                        error={!issues[1].resolved}
                                        errorMsg="Date is in the future"
                                    />
                                    <SelectField label="Incident Type" options={[claim?.type]} />
                                </div>
                            </FormSection>
                        </div>

                        {/* Sidebar Issues */}
                        <div className="lg:col-span-4 space-y-4">
                            <h3 className="text-xs font-black uppercase tracking-widest text-[#897561]">Validation Issues</h3>
                            {remainingIssues > 0 ? (
                                issues.map(issue => (
                                    !issue.resolved && (
                                        <IssueCard 
                                            key={issue.id} 
                                            issue={issue} 
                                            onFix={() => handleApplyFix(issue.id)} 
                                        />
                                    )
                                ))
                            ) : (
                                <div className="bg-green-50 border border-green-100 p-6 rounded-xl text-center">
                                    <span className="material-symbols-outlined text-green-500 text-4xl mb-2">task_alt</span>
                                    <p className="text-green-800 font-bold text-sm">Validation Queue Empty</p>
                                    <p className="text-green-600 text-xs mt-1">Ready for disbursement</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

// --- Helper UI Components ---

const FormSection = ({ title, badge, children }) => (
    <div className="bg-white rounded-xl border border-[#e6e0db] shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-[#e6e0db] bg-gray-50 flex justify-between items-center">
            <h2 className="font-bold text-[#181411]">{title}</h2>
            <span className="bg-orange-50 text-[#ee8c2b] text-xs font-bold px-2 py-1 rounded">{badge}</span>
        </div>
        {children}
    </div>
);

const InputField = ({ label, value, readonly, error, errorMsg, type = "text" }) => (
    <label className="flex flex-col gap-2">
        <span className="text-sm font-medium text-gray-700">{label}</span>
        <div className="relative">
            <input 
                type={type}
                readOnly={readonly}
                className={`w-full rounded-lg border-2 p-2 ${error ? 'border-orange-400 bg-orange-50' : 'border-gray-200 bg-white'}`}
                value={value}
            />
            {error && <span className="material-symbols-outlined absolute right-3 top-2.5 text-orange-500">warning</span>}
        </div>
        {error && <p className="text-xs font-bold text-orange-600 flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px]">info</span> {errorMsg}
        </p>}
    </label>
);

const SelectField = ({ label, options }) => (
    <label className="flex flex-col gap-2">
        <span className="text-sm font-medium text-gray-700">{label}</span>
        <select className="w-full rounded-lg border-2 border-gray-200 p-2">
            {options.map(opt => <option key={opt}>{opt}</option>)}
        </select>
    </label>
);

const IssueCard = ({ issue, onFix }) => (
    <div className="bg-white p-4 rounded-xl border border-orange-200 shadow-sm hover:border-orange-400 transition-all">
        <h4 className="font-bold text-sm">{issue.label}</h4>
        <p className="text-xs text-[#897561] mt-1">AI detected a discrepancy in the provided information.</p>
        <div className="mt-3 bg-gray-50 p-2 rounded text-xs">
            <div className="flex justify-between line-through text-gray-400"><span>Entry:</span> <span>{issue.current}</span></div>
            <div className="flex justify-between font-bold text-[#ee8c2b]"><span>Suggestion:</span> <span>{issue.suggestion}</span></div>
        </div>
        <button 
            onClick={onFix}
            className="mt-3 w-full bg-[#ee8c2b] text-white text-xs font-bold py-2 rounded-lg hover:bg-orange-600 transition-colors"
        >
            Apply Fix
        </button>
    </div>
);

export default ClaimReviewDetail;