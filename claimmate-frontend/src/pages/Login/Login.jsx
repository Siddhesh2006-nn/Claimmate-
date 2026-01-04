import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../api/axios';

const Login = () => {
  const navigate = useNavigate();

  // States ko initial empty rakha hai
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Autofill Fix: Page load hote hi states clear karna
  useEffect(() => {
    setEmail('');
    setPassword('');
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await API.post('/auth/login', { email, password });
      const { token, user } = response.data;

      if (token && user) {
        const userRole = user.role;

        // Purana session clean karo
        localStorage.clear();
        sessionStorage.clear();

        const storage = rememberMe ? localStorage : sessionStorage;

        // Credentials save karo
        storage.setItem('token', token);
        storage.setItem('role', userRole);
        storage.setItem('user', JSON.stringify(user));

        console.log("Login Success. Redirecting to Dashboard...");

        // --- SEEDHA DASHBOARD LOGIC ---
        if (userRole === 'insurer') {
          navigate('/insurer-dashboard');
        } else {
          // Chahe profile complete ho ya na ho, seedha dashboard bhejo
          navigate('/dashboard');
        }
      } else {
        setError("Invalid response from server.");
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="relative min-h-screen w-full flex overflow-hidden font-sans bg-white">
      {/* LEFT SIDE: Visuals */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-gray-50 flex-col justify-between overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div
            className="w-full h-full bg-cover bg-center grayscale "
            style={{ backgroundImage: "url('https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200')" }}
          ></div>
          <div className="absolute inset-0 bg-gradient-to-br from-white/90 via-white/40 to-orange-500/10"></div>
        </div>
        <div className="relative z-10 p-12">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
            <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center text-white shadow-lg">
              <span className="material-symbols-outlined text-2xl">shield_person</span>
            </div>
            <span className="text-2xl font-bold tracking-tight text-gray-900">ClaimMate</span>
          </div>
        </div>
        <div className="relative z-10 p-12 mb-56">
          <div className="w-16 h-1 bg-orange-500 mb-8 rounded-full"></div>
          <h1 className="text-5xl font-bold leading-[1.1] text-gray-900 mb-6 tracking-tight">Simpler Claims.<br /> Faster Payouts.</h1>
          <p className="text-lg text-black text-2xl max-w-md">Experience the future of insurance with our AI-powered verification system.</p>
        </div>
        <div className="relative z-10 p-12 pt-0 text-xs text-black font-medium">
          © 2025 ClaimMate Inc. All rights reserved.
        </div>
      </div>

      {/* RIGHT SIDE: Form */}
      <div className="w-full lg:w-1/2 flex flex-col items-center justify-center px-6 py-12 bg-white">
        <div className="w-full max-w-[440px] space-y-8">
          <div className="text-left space-y-2">
            <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Welcome Back</h2>
            <p className="text-gray-500">Please enter your details to access your dashboard.</p>
          </div>

          {error && <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">{error}</div>}

          {/* Form me autocomplete="off" aur dummy inputs browser ko fool karne ke liye */}
          <form className="space-y-5" onSubmit={handleSubmit} autoComplete="off">

            {/* Dummy fields for browser autofill to catch */}
            <input type="text" style={{ display: 'none' }} />
            <input type="password" style={{ display: 'none' }} />

            {/* Email Field */}
            <div className="space-y-1.5 text-left">
              <label className="block text-sm font-medium text-gray-700">Email Address</label>
              <div className="relative">
                <input
                  type="email"
                  name={`email_${Math.random()}`} // Dynamic name autofill block karta hai
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="new-password" // browser trick
                  className="block w-full rounded-lg border-gray-200 bg-gray-50 text-gray-900 focus:border-orange-500 h-12 pl-4 pr-10 outline-none transition-all focus:bg-white"
                  placeholder="Enter your email"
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
                  name={`pass_${Math.random()}`} // Dynamic name
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  className="block w-full rounded-lg border-gray-200 bg-gray-50 text-gray-900 focus:border-orange-500 h-12 pl-4 pr-10 outline-none transition-all focus:bg-white"
                  placeholder="Create a strong password"
                  required
                />
                <span
                  className="material-symbols-outlined absolute right-3 top-3 text-gray-400 cursor-pointer select-none hover:text-gray-600"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "visibility" : "visibility_off"}
                </span>
              </div>
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="remember"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-orange-500 focus:ring-orange-500 cursor-pointer"
                />
                <label htmlFor="remember" className="ml-2 block text-sm text-gray-600 cursor-pointer select-none">Remember me</label>
              </div>
              <a href="#" className="text-sm font-medium text-orange-500 hover:text-orange-600 transition-colors">Forgot password?</a>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-lg shadow-lg shadow-orange-500/20 text-sm font-bold text-white bg-gradient-to-r from-orange-500 to-orange-600 hover:opacity-90 active:scale-95 transition-all disabled:opacity-70"
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Signing In...
                </div>
              ) : "Log In"}
            </button>
          </form>

          {/* Social Logins */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200"></div></div>
            <div className="relative flex justify-center text-sm"><span className="bg-white px-2 text-gray-500">Or continue with</span></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white py-2.5 hover:bg-gray-50 transition-all">
              <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="h-5 w-5" alt="Google" />
              <span className="text-sm font-medium text-gray-700">Google</span>
            </button>
            <button className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white py-2.5 hover:bg-gray-50 transition-all">
              <img src="https://www.svgrepo.com/show/513008/twitter-154.svg" className="h-5 w-5" alt="X" />
              <span className="text-sm font-medium text-gray-700">Twitter</span>
            </button>
          </div>

          <p className="text-center text-sm text-gray-600">
            Don't have an account?
            <button onClick={() => navigate('/register')} className="ml-1 font-semibold text-orange-500 hover:underline transition-all">Create an account</button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;