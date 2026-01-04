import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../api/axios';

const Register = () => {
    const navigate = useNavigate();

    // States ko initial empty string diya hai taaki autofill na ho
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'user'
    });

    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Page load hote hi fields ko forcefully khali karna
    useEffect(() => {
        setFormData({ name: '', email: '', password: '', role: 'user' });
    }, []);
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        const payload = {
            ...formData,
            email: formData.email.trim().toLowerCase(),
            name: formData.name.trim()
        };

        try {
            const response = await API.post('/auth/register', formData,payload);

            if (response.data.token) {
                // Token save karein (agar backend register par token bhej raha hai)
                localStorage.setItem('token', response.data.token);
                localStorage.setItem('role', response.data.role);

                alert("Registration Successful!");
                // Role ke hisaab se redirect karein
                if (response.data.role === 'insurer') {
                    navigate('/insurer-dashboard');
                } else {
                    navigate('/dashboard');
                }
            } else {
                // Agar backend sirf message bhej raha hai toh login page bhej dein
                alert("Account Created! Please Login.");
                navigate('/login');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative min-h-screen w-full flex overflow-hidden font-sans bg-white">

            {/* LEFT SIDE: Branding (Hidden on mobile) */}
            <div className="hidden lg:flex lg:w-1/2 relative bg-gray-50 flex-col justify-between overflow-hidden border-r border-gray-100">
                <div className="absolute inset-0 z-0">
                    <div
                        className="w-full h-full bg-cover bg-center grayscale "
                        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=1200')" }}
                    ></div>
                    <div className="absolute inset-0 bg-gradient-to-br from-white/90 via-white/40 to-orange-500/10"></div>
                </div>

                <div className="relative z-10 p-12">
                    <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
                        <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center text-white shadow-lg shadow-orange-500/30">
                            <span className="material-symbols-outlined text-2xl">shield_person</span>
                        </div>
                        <span className="text-2xl font-bold tracking-tight text-gray-900">ClaimMate</span>
                    </div>
                </div>

                <div className="relative z-10 p-12 mb-10">
                    <div className="w-16 h-1 bg-orange-500 mb-8 rounded-full"></div>
                    <h1 className="text-5xl font-bold leading-[1.1] text-gray-900 mb-6 tracking-tight">
                        Join the Future <br /> of Insurance.
                    </h1>
                    <p className="text-lg text-gray-600 max-w-md leading-relaxed">
                        Create an account today and experience AI-powered claim settlements that take minutes, not weeks.
                    </p>
                </div>

                <div className="relative z-10 p-12 pt-0 text-xs text-black font-medium">
                    © 2025 ClaimMate Inc. All rights reserved.
                </div>
            </div>

            {/* RIGHT SIDE: Registration Form */}
            <div className="w-full lg:w-1/2 flex flex-col items-center justify-center px-6 py-12 bg-white">
                <div className="w-full max-w-[440px] space-y-8">
                    <div className="text-left space-y-2">
                        <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Create Account</h2>
                        <p className="text-gray-500">Sign up to get started with your automated claims.</p>
                    </div>

                    {error && (
                        <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100 flex items-center gap-2">
                            <span className="material-symbols-outlined text-lg">error</span>
                            {error}
                        </div>
                    )}

                    <form className="space-y-5" onSubmit={handleSubmit} autoComplete="off">
                        {/* Name Field */}
                        <div className="space-y-1.5 text-left">
                            <label className="block text-sm font-medium text-gray-700">Full Name</label>
                            <div className="relative">
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    autoComplete="off"
                                    className="block w-full rounded-lg border-gray-200 bg-gray-50 text-gray-900 focus:border-orange-500 focus:ring-orange-500 h-12 pl-4 pr-10 transition-all outline-none"
                                    placeholder="Enter your full name"
                                    required
                                />
                                <span className="material-symbols-outlined absolute right-3 top-3 text-gray-400">person</span>
                            </div>
                        </div>

                        {/* Email Field */}
                        <div className="space-y-1.5 text-left">
                            <label className="block text-sm font-medium text-gray-700">Email Address</label>
                            <div className="relative">
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    autoComplete="off"
                                    className="block w-full rounded-lg border-gray-200 bg-gray-50 text-gray-900 focus:border-orange-500 focus:ring-orange-500 h-12 pl-4 pr-10 transition-all outline-none"
                                    placeholder="name@company.com"
                                    required
                                />
                                <span className="material-symbols-outlined absolute right-3 top-3 text-gray-400">alternate_email</span>
                            </div>
                        </div>

                        {/* Password Field */}
                        <div className="space-y-1.5 text-left">
                            <label className="block text-sm font-medium text-gray-700">Password</label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    autoComplete="new-password"
                                    className="block w-full rounded-lg border-gray-200 bg-gray-50 text-gray-900 focus:border-orange-500 focus:ring-orange-500 h-12 pl-4 pr-10 transition-all outline-none"
                                    placeholder="Create a strong password"
                                    required
                                />
                                <span
                                    className="material-symbols-outlined absolute right-3 top-3 text-gray-400 cursor-pointer hover:text-gray-600 select-none"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? "visibility" : "visibility_off"}
                                </span>
                            </div>
                        </div>


                        <div className="flex gap-6 py-2">
                            <label className="flex items-center gap-2 cursor-pointer group">
                                <input
                                    type="radio"
                                    name="role"
                                    value="user"
                                    checked={formData.role === 'user'}
                                    onChange={handleChange}
                                    className="w-4 h-4 text-orange-500"
                                />
                                <span className={`text-sm ${formData.role === 'user' ? 'text-orange-600 font-bold' : 'text-gray-500'}`}>
                                    I'm a Customer
                                </span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer group">
                                <input
                                    type="radio"
                                    name="role"
                                    value="insurer"
                                    checked={formData.role === 'insurer'}
                                    onChange={handleChange}
                                    className="w-4 h-4 text-orange-500"
                                />
                                <span className={`text-sm ${formData.role === 'insurer' ? 'text-orange-600 font-bold' : 'text-gray-500'}`}>
                                    I'm an Insurer
                                </span>
                            </label>
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex justify-center py-3.5 px-4 rounded-lg shadow-lg shadow-orange-500/20 text-sm font-bold text-white bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 transition-all transform active:scale-95 disabled:opacity-70"
                        >
                            {loading ? "Creating Account..." : "Sign Up"}
                        </button>
                    </form>

                    <p className="text-center text-sm text-gray-600">
                        Already have an account?
                        <button onClick={() => navigate('/login')} className="ml-1 font-semibold text-orange-500 hover:text-orange-600 underline">Log in here</button>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Register;