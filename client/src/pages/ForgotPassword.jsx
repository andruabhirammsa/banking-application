import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Calendar, Lock, CheckCircle, ChevronRight, ChevronLeft, KeyRound, Smartphone } from 'lucide-react';
import api from '../utils/api';
import logo from '../assets/logo.png';

const steps = [
    { id: 1, title: 'Find Account', desc: 'Enter your registered email' },
    { id: 2, title: 'Verify Identity', desc: 'Enter your Date of Birth' },
    { id: 3, title: 'OTP Verification', desc: 'Enter secure code' },
    { id: 4, title: 'Reset Password', desc: 'Set a new password' },
];

const inp = "w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:outline-none bg-gray-50 text-sm";
const lbl = "block text-sm font-medium text-gray-700 mb-1";

const ForgotPassword = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [email, setEmail] = useState('');
    const [dob, setDob] = useState('');
    const [otp, setOtp] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [done, setDone] = useState(false);

    // Step 1 — verify email exists
    const handleFindAccount = async (e) => {
        e.preventDefault();
        setError(''); setLoading(true);
        try {
            await api.post('/auth/forgot-check-email', { email });
            setStep(2);
        } catch (err) {
            setError(err.response?.data?.message || 'Email not found. Please check and try again.');
        } finally { setLoading(false); }
    };

    // Step 2 — verify DOB against customers_information
    const handleVerifyDob = async (e) => {
        e.preventDefault();
        setError(''); setLoading(true);
        try {
            await api.post('/auth/forgot-verify-dob', { email, dob });
            setStep(3);
        } catch (err) {
            setError(err.response?.data?.message || 'Date of Birth does not match. Please try again.');
        } finally { setLoading(false); }
    };

    // Step 3 — verify OTP
    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        setError(''); setLoading(true);
        try {
            await api.post('/auth/forgot-verify-otp', { email, otp });
            setStep(4);
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid OTP. Please try again.');
        } finally { setLoading(false); }
    };

    // Step 4 — reset password
    const handleResetPassword = async (e) => {
        e.preventDefault();
        setError('');
        if (password !== confirmPassword) return setError('Passwords do not match.');
        if (password.length < 6) return setError('Password must be at least 6 characters.');
        setLoading(true);
        try {
            await api.post('/auth/reset-password', { email, dob, password });
            setDone(true);
            setTimeout(() => navigate('/login'), 3000);
        } catch (err) {
            setError(err.response?.data?.message || 'Password reset failed. Please try again.');
        } finally { setLoading(false); }
    };

    return (
        <div className="min-h-screen flex">
            {/* Left Panel */}
            <div
                className="hidden lg:flex flex-col justify-between w-2/5 relative"
                style={{ backgroundImage: "url('/farmers-hero.png')", backgroundSize: 'cover', backgroundPosition: 'center' }}
            >
                <div className="absolute inset-0 bg-gradient-to-br from-blue-900/88 to-green-900/65" />
                <div className="relative z-10 p-10">
                    <Link to="/" className="inline-flex items-center gap-2 text-white font-bold text-2xl">
                        <img src={logo} alt="Kisan Bank Logo" className="h-10 w-auto" /> Kisan Bank
                    </Link>
                </div>
                <div className="relative z-10 px-10 pb-16">
                    <KeyRound size={48} className="text-green-400 mb-4" />
                    <h2 className="text-3xl font-extrabold text-white mb-3">Reset Your<br />Password</h2>
                    <p className="text-blue-100 mb-8 text-sm">Verify your identity securely to reset your password and access your account.</p>
                    <div className="space-y-4">
                        {steps.map(s => (
                            <div key={s.id} className={`flex items-center gap-3 p-3 rounded-xl transition-all ${step === s.id ? 'bg-white/20' : step > s.id ? 'opacity-70' : 'opacity-35'}`}>
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 ${step > s.id ? 'bg-green-400 text-white' : step === s.id ? 'bg-white text-primary' : 'bg-white/30 text-white'}`}>
                                    {step > s.id ? <CheckCircle size={16} /> : s.id}
                                </div>
                                <div>
                                    <p className="text-white font-semibold text-sm">{s.title}</p>
                                    <p className="text-blue-200 text-xs">{s.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Right Panel */}
            <div className="flex-1 flex items-center justify-center p-8 bg-gray-50">
                <div className="w-full max-w-md">
                    <div className="lg:hidden text-center mb-6">
                        <Link to="/" className="inline-flex items-center gap-2 text-primary font-bold text-xl">
                            <img src={logo} alt="Kisan Bank Logo" className="h-8 w-auto" /> Kisan Bank
                        </Link>
                    </div>

                    {/* Progress */}
                    <div className="mb-6">
                        <div className="flex justify-between items-center mb-2">
                            <h1 className="text-2xl font-extrabold text-gray-800">{steps[step - 1].title}</h1>
                            <span className="text-sm text-gray-400">Step {step} of 4</span>
                        </div>
                        <div className="h-2 bg-gray-200 rounded-full">
                            <div className="h-2 bg-primary rounded-full transition-all duration-500" style={{ width: `${(step / 4) * 100}%` }} />
                        </div>
                        <p className="text-gray-500 text-sm mt-1">{steps[step - 1].desc}</p>
                    </div>

                    <div className="bg-white rounded-2xl shadow-lg p-8">
                        {/* SUCCESS */}
                        {done ? (
                            <div className="text-center py-6">
                                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <CheckCircle size={36} className="text-green-500" />
                                </div>
                                <h2 className="text-xl font-bold text-gray-800 mb-2">Password Reset!</h2>
                                <p className="text-gray-500 text-sm">Your password has been updated successfully.<br />Redirecting to login...</p>
                            </div>
                        ) : (
                            <>
                                {error && <div className="text-red-600 bg-red-50 border border-red-200 p-3 rounded-lg mb-5 text-sm">{error}</div>}

                                {/* STEP 1 */}
                                {step === 1 && (
                                    <form onSubmit={handleFindAccount} className="space-y-4">
                                        <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-xl mb-4">
                                            <Mail size={20} className="text-primary flex-shrink-0" />
                                            <p className="text-sm text-gray-600">Enter the email registered with your Kisan Bank account.</p>
                                        </div>
                                        <div>
                                            <label className={lbl}>Registered Email Address *</label>
                                            <input type="email" required value={email} onChange={e => setEmail(e.target.value)} className={inp} placeholder="your@email.com" />
                                        </div>
                                        <button type="submit" disabled={loading} className="btn-primary w-full py-3 rounded-xl flex items-center justify-center gap-2">
                                            {loading ? 'Checking...' : <> Find Account <ChevronRight size={18} /></>}
                                        </button>
                                    </form>
                                )}

                                {/* STEP 2 */}
                                {step === 2 && (
                                    <form onSubmit={handleVerifyDob} className="space-y-4">
                                        <div className="flex items-center gap-3 p-4 bg-yellow-50 rounded-xl mb-4">
                                            <Calendar size={20} className="text-yellow-600 flex-shrink-0" />
                                            <p className="text-sm text-gray-600">Enter your <strong>Date of Birth</strong> to verify your identity. It must match your account records.</p>
                                        </div>
                                        <div>
                                            <label className={lbl}>Date of Birth *</label>
                                            <input type="date" required value={dob} onChange={e => setDob(e.target.value)} className={inp} />
                                        </div>
                                        <div className="flex gap-3">
                                            <button type="button" onClick={() => { setStep(1); setError(''); }} className="flex items-center gap-1 px-5 py-3 border-2 border-gray-200 rounded-xl text-gray-500 hover:bg-gray-50 font-medium text-sm">
                                                <ChevronLeft size={16} /> Back
                                            </button>
                                            <button type="submit" disabled={loading} className="btn-primary flex-1 py-3 rounded-xl flex items-center justify-center gap-2">
                                                {loading ? 'Verifying...' : <> Verify DOB <ChevronRight size={18} /></>}
                                            </button>
                                        </div>
                                    </form>
                                )}

                                {/* STEP 3 - OTP Verification */}
                                {step === 3 && (
                                    <form onSubmit={handleVerifyOtp} className="space-y-4">
                                        <div className="flex items-center gap-3 p-4 bg-primary/5 rounded-xl mb-4 border border-primary/10">
                                            <Smartphone size={20} className="text-primary flex-shrink-0" />
                                            <div>
                                                <p className="text-sm text-gray-600 font-medium text-center">We've sent a verification code to</p>
                                                <p className="text-sm font-bold text-primary text-center mt-1">{email}</p>
                                            </div>
                                        </div>
                                        <div>
                                            <label className={lbl}>Enter 6-digit OTP *</label>
                                            <input type="text" required maxLength={6} value={otp} onChange={e => setOtp(e.target.value)} className={`${inp} text-center text-xl tracking-widest`} placeholder="000000" />
                                        </div>
                                        <div className="flex gap-3">
                                            <button type="button" onClick={() => { setStep(2); setError(''); }} className="flex items-center gap-1 px-5 py-3 border-2 border-gray-200 rounded-xl text-gray-500 hover:bg-gray-50 font-medium text-sm">
                                                <ChevronLeft size={16} /> Back
                                            </button>
                                            <button type="submit" disabled={loading} className="btn-primary flex-1 py-3 rounded-xl flex items-center justify-center gap-2">
                                                {loading ? 'Checking...' : <> Verify OTP <ChevronRight size={18} /></>}
                                            </button>
                                        </div>
                                    </form>
                                )}

                                {/* STEP 4 */}
                                {step === 4 && (
                                    <form onSubmit={handleResetPassword} className="space-y-4">
                                        <div className="flex items-center gap-3 p-4 bg-green-50 rounded-xl mb-4">
                                            <CheckCircle size={20} className="text-green-600 flex-shrink-0" />
                                            <p className="text-sm text-green-700">Identity verified! Set your new password below.</p>
                                        </div>
                                        <div>
                                            <label className={lbl}>New Password *</label>
                                            <input type="password" required value={password} onChange={e => setPassword(e.target.value)} className={inp} placeholder="Min. 6 characters" />
                                        </div>
                                        <div>
                                            <label className={lbl}>Confirm New Password *</label>
                                            <input type="password" required value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className={inp} placeholder="Re-enter new password" />
                                        </div>
                                        <button type="submit" disabled={loading} className="btn-primary w-full py-3 rounded-xl flex items-center justify-center gap-2">
                                            {loading ? 'Resetting...' : '🔒 Reset Password'}
                                        </button>
                                    </form>
                                )}
                            </>
                        )}

                        <p className="mt-5 text-center text-sm text-gray-500">
                            Remember your password?{' '}
                            <Link to="/login" className="text-primary font-bold hover:underline">Login Here</Link>
                        </p>
                    </div>
                    <p className="text-center text-xs text-gray-400 mt-5">© 2026 Kisan Bank. Serving farmers across India.</p>
                </div>
            </div>
        </div>
    );
};

export default ForgotPassword;
