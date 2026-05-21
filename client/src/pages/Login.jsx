import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { Sprout, ShieldCheck, Banknote, RefreshCw } from 'lucide-react';
import logo from '../assets/logo.png';
import toast from 'react-hot-toast';

const Login = () => {
    const { login, verifyLoginOtp, requestOtpLogin } = useAuth();
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [otp, setOtp] = useState('');
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [resendCooldown, setResendCooldown] = useState(0);
    const [isResending, setIsResending] = useState(false);
    const cooldownRef = useRef(null);

    // Start cooldown timer when entering OTP step
    useEffect(() => {
        if (step === 2) {
            setResendCooldown(60);
        }
        return () => { if (cooldownRef.current) clearInterval(cooldownRef.current); };
    }, [step]);

    // Countdown effect
    useEffect(() => {
        if (resendCooldown > 0) {
            cooldownRef.current = setInterval(() => {
                setResendCooldown(prev => {
                    if (prev <= 1) { clearInterval(cooldownRef.current); return 0; }
                    return prev - 1;
                });
            }, 1000);
            return () => clearInterval(cooldownRef.current);
        }
    }, [resendCooldown]);

    const handleResendOtp = async () => {
        if (resendCooldown > 0 || isResending) return;
        setIsResending(true);
        try {
            await requestOtpLogin(formData.email);
            toast.success('New OTP sent! Check your email (including spam folder).');
            setResendCooldown(60);
            setOtp('');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to resend OTP. Try again.');
        } finally {
            setIsResending(false);
        }
    };

    const handleAuthSubmit = async (e) => {
        e.preventDefault();

        if (step === 1) {
            if (!formData.email || !formData.password) {
                toast.error('Please enter both email and password');
                return;
            }
            try {
                const data = await login(formData.email, formData.password);
                if (data?.message === 'OTP_REQUIRED') {
                    toast.success('Login verified! OTP sent to your email.');
                    setStep(2);
                } else {
                    // Fallback successfully logged in
                    toast.success('Logged in successfully!');
                    if (data.user?.role === 'admin') navigate('/admin');
                    else navigate('/dashboard');
                }
            } catch (err) {
                if (err.message === 'Network Error' || !err.response) {
                    toast.error('Network Error: Please ensure the backend server is running on port 5000.');
                } else {
                    toast.error(err.response?.data?.message || 'Login failed');
                }
            }
        } else {
            if (!otp || otp.length < 6) {
                toast.error('Please enter the 6-digit OTP sent to your email');
                return;
            }
            try {
                const data = await verifyLoginOtp(formData.email, otp);
                toast.success('Verified and logged in successfully!');
                if (data.user?.role === 'admin') navigate('/admin');
                else navigate('/dashboard');
            } catch (err) {
                toast.error(err.response?.data?.message || 'Verification failed');
            }
        }
    };

    return (
        <div className="min-h-screen flex">
            {/* Left — Background Image Panel */}
            <div
                className="hidden lg:flex flex-col justify-between w-1/2 relative"
                style={{
                    backgroundImage: "url('/farmers-hero.png')",
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                }}
            >
                {/* Dark overlay */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-900/85 to-green-900/60" />

                {/* Logo */}
                <div className="relative z-10 p-10">
                    <Link to="/" className="inline-flex items-center gap-2 text-white font-bold text-2xl">
                        <img src={logo} alt="Kisan Bank Logo" className="h-10 w-auto" /> Kisan Bank
                    </Link>
                </div>

                {/* Center content */}
                <div className="relative z-10 px-10 pb-16">
                    <h2 className="text-4xl font-extrabold text-white leading-tight mb-4">
                        Banking Designed<br />for <span className="text-green-400">Indian Farmers</span>
                    </h2>
                    <p className="text-blue-100 mb-8 text-lg">Secure, fast, and accessible financial services for every village.</p>
                    <div className="space-y-4">
                        {[
                            { icon: <Sprout size={18} />, text: 'Crop & Agricultural Loans at 4%' },
                            { icon: <ShieldCheck size={18} />, text: 'Bank-grade Security' },
                            { icon: <Banknote size={18} />, text: 'Instant Fund Transfers' },
                        ].map((item, i) => (
                            <div key={i} className="flex items-center gap-3 text-white">
                                <span className="text-green-400">{item.icon}</span>
                                <span className="text-sm">{item.text}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Right — Login Form Panel */}
            <div className="flex-1 flex items-center justify-center p-8 bg-gray-50">
                <div className="w-full max-w-md">
                    {/* Mobile logo */}
                    <div className="text-center mb-8 lg:hidden">
                        <Link to="/" className="inline-flex items-center gap-2 text-primary font-bold text-2xl">
                            <img src={logo} alt="Kisan Bank Logo" className="h-8 w-auto" /> Kisan Bank
                        </Link>
                    </div>

                    <div className="mb-8">
                        <h1 className="text-3xl font-extrabold text-gray-800">Welcome back</h1>
                        <p className="text-gray-500 mt-1">Sign in to your Kisan Bank account</p>
                    </div>

                    <div className="bg-white rounded-2xl shadow-lg p-8">
                        <form onSubmit={handleAuthSubmit} className="space-y-5">
                            {step === 1 ? (
                                <>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                                        <input
                                            type="email"
                                            required
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:outline-none bg-gray-50"
                                            placeholder="your@email.com"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                                        <input
                                            type="password"
                                            required
                                            value={formData.password}
                                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                            className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:outline-none bg-gray-50"
                                            placeholder="••••••••"
                                        />
                                    </div>
                                    <button className="btn-primary w-full py-3 text-base rounded-xl mt-2">
                                        Continue
                                    </button>

                                    <div className="flex flex-col items-center mt-4 gap-3">
                                        <Link to="/forgot-password" className="text-sm text-gray-500 hover:text-primary hover:underline">
                                            Forgot Password?
                                        </Link>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="mb-4 text-center">
                                        <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                            <ShieldCheck size={32} className="text-green-500" />
                                        </div>
                                        <h3 className="font-bold text-gray-800 text-lg">Two-Factor Authentication</h3>
                                        <p className="text-xs text-gray-500 mt-1">
                                            We've sent a 6-digit verification code to <br />
                                            <strong className="text-gray-700">{formData.email}</strong>
                                        </p>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Enter Verification Code</label>
                                        <input
                                            type="text"
                                            required
                                            maxLength="6"
                                            value={otp}
                                            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                                            className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:outline-none bg-gray-50 text-center text-2xl tracking-widest font-mono font-bold"
                                            placeholder="000000"
                                        />
                                    </div>

                                    {/* Resend OTP + Spam Hint */}
                                    <div className="text-center space-y-2 mt-2">
                                        <button
                                            type="button"
                                            onClick={handleResendOtp}
                                            disabled={resendCooldown > 0 || isResending}
                                            className={`inline-flex items-center gap-1.5 text-sm font-semibold transition ${resendCooldown > 0 || isResending ? 'text-gray-400 cursor-not-allowed' : 'text-primary hover:text-blue-700 hover:underline cursor-pointer'}`}
                                        >
                                            <RefreshCw size={14} className={isResending ? 'animate-spin' : ''} />
                                            {isResending
                                                ? 'Sending...'
                                                : resendCooldown > 0
                                                    ? `Resend OTP in ${resendCooldown}s`
                                                    : 'Resend OTP'}
                                        </button>
                                        <p className="text-[11px] text-gray-400">
                                            Didn't receive it? Check your <strong className="text-gray-500">Spam / Junk</strong> folder.
                                        </p>
                                    </div>

                                    <div className="flex gap-3 mt-4">
                                        <button type="button" onClick={() => { setStep(1); setResendCooldown(0); }} className="w-1/3 py-3 rounded-xl border border-gray-200 text-gray-600 font-semibold hover:bg-gray-50 transition">
                                            Back
                                        </button>
                                        <button type="submit" className="btn-primary flex-1 py-3 text-base rounded-xl">
                                            Verify & Login
                                        </button>
                                    </div>
                                </>
                            )}
                        </form>
                        <p className="mt-6 text-center text-sm text-gray-500">
                            Don't have an account?{' '}
                            <Link to="/register" className="text-primary font-bold hover:underline">Register Now</Link>
                        </p>
                    </div>

                    <p className="text-center text-xs text-gray-400 mt-6">
                        © 2026 Kisan Bank. Serving farmers across India.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;

