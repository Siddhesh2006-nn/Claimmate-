import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../api/axios'; // Apna axios instance import karein

const CompleteProfile = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  // Schema ke according state initialize ki hai
  const [formData, setFormData] = useState({
    name: '', // User model: name
    dob: '', // User model: dob
    mobile: '', // User model: mobile
    address: '', // User model: address
    nominee: {
      name: '',
      relationship: '',
      email: '',
      mobile: ''
    }
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('nominee.')) {
      const field = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        nominee: { ...prev.nominee, [field]: value }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const submissionData = {
      ...formData,
      dob: formData.dob ? new Date(formData.dob).toISOString() : null,
      isProfileComplete: true 
    };

    try {
      // FIX: Ensure this matches your backend route (router.put("/profile", ...))
      const response = await API.put('/user/profile', submissionData); 
      
      if (response.data.success) {
        // IMPORTANT: Update Local Storage so the Dashboard knows the profile is done
        const storage = localStorage.getItem('token') ? localStorage : sessionStorage;
        const currentUser = JSON.parse(storage.getItem('user') || '{}');
        
        const updatedUser = { ...currentUser, ...response.data.user, isProfileComplete: true };
        storage.setItem('user', JSON.stringify(updatedUser));

        alert("Profile Completed!");
        navigate('/dashboard', { replace: true });
      }
    } catch (error) {
      console.error("Profile update failed:", error.response?.data || error);
      alert(error.response?.data?.message || "Something went wrong!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="antialiased bg-slate-50 text-slate-800 font-sans min-h-screen">
      <header className="sticky top-0 z-50 flex items-center justify-between border-b bg-white/90 backdrop-blur-md px-6 py-3 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="size-9 flex items-center justify-center rounded-lg bg-orange-500 text-white shadow-md">
            <span className="material-symbols-outlined text-2xl">health_and_safety</span>
          </div>
          <h2 className="text-xl font-bold">ClaimMate</h2>
        </div>
        <button onClick={() => navigate('/dashboard')} className="px-4 py-2 border rounded-lg text-sm font-semibold text-slate-500 hover:bg-slate-50">
          Save & Exit
        </button>
      </header>

      <div className="flex justify-center py-8 px-4 lg:px-20">
        <div className="flex w-full max-w-7xl gap-10">
          {/* Sidebar - Progress */}
          <aside className="hidden lg:flex w-72 flex-col gap-6 sticky top-24 h-fit">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-orange-500">donut_large</span>
              <h1 className="font-bold">Profile Progress</h1>
            </div>
            <div className="flex flex-col gap-2 relative">
              <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-slate-200 -z-10"></div>
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white border border-orange-100 shadow-sm relative">
                <div className="w-3 h-3 rounded-full bg-orange-500 ring-4 ring-orange-100"></div>
                <p className="text-orange-600 text-sm font-bold">Profile Details</p>
              </div>
              <div className="flex items-center gap-3 px-4 py-3 opacity-50">
                <div className="w-3 h-3 rounded-full bg-slate-300"></div>
                <p className="text-sm font-medium">Nominee Setup</p>
              </div>
            </div>
          </aside>

          {/* Main Form */}
          <main className="flex-1 max-w-3xl">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-slate-900">Complete Your Profile</h1>
              <p className="text-slate-500 mt-2">Securely set up your account to manage claims.</p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-8">
              {/* Section 1: Personal Info */}
              <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-100">
                <div className="flex items-center gap-3 pb-4 mb-6 border-b">
                  <span className="material-symbols-outlined text-orange-500">person</span>
                  <h3 className="text-xl font-bold">Personal Information</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-semibold">Full Name</label>
                    <input name="name" required value={formData.name} onChange={handleChange} className="rounded-lg bg-slate-50 border-slate-200 h-12 px-4 focus:ring-orange-500" placeholder="Legal Name" type="text" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-semibold">Date of Birth</label>
                    <input name="dob" required value={formData.dob} onChange={handleChange} className="rounded-lg bg-slate-50 border-slate-200 h-12 px-4" type="date" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-semibold">Mobile Number</label>
                    <input name="mobile" required value={formData.mobile} onChange={handleChange} className="rounded-lg bg-slate-50 border-slate-200 h-12 px-4" placeholder="+91 0000000000" type="tel" />
                  </div>
                  <div className="flex flex-col gap-2 md:col-span-2">
                    <label className="text-sm font-semibold">Residential Address</label>
                    <textarea name="address" required value={formData.address} onChange={handleChange} className="rounded-lg bg-slate-50 border-slate-200 p-4 min-h-[100px]" placeholder="Full street address..."></textarea>
                  </div>
                </div>
              </div>

              {/* Section 2: Nominee Info */}
              <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-100">
                <div className="flex items-center justify-between pb-4 mb-6 border-b">
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-orange-500">family_star</span>
                    <h3 className="text-xl font-bold">Add Nominee</h3>
                  </div>
                  <span className="text-xs font-bold text-orange-500 bg-orange-50 px-2 py-1 rounded-full">Required</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-semibold">Nominee Name</label>
                    <input name="nominee.name" required value={formData.nominee.name} onChange={handleChange} className="rounded-lg bg-slate-50 border-slate-200 h-12 px-4" placeholder="Full name" type="text" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-semibold">Relationship</label>
                    <select name="nominee.relationship" required value={formData.nominee.relationship} onChange={handleChange} className="rounded-lg bg-slate-50 border-slate-200 h-12 px-4">
                      <option value="">Select</option>
                      <option value="Spouse">Spouse</option>
                      <option value="Parent">Parent</option>
                      <option value="Child">Child</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-semibold">Nominee Email</label>
                    <input name="nominee.email" required value={formData.nominee.email} onChange={handleChange} className="rounded-lg bg-slate-50 border-slate-200 h-12 px-4" placeholder="email@example.com" type="email" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-semibold">Nominee Mobile</label>
                    <input name="nominee.mobile" required value={formData.nominee.mobile} onChange={handleChange} className="rounded-lg bg-slate-50 border-slate-200 h-12 px-4" placeholder="+91 0000000000" type="tel" />
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="sticky bottom-4 bg-white/95 backdrop-blur-md p-4 rounded-2xl border shadow-lg flex items-center justify-between">
                <div className="hidden md:flex items-center gap-2 text-slate-500 text-sm">
                  <span className="material-symbols-outlined text-sm">lock</span>
                  Securely Encrypted
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full md:w-auto bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 px-10 rounded-xl transition-all flex items-center justify-center gap-2"
                >
                  {loading ? 'Processing...' : 'Create Profile'}
                  <span className="material-symbols-outlined">arrow_forward</span>
                </button>
              </div>
            </form>
          </main>
        </div>
      </div>
    </div>
  );
};

export default CompleteProfile;