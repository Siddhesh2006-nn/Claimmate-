import React, { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../../api/axios';

const UploadDocuments = () => {
    // 1. Ensure param name matches your App.jsx route (e.g., /upload-docs/:claimId)
    const { claimId } = useParams();
    const navigate = useNavigate();
    const fileInputRef = useRef(null);

    const [files, setFiles] = useState([]);
    const [uploading, setUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);

    // Fetch existing documents on load
    useEffect(() => {
        const fetchExistingDocs = async () => {
            try {
                const res = await API.get(`/claims/${claimId}`);
                // Backend might return { claim: {...} } or just {...}
                const claimData = res.data.claim || res.data;
                if (claimData && claimData.documents) {
                    setFiles(claimData.documents);
                }
            } catch (err) {
                console.error("Fetch Error:", err.response?.data || err.message);
            }
        };
        if (claimId) fetchExistingDocs();
    }, [claimId]);

    const handleFileChange = async (e) => {
        const selectedFiles = Array.from(e.target.files);
        if (selectedFiles.length === 0) return;

        setUploading(true);
        setUploadProgress(10); // Start progress visually

        const formData = new FormData();
        // Backend expects 'claimId' and 'documents'
        formData.append('claimId', claimId);
        selectedFiles.forEach(file => {
            formData.append('documents', file); 
        });

        try {
            const res = await API.post('/claims/upload-bulk', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
                onUploadProgress: (progressEvent) => {
                    const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                    setUploadProgress(percentCompleted);
                }
            });

            // FIX: Safely extract updated documents from response
            const updatedClaim = res.data.claim || res.data;
            if (updatedClaim && updatedClaim.documents) {
                setFiles(updatedClaim.documents);
            }
            
            setUploading(false);
            setUploadProgress(0);
            alert("Files uploaded successfully!");
        } catch (err) {
            console.error("Upload Error Detail:", err.response?.data || err);
            const errorMsg = err.response?.data?.message || "Server Error during upload";
            alert("Upload failed: " + errorMsg);
            setUploading(false);
            setUploadProgress(0);
        }
    };

    const handleProcess = async () => {
        try {
            // Trigger AI processing
            const res = await API.post(`/claims/process/${claimId}`);
            alert(res.data.message || "Processing started!");
            navigate(`/track-claim/${claimId}`);
        } catch (err) {
            alert(err.response?.data?.message || "Validation failed before processing");
        }
    };

    const getStatusUI = (status) => {
        switch (status) {
            case 'Verified': return { class: 'bg-green-50 text-green-600 border-green-100', icon: 'check_circle', label: 'Verified' };
            case 'Needs Clearer Scan': return { class: 'bg-yellow-50 text-yellow-700 border-yellow-200', icon: 'warning', label: 'Blurry/Re-upload' };
            case 'Invalid': return { class: 'bg-red-50 text-red-600 border-red-200', icon: 'error', label: 'Invalid' };
            default: return { class: 'bg-blue-50 text-blue-500 border-blue-100', icon: 'sync', label: 'In Analysis' };
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        const droppedFiles = Array.from(e.dataTransfer.files);
        if (droppedFiles.length > 0) {
            handleFileChange({ target: { files: droppedFiles } });
        }
    };

    return (
        <div className="min-h-screen bg-[#F9FAFB] font-display text-[#181411]">
            <main className="max-w-[1200px] mx-auto px-4 md:px-8 py-8">
                
                <div className="flex items-center gap-2 text-sm mb-6 text-slate-400">
                    <span className="material-symbols-outlined text-[18px]">home</span>
                    <span className="cursor-pointer hover:text-slate-600" onClick={() => navigate('/dashboard')}>Dashboard</span>
                    <span>/</span>
                    <span className="font-semibold text-slate-900">Claim #{claimId?.slice(-6).toUpperCase()}</span>
                </div>

                <h1 className="text-3xl md:text-4xl font-black tracking-tight mb-2">Upload Claim Documents</h1>
                <p className="text-slate-500 mb-8">Please provide original digital copies for faster AI verification.</p>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Left: Upload Zone */}
                    <div className="lg:col-span-7">
                        <input
                            type="file"
                            multiple
                            hidden
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            accept=".pdf,.jpg,.jpeg,.png"
                        />
                        <div
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={handleDrop}
                            onClick={() => !uploading && fileInputRef.current.click()}
                            className={`flex flex-col items-center justify-center min-h-[400px] bg-white rounded-2xl border-2 border-dashed transition-all cursor-pointer group ${uploading ? 'opacity-50 cursor-wait border-slate-200' : 'border-slate-200 hover:border-[#FF8800]'}`}
                        >
                            <div className="bg-orange-50 p-5 rounded-full mb-4 group-hover:scale-110 transition-transform">
                                <span className={`material-symbols-outlined text-5xl text-[#FF8800] ${uploading ? 'animate-bounce' : ''}`}>
                                    {uploading ? 'hourglass_top' : 'cloud_upload'}
                                </span>
                            </div>
                            <h3 className="text-xl font-bold">{uploading ? 'Uploading...' : 'Drag & drop files here'}</h3>
                            <p className="text-slate-400 mb-8 text-center px-4">Maximum 10 files. PDF, PNG, or JPG accepted.</p>
                            <button disabled={uploading} className="bg-[#FF8800] text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-orange-200 disabled:bg-slate-300">
                                {uploading ? `Processing ${uploadProgress}%` : 'Select Files'}
                            </button>
                        </div>
                    </div>

                    {/* Right: List & Summary */}
                    <div className="lg:col-span-5 space-y-6">
                        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="font-bold text-lg text-slate-800">Files for AI Review</h3>
                                <span className="text-[#FF8800] bg-orange-50 px-3 py-1 rounded-full text-sm font-bold">{files.length} Total</span>
                            </div>
                            {uploading && (
                                <div className="space-y-2">
                                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                                        <div className="bg-[#FF8800] h-full transition-all duration-300" style={{ width: `${uploadProgress}%` }}></div>
                                    </div>
                                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest text-center">Cloudinary Sync: {uploadProgress}%</p>
                                </div>
                            )}
                        </div>

                        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                            <div className="p-4 bg-slate-50 font-bold border-b border-slate-100 text-slate-700 flex justify-between">
                                <span>Document List</span>
                                {files.length > 0 && <span className="text-[10px] text-green-600 uppercase">Auto-Saved</span>}
                            </div>
                            <div className="max-h-[350px] overflow-y-auto p-4 space-y-3">
                                {files.map((doc, idx) => {
                                    const ui = getStatusUI(doc.aiStatus);
                                    return (
                                        <div key={doc._id || idx} className={`flex items-start gap-3 p-3 rounded-xl border transition-colors ${ui.class}`}>
                                            <div className="bg-white p-2 rounded-lg shadow-sm">
                                                <span className="material-symbols-outlined text-slate-400">description</span>
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-bold truncate text-slate-800">Doc_{idx + 1}_{doc.aiStatus}</p>
                                                <div className="flex items-center gap-1 text-[10px] font-black uppercase tracking-wider mt-1">
                                                    <span className="material-symbols-outlined text-[14px]">{ui.icon}</span>
                                                    {ui.label}
                                                </div>
                                            </div>
                                            {doc.url && (
                                                <a href={doc.url} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-slate-600">
                                                    <span className="material-symbols-outlined text-sm">open_in_new</span>
                                                </a>
                                            )}
                                        </div>
                                    );
                                })}
                                {files.length === 0 && !uploading && (
                                    <div className="text-center py-12">
                                        <span className="material-symbols-outlined text-slate-200 text-5xl mb-2">inventory_2</span>
                                        <p className="text-slate-400 text-sm">No files uploaded yet.</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="space-y-3 pt-4">
                            <button
                                onClick={handleProcess}
                                disabled={files.length === 0 || uploading}
                                className="w-full bg-[#FF8800] hover:bg-[#e67a00] disabled:opacity-50 disabled:cursor-not-allowed text-white h-14 rounded-xl font-bold shadow-lg shadow-orange-100 transition-all flex items-center justify-center gap-2 active:scale-95"
                            >
                                <span>Submit for AI Analysis</span>
                                <span className="material-symbols-outlined">analytics</span>
                            </button>
                            <button onClick={() => navigate('/dashboard')} className="w-full bg-white border border-slate-200 text-slate-600 h-12 rounded-xl font-bold text-sm hover:bg-slate-50 transition-colors">
                                Cancel & Exit
                            </button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default UploadDocuments;