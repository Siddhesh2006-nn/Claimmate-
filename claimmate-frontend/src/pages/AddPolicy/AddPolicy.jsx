import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../../api/axios';

const AddPolicy = () => {
    const navigate = useNavigate();
    const [method, setMethod] = useState('manual'); // 'manual' or 'upload'
    const [loading, setLoading] = useState(false);
    const [file, setFile] = useState(null);
    
    const [formData, setFormData] = useState({
        provider: '',
        policyNumber: '',
        policyHolderName: '',
        endDate: '',
        policyType: 'Health'
    });

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            let policyPdfUrl = "";

            if (method === 'upload' && file) {
                const data = new FormData();
                data.append("file", file);
                data.append("upload_preset", "your_preset"); 
                
                const cloudRes = await fetch("https://api.cloudinary.com/v1_1/your_cloud/image/upload", {
                    method: "POST",
                    body: data
                });
                const cloudData = await cloudRes.json();
                policyPdfUrl = cloudData.secure_url;
            }

            const res = await API.post('/policies', {
                ...formData,
                policyPdfUrl: policyPdfUrl
            });

            if (res.status === 201) {
                alert("Policy Added Successfully!");
                navigate('/my-policies');
            }
        } catch (err) {
            console.error(err);
            alert("Error adding policy");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 font-display transition-colors duration-200">
            {/* Header matches your dashboard style */}
            <header className="flex items-center justify-between bg-white px-10 py-4 sticky top-0 z-50 shadow-sm border-b border-slate-100">
                <div className="flex items-center gap-3">
                    <div className="size-9 text-[#FF8C00]">
                        <svg className="w-full h-full" fill="none" viewBox="0 0 48 48">
                            <path d="M13.8261 30.5736C16.7203 29.8826 20.2244 29.4783 24 29.4783C27.7756 29.4783 31.2797 29.8826 34.1739 30.5736L24.8486 7.36089L6.64374 33.8352C8.00331 32.7669 11.0856 31.2278 13.8261 30.5736Z" fill="currentColor" />
                        </svg>
                    </div>
                    <h2 className="text-slate-900 text-xl font-bold">ClaimMate</h2>
                </div>
                <button onClick={() => navigate('/my-policies')} className="text-slate-500 hover:text-[#FF8C00] font-semibold text-sm">Back to Policies</button>
            </header>

            <main className="flex flex-col items-center py-12 px-4 md:px-20">
                <div className="max-w-[960px] w-full flex flex-col gap-10">
                    
                    {/* Title Section */}
                    <div className="text-center md:text-left">
                        <h1 className="text-slate-900 text-4xl font-extrabold tracking-tight">Add New Policy</h1>
                        <p className="text-slate-500 text-lg mt-3">Link your policy via PDF or manual entry for AI processing.</p>
                    </div>

                    {/* Stepper UI */}
                    <div className="flex flex-col gap-3">
                        <div className="flex justify-between items-center text-sm font-bold uppercase tracking-wider">
                            <span className="text-[#FF8C00]">Step 2 of 3: Details</span>
                            <span className="text-slate-400">Next: Verification</span>
                        </div>
                        <div className="rounded-full bg-slate-100 h-2.5 overflow-hidden">
                            <div className="h-full bg-[#FF8C00] w-2/3 shadow-[0_0_10px_rgba(255,140,0,0.5)] transition-all duration-500"></div>
                        </div>
                    </div>

                    {/* Method Selection Grid */}
                    <div className="flex flex-col gap-6">
                        <h2 className="text-slate-800 text-[22px] font-bold">Select Input Method</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            
                            {/* Manual Entry Card */}
                            <div 
                                onClick={() => setMethod('manual')}
                                className={`cursor-pointer relative flex flex-col gap-4 rounded-2xl border-2 p-6 transition-all duration-300 ${method === 'manual' ? 'border-[#FF8C00] bg-orange-50/50 shadow-lg shadow-orange-100' : 'border-slate-200 bg-white hover:border-slate-300'}`}
                            >
                                {method === 'manual' && <span className="material-symbols-outlined absolute top-4 right-4 text-[#FF8C00]">check_circle</span>}
                                <div className={`p-3.5 rounded-xl w-fit ${method === 'manual' ? 'bg-white text-[#FF8C00]' : 'bg-slate-50 text-slate-400'}`}>
                                    <span className="material-symbols-outlined text-[28px]">keyboard</span>
                                </div>
                                <div>
                                    <h3 className="text-slate-900 text-lg font-bold">Manual Entry</h3>
                                    <p className="text-slate-600 text-sm">Type in your details.</p>
                                </div>
                            </div>

                            {/* Upload PDF Card */}
                            <div 
                                onClick={() => setMethod('upload')}
                                className={`cursor-pointer relative flex flex-col gap-4 rounded-2xl border-2 p-6 transition-all duration-300 ${method === 'upload' ? 'border-[#FF8C00] bg-orange-50/50 shadow-lg shadow-orange-100' : 'border-slate-200 bg-white hover:border-slate-300'}`}
                            >
                                {method === 'upload' && <span className="material-symbols-outlined absolute top-4 right-4 text-[#FF8C00]">check_circle</span>}
                                <div className={`p-3.5 rounded-xl w-fit ${method === 'upload' ? 'bg-white text-[#FF8C00]' : 'bg-slate-50 text-slate-400'}`}>
                                    <span className="material-symbols-outlined text-[28px]">cloud_upload</span>
                                </div>
                                <div>
                                    <h3 className="text-slate-900 text-lg font-bold">Upload PDF</h3>
                                    <p className="text-slate-600 text-sm">AI extracts details automatically.</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Form Container */}
                    <form onSubmit={handleSubmit} className="bg-white p-8 md:p-10 rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50">
                        <div className="flex items-center gap-3 pb-6 border-b border-slate-100 mb-8">
                            <div className="bg-orange-50 p-2 rounded-lg text-[#FF8C00]">
                                <span className="material-symbols-outlined">{method === 'manual' ? 'edit_document' : 'picture_as_pdf'}</span>
                            </div>
                            <h3 className="text-slate-900 text-xl font-bold">{method === 'manual' ? 'Policy Details' : 'Upload Document'}</h3>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {method === 'upload' && (
                                <div className="col-span-full group">
                                    <div className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-2xl p-10 bg-slate-50 hover:bg-orange-50/30 hover:border-orange-200 transition-all cursor-pointer relative">
                                        <input 
                                            type="file" 
                                            accept=".pdf" 
                                            onChange={(e) => setFile(e.target.files[0])} 
                                            className="absolute inset-0 opacity-0 cursor-pointer" 
                                            required={method === 'upload'}
                                        />
                                        <span className="material-symbols-outlined text-4xl text-slate-300 group-hover:text-[#FF8C00] mb-2">upload_file</span>
                                        <p className="font-bold text-slate-700">{file ? file.name : "Click to upload policy PDF"}</p>
                                        <p className="text-xs text-slate-400 mt-1">Maximum file size: 10MB</p>
                                    </div>
                                </div>
                            )}

                            <div className="flex flex-col gap-2.5">
                                <label className="text-sm font-bold text-slate-700">Insurance Provider</label>
                                <select 
                                    name="provider" 
                                    required 
                                    onChange={handleInputChange} 
                                    className="w-full h-14 rounded-xl border-slate-200 px-4 focus:ring-2 focus:ring-orange-500/20 focus:border-[#FF8C00] outline-none transition-all"
                                >
                                    <option value="">Select Provider</option>
                                    <option value="HDFC ERGO">HDFC ERGO</option>
                                    <option value="ICICI Lombard">ICICI Lombard</option>
                                    <option value="Star Health">Star Health</option>
                                </select>
                            </div>

                            <div className="flex flex-col gap-2.5">
                                <label className="text-sm font-bold text-slate-700">Policy Number</label>
                                <input 
                                    name="policyNumber" 
                                    required 
                                    onChange={handleInputChange} 
                                    placeholder="e.g. POL-123456" 
                                    className="w-full h-14 rounded-xl border-slate-200 px-4 focus:ring-2 focus:ring-orange-500/20 focus:border-[#FF8C00] outline-none transition-all" 
                                />
                            </div>

                            <div className="flex flex-col gap-2.5">
                                <label className="text-sm font-bold text-slate-700">Valid Till</label>
                                <input 
                                    type="date" 
                                    name="endDate" 
                                    required 
                                    onChange={handleInputChange} 
                                    className="w-full h-14 rounded-xl border-slate-200 px-4 focus:ring-2 focus:ring-orange-500/20 focus:border-[#FF8C00] outline-none transition-all" 
                                />
                            </div>

                            <div className="flex flex-col gap-2.5">
                                <label className="text-sm font-bold text-slate-700">Policy Type</label>
                                <select name="policyType" onChange={handleInputChange} className="w-full h-14 rounded-xl border-slate-200 px-4 focus:ring-2 focus:ring-orange-500/20 focus:border-[#FF8C00] outline-none transition-all">
                                    <option value="Health">Health Insurance</option>
                                    <option value="Life">Life Insurance</option>
                                    <option value="Motor">Motor Insurance</option>
                                </select>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="mt-10 pt-6 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-6">
                            <div className="flex items-center gap-2 text-slate-500 text-sm">
                                <span className="material-symbols-outlined text-[18px] text-green-600">verified_user</span>
                                <span>Securely processed by ClaimMate AI</span>
                            </div>
                            <div className="flex gap-4 w-full md:w-auto">
                                <button type="button" onClick={() => navigate(-1)} className="flex-1 md:flex-none h-12 px-8 rounded-full border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition-colors">Cancel</button>
                                <button 
                                    type="submit" 
                                    disabled={loading}
                                    className="flex-1 md:flex-none h-12 px-10 rounded-full bg-[#FF8C00] text-white font-bold hover:bg-[#e67e00] shadow-lg shadow-orange-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                                >
                                    {loading ? 'Processing...' : 'Verify & Add'}
                                    {!loading && <span className="material-symbols-outlined text-[20px]">arrow_forward</span>}
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </main>
        </div>
    );
};

export default AddPolicy;