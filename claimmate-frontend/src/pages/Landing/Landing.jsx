import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Img from "../../assets/landing-hero.png";
import ABTIMG from "../../assets/about-image.png";

const Landing = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      // Agar scroll 50px se zyada hai toh true kar do
      if (window.scrollY > 50) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleClaimClick = () => {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    if (!token) {
      navigate('/login');
    } else if (!user.isProfileComplete) {
      navigate('/complete-profile');
    } else {
      navigate('/claim-preparation');
    }
  };

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      const offset = 80; // Header height
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = element.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };
  return (
    <div className="bg-background-light text-secondary antialiased overflow-x-hidden">

      <header className={`fixed top-0 z-50 w-full transition-all duration-300 ${isScrolled ? "bg-white shadow-md py-3" : "bg-transparent py-5"
        }`}>
        <div className="flex items-center justify-between px-6 lg:px-12 max-w-7xl mx-auto">

          {/* LOGO */}
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary text-white shadow-lg">
              <span className="material-symbols-outlined">shield_person</span>
            </div>
            <h1 className="text-2xl font-black tracking-tight text-secondary">ClaimMate</h1>
          </div>

          {/* DESKTOP NAVIGATION */}
          <nav className="hidden md:flex gap-10 items-center">
            <button onClick={() => scrollToSection('home')} className="text-sm font-bold text-gray-600 hover:text-primary transition-colors">Home</button>
            <button onClick={() => scrollToSection('services')} className="text-sm font-bold text-gray-600 hover:text-primary transition-colors">Services</button>
            <button onClick={() => scrollToSection('how-it-works')} className="text-sm font-bold text-gray-600 hover:text-primary transition-colors">How it works</button>
            <button onClick={() => scrollToSection('about')} className="text-sm font-bold text-gray-600 hover:text-primary transition-colors">About</button>
          </nav>

          {/* ACTIONS & HAMBURGER */}
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-4">
              {localStorage.getItem('token') ? (
                <button onClick={() => navigate('/user-dashboard')} className="px-6 py-2.5 rounded-full bg-secondary text-white text-sm font-bold shadow-lg active:scale-95">Dashboard</button>
              ) : (
                <>
                  <button onClick={() => navigate('/login')} className="text-sm font-bold text-gray-600 hover:text-primary px-4">Login</button>
                  <button onClick={() => navigate('/register')} className="h-11 px-8 rounded-full bg-primary text-white text-sm font-bold shadow-lg active:scale-95">Get Started</button>
                </>
              )}
            </div>

            {/* HAMBURGER ICON (Mobile Only) */}
            <button
              className="md:hidden flex items-center justify-center w-10 h-10 rounded-lg bg-gray-100 text-secondary"
              onClick={() => setIsOpen(!isOpen)}
            >
              <span className="material-symbols-outlined">{isOpen ? 'close' : 'menu'}</span>
            </button>
          </div>
        </div>

        {/* MOBILE OVERLAY MENU */}
        <div className={`fixed inset-0 z-40 bg-white transition-transform duration-300 transform ${isOpen ? "translate-x-0" : "translate-x-full"} md:hidden`}>
          <div className="flex flex-col items-center justify-center h-full gap-8 p-6">
            <button onClick={() => { scrollToSection('home'); setIsOpen(false); }} className="text-2xl font-bold text-secondary">Home</button>
            <button onClick={() => { scrollToSection('services'); setIsOpen(false); }} className="text-2xl font-bold text-secondary">Services</button>
            <button onClick={() => { scrollToSection('how-it-works'); setIsOpen(false); }} className="text-2xl font-bold text-secondary">How it works</button>
            <button onClick={() => { scrollToSection('about'); setIsOpen(false); }} className="text-2xl font-bold text-secondary">About</button>

            <hr className="w-full border-gray-100" />

            <div className="flex flex-col w-full gap-4">
              <button onClick={() => navigate('/login')} className="w-full py-4 rounded-2xl bg-gray-50 font-bold text-secondary">Login</button>
              <button onClick={() => navigate('/register')} className="w-full py-4 rounded-2xl bg-primary font-bold text-white shadow-lg">Get Started</button>
            </div>
          </div>
        </div>
      </header>
      {/* 2. HERO SECTION */}
      <section className="relative flex items-center justify-center px-4 py-20 md:py-28 overflow-hidden bg-background-light">
        <div className="absolute inset-0 z-0 pointer-events-none">
          <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] rounded-full bg-orange-100/40 blur-[100px]"></div>
          <div className="absolute bottom-[10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-blue-100/40 blur-[120px]"></div>
        </div>
        <div className="relative z-10 w-full max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center text-left">
            <div className="space-y-8 fade-in-up">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-gray-100 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wide">AI-Powered Claims Engine</span>
              </div>
              <h1 className="text-5xl md:text-6xl font-extrabold leading-tight tracking-tight text-secondary">
                Your Trusted Partner for <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-orange-400">Smart Insurance Claims</span>
              </h1>
              <p className="text-lg md:text-xl text-gray-500 max-w-lg leading-relaxed">
                Understand, file, and track your claims effortlessly. We use AI to simplify insurance for everyone, ensuring transparency and speed.
              </p>
              <div className="flex flex-col sm:flex-row items-start gap-4 pt-4">
                <button
                  onClick={handleClaimClick} // Use the helper
                  className="w-full sm:w-auto flex items-center justify-center gap-2 ..."
                >
                  <span className="material-symbols-outlined">assignment_add</span> File a Claim
                </button>
                <button onClick={() => navigate('/login')} className="w-full sm:w-auto flex items-center justify-center gap-2 h-14 px-8 rounded-full bg-white hover:bg-gray-50 border border-gray-200 text-secondary font-bold text-base transition-all">
                  <span className="material-symbols-outlined">login</span> Login
                </button>
              </div>
            </div>
            {/* Hero Image / Illustration Placeholder */}
            <div className="relative hidden lg:block fade-in-up mb-6">
              <div className="relative w-full aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-gray-50 flex items-center justify-center">
                <img
                  src={Img}
                  alt="Insurance Illustration"
                  className="w-full h-full object-cover backdrop-opacity-70"
                />

                {/* Floating Badge (Keep this as it is) */}
                <div className="absolute -bottom-6 -left-6 bg-white p-4 rounded-xl shadow-xl flex items-center gap-4 animate-bounce" style={{ animationDuration: '3s' }}>
                  <div className="w-12 h-12 rounded-full bg-green-50 flex items-center justify-center text-green-500">
                    <span className="material-symbols-outlined">check_circle</span>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-800 text-left">Claim Approved</p>
                    <p className="text-xs text-gray-500">Just now</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. SERVICES SECTION */}
      <section className="py-20 bg-background-off-white" id="services">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="mb-16 text-center">
            <span className="text-primary font-bold text-sm tracking-wide uppercase mb-2 block">What We Offer</span>
            <h2 className="text-3xl md:text-4xl font-bold text-secondary mb-4 text-center">Comprehensive Insurance Services</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <ServiceCard icon="folder_shared" title="Policy Management" desc="Centralize all your insurance documents in one vault." color="blue" />
            <ServiceCard icon="bolt" title="Smart Claims" desc="File claims in minutes with our guided wizard." color="orange" popular />
            <ServiceCard icon="psychology" title="AI Validation" desc="Instant pre-check against policy terms." color="purple" />
            <ServiceCard icon="replay" title="Re-Apply Assist" desc="AI helps you strengthen rejected claim appeals." color="teal" />
          </div>
        </div>
      </section>

      {/* 4. PROCESS SECTION */}
      <section className="py-20 md:py-28 bg-white" id="how-it-works">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="text-center mb-20">
            <span className="text-primary font-bold text-sm tracking-wide uppercase mb-2 block">Process</span>
            <h2 className="text-3xl md:text-4xl font-bold text-secondary text-center">How ClaimMate Works</h2>
          </div>
          <div className="relative grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
            <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-0.5 border-t-2 border-dashed border-gray-200"></div>
            <Step number="1" icon="upload_file" title="Upload & Analyze" desc="Upload docs, AI extracts data instantly." bgColor="bg-primary" />
            <Step number="2" icon="memory" title="AI Processing" desc="Engine validates coverage and fraud risks." bgColor="bg-blue-500" />
            <Step number="3" icon="check_circle" title="Instant Settlement" desc="Payouts are fast-tracked to the insurer." bgColor="bg-green-500" />
          </div>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section id="about" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-16 items-center">

            {/* LEFT – IMAGE */}
            <div className="relative flex justify-center">
              <div className="w-full max-w-sm">
                <div className="w-full max-w-sm h-80 rounded-[3rem] bg-orange-100 overflow-hidden shadow-2xl 
                rotate-3 hover:rotate-0 transition-transform duration-500">

                  <img
                    src={ABTIMG}
                    alt="About ClaimMate"
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* FLOATING STAT */}
                <div className="absolute -bottom-5 -right-5 bg-slate-900 text-white p-6 rounded-2xl shadow-xl">
                  <p className="text-3xl font-black text-orange-500">99%</p>
                  <p className="text-[10px] uppercase tracking-widest font-bold opacity-70">
                    Accuracy Rate
                  </p>
                </div>
              </div>
            </div>

            {/* RIGHT – CONTENT */}
            <div className="space-y-6">
              <h2 className="text-orange-500 font-black uppercase tracking-widest text-sm">
                About Us
              </h2>

              <h3 className="text-4xl font-black text-slate-900 leading-tight">
                Empowering Policyholders with AI Transparency.
              </h3>

              <p className="text-lg text-slate-500 font-medium leading-relaxed">
                ClaimMate was built to eliminate delays in insurance settlements.
                By combining
                <span className="text-slate-900 font-bold"> Cloudinary storage</span>
                {" "}for secure documents and
                <span className="text-slate-900 font-bold"> AI-driven extraction</span>,
                we ensure your claims are accurate before reaching the insurer.
              </p>

              {/* STATS */}
              <div className="flex gap-6 pt-4 items-center">
                <div className="text-center">
                  <p className="text-2xl font-bold text-slate-900">5k+</p>
                  <p className="text-xs text-slate-500 font-bold uppercase">Users</p>
                </div>

                <div className="w-px h-10 bg-slate-200"></div>

                <div className="text-center">
                  <p className="text-2xl font-bold text-slate-900">₹2Cr+</p>
                  <p className="text-xs text-slate-500 font-bold uppercase">
                    Settled
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>


      {/* 5. VIDEO SECTION (INSURANCE SIMPLIFIED) */}
      <section className="py-20 bg-slate-900 text-white rounded-t-[3rem] mt-8 relative">
        <div className="absolute top-[-30px] left-1/2 transform -translate-x-1/2 w-16 h-2 bg-primary rounded-full"></div>
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="flex flex-col md:flex-row items-end justify-between mb-12 gap-4 text-left">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Insurance Simplified</h2>
              <p className="text-gray-400 text-lg">Master your insurance with our quick educational guides.</p>
            </div>
            <button className="flex items-center gap-2 text-primary hover:text-white font-medium text-sm px-4 py-2 rounded-full border border-primary/30 hover:bg-primary transition-all">
              View all videos <span className="material-symbols-outlined text-lg">arrow_forward</span>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <VideoCard thumbnail="https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=800" title="How to File a Claim" duration="02:14" desc="Step-by-step guide to filing." />
            <VideoCard thumbnail="https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800" title="Understanding Deductibles" duration="01:45" desc="What you pay before insurance." />
            <VideoCard thumbnail="https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800" title="ClaimMate AI Demo" duration="03:20" desc="Validation engine in action." />
          </div>
        </div>
      </section>


      {/* 6. FOOTER */}
      <footer className="bg-white border-t border-gray-100 pt-20 pb-10 text-left">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
            <div className="space-y-6">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-orange-50 text-primary flex items-center justify-center">
                  <span className="material-symbols-outlined">shield_person</span>
                </div>
                <span className="text-xl font-bold">ClaimMate</span>
              </div>
              <p className="text-sm text-gray-500">Empowering policyholders with AI-driven speed.</p>
            </div>
            <div>
              <h4 className="font-bold mb-6">Quick Links</h4>
              <ul className="text-sm text-gray-500 space-y-4">
                <li className="hover:text-primary cursor-pointer">File a Claim</li>
                <li className="hover:text-primary cursor-pointer">Track Status</li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-6">Company</h4>
              <ul className="text-sm text-gray-500 space-y-4">
                <li className="hover:text-primary cursor-pointer">About Us</li>
                <li className="hover:text-primary cursor-pointer">Careers</li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-6">Secure Portals</h4>
              <div className="space-y-3">
                <button onClick={() => navigate('/login')} className="w-full flex justify-between p-3 rounded-lg bg-gray-50 border hover:border-primary/30 transition-all text-sm font-semibold">
                  User Login <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </button>
              </div>
            </div>
          </div>
          <div className="border-t pt-8 flex justify-between text-xs text-gray-400">
            <p>© 2025 ClaimMate Inc. All rights reserved.</p>
            <div className="flex gap-4"><span>Privacy</span><span>Terms</span></div>
          </div>
        </div>
      </footer>
    </div>
  );
};

// --- Reusable Internal Components ---

const ServiceCard = ({ icon, title, desc, color, popular }) => (
  <div className={`group p-8 rounded-2xl bg-white border ${popular ? 'border-primary/20' : 'border-gray-100'} shadow-soft hover:shadow-card transition-all relative text-left`}>
    {popular && <div className="absolute top-0 right-0 bg-primary/10 px-3 py-1 rounded-bl-xl text-[10px] font-bold text-primary">Popular</div>}
    <div className={`w-14 h-14 rounded-xl flex items-center justify-center mb-6 bg-${color}-50 text-${color}-600`}>
      <span className="material-symbols-outlined text-3xl">{icon}</span>
    </div>
    <h3 className="text-xl font-bold text-secondary mb-3">{title}</h3>
    <p className="text-sm text-gray-500">{desc}</p>
  </div>
);

const Step = ({ number, icon, title, desc, bgColor }) => (
  <div className="relative z-10 flex flex-col items-center">
    <div className={`w-16 h-16 rounded-full ${bgColor} flex items-center justify-center text-white mb-6 shadow-lg`}>
      <span className="material-symbols-outlined text-3xl">{icon}</span>
    </div>
    <h3 className="text-xl font-bold mb-2">{number}. {title}</h3>
    <p className="text-sm text-gray-500 max-w-xs">{desc}</p>
  </div>
);

const VideoCard = ({ thumbnail, title, duration, desc }) => (
  <div className="group cursor-pointer">
    <div className="relative overflow-hidden rounded-2xl bg-gray-800 aspect-video mb-5 shadow-lg border border-gray-700/50">
      <div className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110 opacity-70" style={{ backgroundImage: `url(${thumbnail})` }}></div>
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-14 h-14 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 group-hover:bg-primary group-hover:scale-110 transition-all">
          <span className="material-symbols-outlined text-white text-3xl fill-current">play_arrow</span>
        </div>
      </div>
      <div className="absolute bottom-4 right-4 px-2 py-1 bg-black/70 rounded text-xs text-white">{duration}</div>
    </div>
    <h3 className="text-lg font-bold group-hover:text-primary transition-colors text-left">{title}</h3>
    <p className="text-sm text-gray-400 text-left">{desc}</p>
  </div>
);

export default Landing;