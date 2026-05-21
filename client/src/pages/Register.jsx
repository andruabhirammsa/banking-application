import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { User, Shield, Lock, CheckCircle, ChevronRight, ChevronLeft } from 'lucide-react';
import api from '../utils/api';
import logo from '../assets/logo.png';
import toast from 'react-hot-toast';

const steps = [
    { id: 1, title: 'Personal Info', icon: <User size={18} />, desc: 'Name, Age, DOB & Family' },
    { id: 2, title: 'Identity & Contact', icon: <Shield size={18} />, desc: 'Mobile, Aadhaar, PAN & Address' },
    { id: 3, title: 'Account Setup', icon: <Lock size={18} />, desc: 'Email, Password & Confirm' },
];

const inp = "w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:outline-none bg-gray-50 text-sm";
const label = "block text-sm font-medium text-gray-700 mb-1";

const Register = () => {
    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState(1);
    const [formData, setFormData] = useState({
        // Step 1
        fullName: '', age: '', dob: '', fatherName: '', motherName: '', occupation: '',
        // Step 2
        phone: '', aadhaar: '', pan: '', address: '',
        // Step 3
        email: '', password: '', confirmPassword: '',
    });
    const [submitting, setSubmitting] = useState(false);

    const set = (field) => (e) => setFormData({ ...formData, [field]: e.target.value });

    const validateStep = () => {
        if (currentStep === 1) {
            if (!formData.fullName || !formData.age || !formData.dob || !formData.occupation) {
                toast.error('Please fill all required fields.');
                return false;
            }
        }
        if (currentStep === 2) {
            if (!formData.phone || !formData.aadhaar || !formData.pan || !formData.address) {
                toast.error('Please fill all required fields.');
                return false;
            }
            if (formData.aadhaar.length !== 12) {
                toast.error('Aadhaar must be 12 digits.');
                return false;
            }
            if (formData.pan.length !== 10) {
                toast.error('PAN must be 10 characters.');
                return false;
            }
        }
        if (currentStep === 3) {
            if (!formData.email || !formData.password) {
                toast.error('Please fill all required fields.');
                return false;
            }
            if (formData.password !== formData.confirmPassword) {
                toast.error('Passwords do not match.');
                return false;
            }
            if (formData.password.length < 6) {
                toast.error('Password must be at least 6 characters.');
                return false;
            }
        }
        return true;
    };

    const next = () => { if (validateStep()) setCurrentStep(s => s + 1); };
    const prev = () => { setCurrentStep(s => s - 1); };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateStep()) return;
        setSubmitting(true);
        try {
            await api.post('/auth/register', {
                fullName: formData.fullName,
                email: formData.email,
                phone: formData.phone,
                aadhaar: formData.aadhaar,
                pan: formData.pan,
                address: formData.address,
                password: formData.password,
                age: parseInt(formData.age),
                dob: formData.dob,
                fatherName: formData.fatherName,
                motherName: formData.motherName,
                occupation: formData.occupation,
            });
            toast.success('Account created successfully! Redirecting to login...');
            setTimeout(() => navigate('/login'), 2500);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Registration failed. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen flex">
            {/* Left Panel — Background Image */}
            <div
                className="hidden lg:flex flex-col justify-between w-2/5 relative"
                style={{ backgroundImage: "url('/crops-bg.png')", backgroundSize: 'cover', backgroundPosition: 'center' }}
            >
                <div className="absolute inset-0 bg-gradient-to-br from-green-900/85 to-blue-900/70" />
                <div className="relative z-10 p-10">
                    <Link to="/" className="inline-flex items-center gap-2 text-white font-bold text-2xl">
                        <img src={logo} alt="Kisan Bank Logo" className="h-10 w-auto" /> Kisan Bank
                    </Link>
                </div>

                {/* Step indicators on left panel */}
                <div className="relative z-10 px-10 pb-16">
                    <h2 className="text-3xl font-extrabold text-white mb-2">Open Your Account</h2>
                    <p className="text-green-200 text-sm mb-8">Complete 3 simple steps to get started</p>
                    <div className="space-y-5">
                        {steps.map(step => (
                            <div key={step.id} className={`flex items-center gap-4 p-3 rounded-xl transition-all ${currentStep === step.id ? 'bg-white/20 backdrop-blur' : currentStep > step.id ? 'opacity-70' : 'opacity-40'}`}>
                                <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 ${currentStep > step.id ? 'bg-green-400 text-white' : currentStep === step.id ? 'bg-white text-primary' : 'bg-white/30 text-white'}`}>
                                    {currentStep > step.id ? <CheckCircle size={18} /> : step.id}
                                </div>
                                <div>
                                    <p className="text-white font-semibold text-sm">{step.title}</p>
                                    <p className="text-green-200 text-xs">{step.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Right Panel — Form */}
            <div className="flex-1 flex items-center justify-center p-6 bg-gray-50 overflow-y-auto">
                <div className="w-full max-w-xl">
                    {/* Mobile logo */}
                    <div className="text-center mb-4 lg:hidden">
                        <Link to="/" className="inline-flex items-center gap-2 text-primary font-bold text-xl">
                            <img src={logo} alt="Kisan Bank Logo" className="h-8 w-auto" /> Kisan Bank
                        </Link>
                    </div>

                    {/* Progress bar */}
                    <div className="mb-6">
                        <div className="flex justify-between items-center mb-2">
                            <h1 className="text-2xl font-extrabold text-gray-800">{steps[currentStep - 1].title}</h1>
                            <span className="text-sm text-gray-400 font-medium">Step {currentStep} of 3</span>
                        </div>
                        <div className="h-2 bg-gray-200 rounded-full">
                            <div
                                className="h-2 bg-primary rounded-full transition-all duration-500"
                                style={{ width: `${(currentStep / 3) * 100}%` }}
                            />
                        </div>
                        <p className="text-gray-500 text-sm mt-1">{steps[currentStep - 1].desc}</p>
                    </div>

                    <div className="bg-white rounded-2xl shadow-lg p-8">

                        <form onSubmit={handleSubmit}>
                            {/* STEP 1 — Personal Info */}
                            {currentStep === 1 && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="md:col-span-2">
                                        <label className={label}>Full Name *</label>
                                        <input type="text" required value={formData.fullName} onChange={set('fullName')} className={inp} placeholder="As per Aadhaar card" />
                                    </div>
                                    <div>
                                        <label className={label}>Age *</label>
                                        <input type="number" required min="18" max="100" value={formData.age} onChange={set('age')} className={inp} placeholder="e.g. 35" />
                                    </div>
                                    <div>
                                        <label className={label}>Date of Birth *</label>
                                        <input type="date" required value={formData.dob} onChange={set('dob')} className={inp} />
                                    </div>
                                    <div>
                                        <label className={label}>Father's Name</label>
                                        <input type="text" value={formData.fatherName} onChange={set('fatherName')} className={inp} placeholder="Father's full name" />
                                    </div>
                                    <div>
                                        <label className={label}>Mother's Name</label>
                                        <input type="text" value={formData.motherName} onChange={set('motherName')} className={inp} placeholder="Mother's full name" />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className={label}>Occupation *</label>
                                        <select required value={formData.occupation} onChange={set('occupation')} className={inp + " bg-white"}>
                                            <option value="">Select occupation</option>
                                            <option>Farmer</option>
                                            <option>Agriculture</option>
                                            <option>Business</option>
                                            <option>Government Employee</option>
                                            <option>Private Employee</option>
                                            <option>Self Employed</option>
                                            <option>Other</option>
                                        </select>
                                    </div>
                                </div>
                            )}

                            {/* STEP 2 — Identity & Contact */}
                            {currentStep === 2 && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className={label}>Mobile Number *</label>
                                        <input type="tel" required value={formData.phone} onChange={set('phone')} className={inp} placeholder="10-digit mobile" maxLength={10} />
                                    </div>
                                    <div>
                                        <label className={label}>Aadhaar Number *</label>
                                        <input type="text" required value={formData.aadhaar} onChange={set('aadhaar')} className={inp} placeholder="12-digit Aadhaar" maxLength={12} />
                                    </div>
                                    <div>
                                        <label className={label}>PAN Number *</label>
                                        <input type="text" required value={formData.pan} onChange={set('pan')} className={inp} placeholder="ABCDE1234F" maxLength={10} />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className={label}>Address *</label>
                                        <textarea required value={formData.address} onChange={set('address')} className={inp + " h-24 resize-none"} placeholder="Village, District, State, PIN Code" />
                                    </div>
                                </div>
                            )}

                            {/* STEP 3 — Account Setup */}
                            {currentStep === 3 && (
                                <div className="space-y-4">
                                    <div>
                                        <label className={label}>Email Address *</label>
                                        <input type="email" required value={formData.email} onChange={set('email')} className={inp} placeholder="your@email.com" />
                                    </div>
                                    <div>
                                        <label className={label}>Password *</label>
                                        <input type="password" required value={formData.password} onChange={set('password')} className={inp} placeholder="Min. 6 characters" />
                                    </div>
                                    <div>
                                        <label className={label}>Confirm Password *</label>
                                        <input type="password" required value={formData.confirmPassword} onChange={set('confirmPassword')} className={inp} placeholder="Re-enter password" />
                                    </div>
                                    {/* Summary */}
                                    <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-sm text-gray-600 mt-2">
                                        <p className="font-semibold text-green-700 mb-2">📋 Review your details</p>
                                        <div className="grid grid-cols-2 gap-1">
                                            <span className="text-gray-500">Name:</span><span className="font-medium">{formData.fullName}</span>
                                            <span className="text-gray-500">Mobile:</span><span className="font-medium">{formData.phone}</span>
                                            <span className="text-gray-500">Occupation:</span><span className="font-medium">{formData.occupation}</span>
                                            <span className="text-gray-500">PAN:</span><span className="font-medium">{formData.pan}</span>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Navigation Buttons */}
                            <div className={`flex gap-3 mt-6 ${currentStep > 1 ? 'justify-between' : 'justify-end'}`}>
                                {currentStep > 1 && (
                                    <button type="button" onClick={prev} className="flex items-center gap-2 px-5 py-3 border-2 border-gray-200 rounded-xl text-gray-600 hover:bg-gray-100 font-medium transition">
                                        <ChevronLeft size={18} /> Back
                                    </button>
                                )}
                                {currentStep < 3 ? (
                                    <button type="button" onClick={next} className="btn-primary flex items-center gap-2 px-6 py-3 rounded-xl">
                                        Next <ChevronRight size={18} />
                                    </button>
                                ) : (
                                    <button type="submit" disabled={submitting} className={`btn-primary flex items-center gap-2 px-6 py-3 rounded-xl ${submitting ? 'opacity-60 cursor-not-allowed' : ''}`}>
                                        {submitting ? 'Creating Account...' : '🎉 Create Account'}
                                    </button>
                                )}
                            </div>
                        </form>

                        <p className="mt-5 text-center text-sm text-gray-500">
                            Already have an account?{' '}
                            <Link to="/login" className="text-primary font-bold hover:underline">Login Here</Link>
                        </p>
                    </div>
                    <p className="text-center text-xs text-gray-400 mt-5">© 2026 Kisan Bank. Serving farmers across India.</p>
                </div>
            </div>
        </div>
    );
};

export default Register;
