import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sprout, Truck, Coins, ChevronDown, CheckCircle, ArrowLeft, Send } from 'lucide-react';
import api from '../utils/api';
import logo from '../assets/logo.png';

const loans = [
    {
        id: 'crop',
        icon: <Sprout className="w-10 h-10 text-green-500" />,
        bg: 'bg-green-50',
        border: 'border-green-200',
        title: 'Crop Loan',
        rate: '4%',
        rateLabel: 'per annum',
        maxAmount: '₹5,00,000',
        tenure: 'Up to 12 months',
        features: ['No collateral up to ₹1.6L', 'Aligned with crop seasons', 'PM Kisan linked', 'Insurance coverage'],
        color: 'text-green-600',
        badge: 'bg-green-100 text-green-700',
    },
    {
        id: 'tractor',
        icon: <Truck className="w-10 h-10 text-blue-500" />,
        bg: 'bg-blue-50',
        border: 'border-blue-200',
        title: 'Tractor Loan',
        rate: '7%',
        rateLabel: 'per annum',
        maxAmount: '₹15,00,000',
        tenure: 'Up to 7 years',
        features: ['For new & used tractors', 'Minimal documentation', 'Quick disbursement', 'Flexible EMI'],
        color: 'text-blue-600',
        badge: 'bg-blue-100 text-blue-700',
    },
    {
        id: 'gold',
        icon: <Coins className="w-10 h-10 text-yellow-500" />,
        bg: 'bg-yellow-50',
        border: 'border-yellow-200',
        title: 'Gold Loan',
        rate: '9%',
        rateLabel: 'per annum',
        maxAmount: '₹25,00,000',
        tenure: 'Up to 3 years',
        features: ['24-hour disbursement', 'Safe gold storage', 'Part payment allowed', 'No income proof needed'],
        color: 'text-yellow-600',
        badge: 'bg-yellow-100 text-yellow-700',
    },
];

const LoanApplyForm = ({ selectedLoan, onClose }) => {
    const [formData, setFormData] = useState({
        fullName: '', email: '', phone: '', address: '',
        loanType: selectedLoan?.title || '',
        loanAmount: '', income: '', purpose: '',
    });
    const [error, setError] = useState('');
    const [refNumber, setRefNumber] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');
        try {
            const res = await api.post('/loan/apply', formData);
            setRefNumber(res.data.refNumber);
        } catch (err) {
            setError(err.response?.data?.message || 'Submission failed. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    // Success Screen
    if (refNumber) {
        return (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md text-center p-10">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle size={44} className="text-green-500" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Application Submitted!</h2>
                    <p className="text-gray-500 mb-6">Your loan application has been received. Our team will contact you within 24 hours.</p>

                    <div className="bg-primary/5 border-2 border-primary/20 rounded-xl p-5 mb-6">
                        <p className="text-sm text-gray-500 mb-1">Your Reference Number</p>
                        <p className="text-3xl font-extrabold text-primary tracking-wider">{refNumber}</p>
                        <p className="text-xs text-gray-400 mt-2">Save this number for future reference</p>
                    </div>

                    <div className="text-left bg-gray-50 rounded-lg p-4 mb-6 text-sm text-gray-600 space-y-1">
                        <p>📋 <strong>Loan Type:</strong> {formData.loanType}</p>
                        <p>💰 <strong>Amount:</strong> ₹{Number(formData.loanAmount).toLocaleString('en-IN')}</p>
                        <p>📧 <strong>We'll contact:</strong> {formData.email}</p>
                    </div>

                    <button onClick={onClose} className="btn-primary w-full py-3 text-lg">
                        Close
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <div className="bg-primary p-6 rounded-t-2xl flex justify-between items-center">
                    <div>
                        <h2 className="text-white text-2xl font-bold">Apply for {formData.loanType}</h2>
                        <p className="text-blue-200 text-sm mt-1">We'll contact you within 24 hours</p>
                    </div>
                    <button onClick={onClose} className="text-white text-2xl font-bold hover:text-red-300 transition">✕</button>
                </div>

                <div className="p-6">
                    {error && (
                        <div className="p-4 rounded-lg mb-6 flex items-center gap-3 bg-red-50 text-red-700 border border-red-200">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                            <input name="fullName" required value={formData.fullName} onChange={handleChange}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none" placeholder="Your full name" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Email Address *</label>
                            <input name="email" type="email" required value={formData.email} onChange={handleChange}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none" placeholder="your@email.com" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number *</label>
                            <input name="phone" required value={formData.phone} onChange={handleChange}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none" placeholder="10-digit mobile number" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Loan Type</label>
                            <select name="loanType" value={formData.loanType} onChange={handleChange}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none bg-white">
                                <option value="Crop Loan">Crop Loan (4% p.a.)</option>
                                <option value="Tractor Loan">Tractor Loan (7% p.a.)</option>
                                <option value="Gold Loans">Gold Loan (9% p.a.)</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Loan Amount Required (₹) *</label>
                            <input name="loanAmount" type="number" required value={formData.loanAmount} onChange={handleChange}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none" placeholder="e.g. 500000" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Annual Income (₹)</label>
                            <input name="income" type="number" value={formData.income} onChange={handleChange}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none" placeholder="e.g. 300000" />
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                            <input name="address" value={formData.address} onChange={handleChange}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none" placeholder="Village, District, State" />
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Purpose of Loan</label>
                            <textarea name="purpose" value={formData.purpose} onChange={handleChange} rows={3}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none"
                                placeholder="e.g. Purchase seeds and fertilizers for Rabi season..." />
                        </div>
                        <div className="md:col-span-2">
                            <button type="submit" disabled={submitting}
                                className={`w-full py-4 rounded-xl font-bold text-white flex items-center justify-center gap-2 text-lg ${submitting ? 'bg-gray-400 cursor-not-allowed' : 'bg-primary hover:opacity-90 transition'}`}>
                                <Send size={20} />
                                {submitting ? 'Submitting Application...' : 'Submit Loan Application'}
                            </button>
                            <p className="text-xs text-gray-400 text-center mt-3">
                                By submitting, you agree to be contacted by Kisan Bank representatives.
                            </p>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

const LoansPage = () => {
    const [selectedLoan, setSelectedLoan] = useState(null);
    const [showForm, setShowForm] = useState(false);

    const handleApply = (loan) => {
        setSelectedLoan(loan);
        setShowForm(true);
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <nav className="bg-white shadow-sm sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
                    <Link to="/" className="flex items-center gap-2">
                        <img src={logo} alt="Kisan Bank Logo" className="h-10 w-auto" />
                        <span className="text-xl font-bold text-primary">Kisan Bank</span>
                    </Link>
                    <Link to="/" className="flex items-center gap-2 text-gray-500 hover:text-primary text-sm">
                        <ArrowLeft size={16} /> Back to Home
                    </Link>
                </div>
            </nav>

            {/* Hero */}
            <div className="bg-gradient-to-r from-primary to-blue-700 text-white py-16 px-4 text-center">
                <h1 className="text-4xl md:text-5xl font-extrabold mb-4">Agricultural Loan Services</h1>
                <p className="text-blue-100 text-lg max-w-2xl mx-auto">
                    Low interest rates designed especially for farmers. Quick approval, minimal documentation.
                </p>
            </div>

            {/* Loan Cards */}
            <section className="max-w-7xl mx-auto px-4 py-16">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {loans.map(loan => (
                        <div key={loan.id} className={`bg-white border-2 ${loan.border} rounded-2xl shadow-lg hover:shadow-2xl transition-all hover:-translate-y-1 overflow-hidden flex flex-col`}>
                            <div className={`${loan.bg} p-6 text-center`}>
                                <div className="flex justify-center mb-3">{loan.icon}</div>
                                <h2 className="text-2xl font-bold text-gray-800">{loan.title}</h2>
                                <div className="mt-3">
                                    <span className={`text-5xl font-extrabold ${loan.color}`}>{loan.rate}</span>
                                    <span className="text-gray-500 text-sm ml-1">{loan.rateLabel}</span>
                                </div>
                                <span className={`inline-block mt-3 px-3 py-1 rounded-full text-xs font-bold ${loan.badge}`}>
                                    Up to {loan.maxAmount} • {loan.tenure}
                                </span>
                            </div>
                            <div className="p-6 flex-1 flex flex-col">
                                <ul className="space-y-3 flex-1">
                                    {loan.features.map((f, i) => (
                                        <li key={i} className="flex items-center gap-2 text-gray-600">
                                            <CheckCircle size={16} className={loan.color} />
                                            {f}
                                        </li>
                                    ))}
                                </ul>
                                <button
                                    onClick={() => handleApply(loan)}
                                    className={`mt-6 w-full py-3 rounded-xl font-bold text-white transition hover:opacity-90 ${loan.id === 'crop' ? 'bg-green-500' : loan.id === 'tractor' ? 'bg-blue-600' : 'bg-yellow-500'}`}
                                >
                                    Apply for {loan.title}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Info Banner */}
                <div className="mt-16 bg-primary/5 border border-primary/20 rounded-2xl p-8 text-center">
                    <h3 className="text-2xl font-bold text-primary mb-3">Why Kisan Bank Loans?</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-6">
                        {[
                            { label: 'Approval Time', value: '24 Hours' },
                            { label: 'Documents Required', value: 'Minimal' },
                            { label: 'Farmers Served', value: '50,000+' },
                            { label: 'Loans Disbursed', value: '₹200 Cr+' },
                        ].map((s, i) => (
                            <div key={i} className="text-center">
                                <p className="text-2xl font-bold text-primary">{s.value}</p>
                                <p className="text-gray-500 text-sm mt-1">{s.label}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Application Modal */}
            {showForm && (
                <LoanApplyForm
                    selectedLoan={selectedLoan}
                    onClose={() => setShowForm(false)}
                />
            )}
        </div>
    );
};

export default LoansPage;
