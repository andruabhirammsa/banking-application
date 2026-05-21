import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const TransferPage = () => {
    const { api } = useAuth();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ toAccountNumber: '', amount: '', description: '' });
    const [status, setStatus] = useState({ type: '', message: '' });
    const [isProcessing, setIsProcessing] = useState(false);

    const handleTransfer = async (e) => {
        e.preventDefault();
        setIsProcessing(true);
        setStatus({ type: '', message: '' });

        try {
            const res = await api.post('/bank/transfer', formData);
            setStatus({ type: 'success', message: res.data.message });
            setTimeout(() => navigate('/dashboard'), 3000);
        } catch (err) {
            setStatus({ type: 'error', message: err.response?.data?.message || 'Transfer failed' });
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center p-6 md:p-20">
            <div className="w-full max-w-lg">
                <button onClick={() => navigate('/dashboard')} className="text-primary mb-8 flex items-center gap-2">&larr; Back to Dashboard</button>
                <div className="card">
                    <h1 className="text-2xl font-bold mb-6">Money Transfer</h1>

                    {status.message && (
                        <div className={`p-4 rounded-lg mb-6 flex items-center gap-3 ${status.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                            {status.type === 'success' ? <CheckCircle2 /> : <AlertCircle />}
                            {status.message}
                        </div>
                    )}

                    <form onSubmit={handleTransfer} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Beneficiary Account Number</label>
                            <input
                                type="text"
                                required
                                value={formData.toAccountNumber}
                                onChange={(e) => setFormData({ ...formData, toAccountNumber: e.target.value })}
                                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-primary focus:outline-none"
                                placeholder="Enter 12 digit account number"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Amount (₹)</label>
                            <input
                                type="number"
                                required
                                value={formData.amount}
                                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-primary focus:outline-none"
                                placeholder="0.00"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Description (Optional)</label>
                            <input
                                type="text"
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-primary focus:outline-none"
                                placeholder="e.g. Rent, Grocery"
                            />
                        </div>

                        <button
                            disabled={isProcessing}
                            className={`w-full py-3 rounded-lg font-bold flex items-center justify-center gap-2 ${isProcessing ? 'bg-gray-400 cursor-not-allowed' : 'btn-primary'}`}
                        >
                            <Send size={18} /> {isProcessing ? 'Processing Transaction...' : 'Confirm Transfer'}
                        </button>
                    </form>

                    <p className="mt-6 text-xs text-gray-400 text-center">
                        Note: For security reasons, we might simulate an OTP verification on larger amounts.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default TransferPage;
