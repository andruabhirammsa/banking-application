import React, { useState, useEffect, useCallback, useContext } from 'react';
import { AuthContext, useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
    LayoutDashboard, User, CreditCard, History, ArrowDownLeft, ArrowUpRight,
    LogOut, TrendingUp, TrendingDown, RefreshCw, CheckCircle,
    Eye, EyeOff, Send, Wallet, Shield, Phone, Mail, MapPin,
    Calendar, Briefcase, Users, HelpCircle, LifeBuoy, X, AlertCircle, Bell,
    Sparkles, Star, ZapIcon, Award, ChevronUp
} from 'lucide-react';
import logo from '../assets/logo.png';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

const tabs = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'card', label: 'Debit Card', icon: CreditCard },
    { id: 'deposit', label: 'Deposit', icon: TrendingUp },
    { id: 'withdraw', label: 'Withdraw', icon: TrendingDown },
    { id: 'statements', label: 'Statements', icon: History },
    { id: 'transfer', label: 'Transfer', icon: Send },
    { id: 'support', label: 'Support', icon: HelpCircle },
];

const fmt = (num) => Number(num || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 });
const fmtDateTime = (dateStr) => {
    const date = new Date(dateStr);
    if (Number.isNaN(date.getTime())) return '-';
    return date.toLocaleString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit', hour12: true
    });
};

const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return { text: 'Good Morning', emoji: '☀️' };
    if (h < 17) return { text: 'Good Afternoon', emoji: '🌤️' };
    return { text: 'Good Evening', emoji: '🌙' };
};

export default function Dashboard() {
    const { user, logout, loading, api, loginTime } = useContext(AuthContext);
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('overview');
    const [account, setAccount] = useState(null);
    const [profile, setProfile] = useState(null);
    const [transactions, setTransactions] = useState([]);
    const [actionMsg, setActionMsg] = useState({ text: '', ok: true });
    const [showCardNum, setShowCardNum] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(false);

    // Support Form States
    const [showSupportModal, setShowSupportModal] = useState(false);
    const [supportForm, setSupportForm] = useState({ subject: '', message: '' });
    const [supportStatus, setSupportStatus] = useState('');
    const [isSubmittingSupport, setIsSubmittingSupport] = useState(false);

    // New Digital Services State
    const [selectedService, setSelectedService] = useState(null);
    const [serviceFormData, setServiceFormData] = useState({ id: '', amount: '', provider: '' });
    const [isProcessingService, setIsProcessingService] = useState(false);
    const [serviceStatus, setServiceStatus] = useState({ type: '', msg: '' });

    const handleSupportSubmit = async (e) => {
        e.preventDefault();
        setIsSubmittingSupport(true);
        setSupportStatus('');
        try {
            const res = await api.post('/support/contact', {
                ...supportForm,
                email: profile?.user?.email || user?.email,
                name: profile?.customer?.name || user?.fullName
            });
            setSupportStatus({ type: 'success', msg: res.data.message || 'Issue submitted successfully!' });
            setSupportForm({ subject: '', message: '' });
            setTimeout(() => { setShowSupportModal(false); setSupportStatus(''); }, 3000);
        } catch (error) {
            setSupportStatus({
                type: 'error',
                msg: error.response?.data?.message || 'Failed to submit issue. Please try again.'
            });
        } finally {
            setIsSubmittingSupport(false);
        }
    };

    // Forms
    const [depositAmt, setDepositAmt] = useState('');
    const [depositDesc, setDepositDesc] = useState('');
    const [withdrawAmt, setWithdrawAmt] = useState('');
    const [withdrawDesc, setWithdrawDesc] = useState('');
    const [transferTo, setTransferTo] = useState('');
    const [transferAmt, setTransferAmt] = useState('');
    const [transferDesc, setTransferDesc] = useState('');
    const [paymentType, setPaymentType] = useState('');
    const [actionLoading, setActionLoading] = useState(false);
    const [verifiedRecipient, setVerifiedRecipient] = useState(null); // { name: '...', loading: false }

    const [notifCount, setNotifCount] = useState(3);
    const [showNotifPanel, setShowNotifPanel] = useState(false);
    const notifs = [
        { icon: CheckCircle, color: 'text-green-500', msg: 'Salary credited: ₹45,000', time: '9:00 AM' },
        { icon: Shield, color: 'text-blue-500', msg: 'New login detected from Chrome', time: 'Yesterday' },
        { icon: AlertCircle, color: 'text-orange-500', msg: 'KYC renewal due in 30 days', time: '2 days ago' },
    ];

    const [stmtFilter, setStmtFilter] = useState('all');
    const [stmtPage, setStmtPage] = useState(1);
    const STMT_PER_PAGE = 10;
    const showMsg = (text, ok = true) => {
        setActionMsg({ text, ok });
        setTimeout(() => setActionMsg({ text: '', ok: true }), 4000);
    };

    const loadData = useCallback(async () => {
        try {
            const [accRes, txRes, profRes] = await Promise.all([
                api.get('/bank/summary'),
                api.get('/bank/transactions'),
                api.get('/bank/profile'),
            ]);
            setAccount(accRes.data);
            setTransactions(txRes.data);
            setProfile(profRes.data);
        } catch (e) { console.error(e); }
    }, [api]);

    useEffect(() => { loadData(); }, [loadData]);

    const [timeLeft, setTimeLeft] = useState("");

    useEffect(() => {
        if (!loginTime) return;
        const interval = setInterval(() => {
            const now = Date.now();
            const elapsed = now - loginTime;
            const remaining = (15 * 60 * 1000) - elapsed;

            if (remaining <= 0) {
                setTimeLeft("00:00");
                return;
            }

            const mins = Math.floor(remaining / 60000);
            const secs = Math.floor((remaining % 60000) / 1000);
            setTimeLeft(`${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`);
        }, 1000);
        return () => clearInterval(interval);
    }, [loginTime]);

    // Derive virtual card number from account number
    const cardNumber = account?.accountNumber
        ? [account.accountNumber.slice(0, 4), account.accountNumber.slice(4, 8), account.accountNumber.slice(8, 12), '****']
        : ['****', '****', '****', '****'];

    const getChartData = () => {
        const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const dataMap = {};

        // Initialize last 6 months
        for (let i = 5; i >= 0; i--) {
            const d = new Date();
            d.setMonth(d.getMonth() - i);
            dataMap[months[d.getMonth()]] = { name: months[d.getMonth()], income: 0, expense: 0 };
        }

        transactions.forEach(t => {
            const d = new Date(t.createdAt);
            const m = months[d.getMonth()];
            if (dataMap[m]) {
                const amt = Number(t.amount);
                if (t.toAccount === account?.accountNumber && t.type !== 'transfer') {
                    dataMap[m].income += amt;
                } else if (t.fromAccount === account?.accountNumber) {
                    dataMap[m].expense += amt;
                }
            }
        });
        return Object.values(dataMap);
    };

    const handleDeposit = async (e) => {
        e.preventDefault();
        if (!depositAmt || Number(depositAmt) <= 0) {
            toast.error("Please enter a valid deposit amount > 0");
            return;
        }
        setActionLoading(true);
        try {
            const res = await api.post('/bank/deposit', { amount: depositAmt, description: depositDesc || 'Cash Deposit' });
            setAccount(prev => ({ ...prev, balance: res.data.balance }));
            setTransactions(prev => [{
                id: Date.now(), type: 'deposit', amount: depositAmt,
                description: depositDesc || 'Cash Deposit', createdAt: new Date(), transactionId: res.data.transactionId,
                fromAccount: 'CASH', toAccount: account.accountNumber
            }, ...prev]);
            showMsg(`₹${Number(depositAmt).toLocaleString('en-IN')} deposited successfully! TXN: ${res.data.transactionId}`);
            setDepositAmt(''); setDepositDesc('');
        } catch (err) { showMsg(err.response?.data?.message || 'Deposit failed', false); }
        finally { setActionLoading(false); }
    };

    const handleWithdraw = async (e) => {
        e.preventDefault();
        if (!withdrawAmt || Number(withdrawAmt) <= 0) {
            toast.error("Please enter a valid withdrawal amount > 0");
            return;
        }
        if (Number(withdrawAmt) > Number(account?.balance)) {
            toast.error("Insufficient balance for withdrawal");
            return;
        }
        setActionLoading(true);
        try {
            const res = await api.post('/bank/withdraw', { amount: withdrawAmt, description: withdrawDesc || 'Cash Withdrawal' });
            setAccount(prev => ({ ...prev, balance: res.data.balance }));
            setTransactions(prev => [{
                id: Date.now(), type: 'withdraw', amount: withdrawAmt,
                description: withdrawDesc || 'Cash Withdrawal', createdAt: new Date(), transactionId: res.data.transactionId,
                fromAccount: account.accountNumber, toAccount: 'CASH'
            }, ...prev]);
            showMsg(`₹${Number(withdrawAmt).toLocaleString('en-IN')} withdrawn successfully!`);
            setWithdrawAmt(''); setWithdrawDesc('');
        } catch (err) { showMsg(err.response?.data?.message || 'Withdrawal failed', false); }
        finally { setActionLoading(false); }
    };

    const handleTransfer = async (e) => {
        e.preventDefault();
        if (!transferTo || !transferAmt || Number(transferAmt) <= 0) {
            toast.error("Please provide valid transfer details and amount > 0");
            return;
        }
        if (transferTo === account?.accountNumber) {
            toast.error("You cannot transfer money to your own account");
            return;
        }
        setActionLoading(true);
        try {
            const res = await api.post('/bank/transfer', { toAccountNumber: transferTo, amount: transferAmt, description: transferDesc, paymentType });
            setAccount(prev => ({ ...prev, balance: Number(prev.balance) - Number(transferAmt) }));
            const successMsg = `₹${Number(transferAmt).toLocaleString('en-IN')} transferred${paymentType ? ' via ' + paymentType : ''}! TXN: ${res.data.transactionId}`;
            showMsg(successMsg);
            setTransferTo(''); setTransferAmt(''); setTransferDesc(''); setPaymentType('');
            setVerifiedRecipient(null);
            await loadData();
        } catch (err) { showMsg(err.response?.data?.message || 'Transfer failed', false); }
        finally { setActionLoading(false); }
    };

    const handleServiceSubmit = async (e) => {
        e.preventDefault();
        setIsProcessingService(true);
        setServiceStatus({ type: '', msg: '' });
        try {
            const endpoint = selectedService.label === 'Bill Pay' ? '/bank/bill-pay' :
                selectedService.label === 'Recharge' ? '/bank/recharge' :
                    selectedService.label === 'Insurance' ? '/bank/insurance' : '/bank/tax';

            const res = await api.post(endpoint, {
                amount: serviceFormData.amount,
                provider: serviceFormData.provider,
                serviceId: serviceFormData.id,
                description: `${selectedService.label}: ${serviceFormData.provider} (${serviceFormData.id})`
            });

            setServiceStatus({ type: 'success', msg: `${selectedService.label} of ₹${serviceFormData.amount} successful!` });
            await loadData();
            setTimeout(() => setSelectedService(null), 2000);
        } catch (error) {
            setServiceStatus({ type: 'error', msg: error.response?.data?.message || 'Transaction failed. Please try again.' });
        } finally {
            setIsProcessingService(false);
        }
    };

    // Auto-verify recipient
    useEffect(() => {
        const verify = async () => {
            if (transferTo.length >= 8) { // Account numbers are usually 8+ digits
                setVerifiedRecipient({ name: '', loading: true });
                try {
                    const res = await api.get(`/bank/verify/${transferTo}`);
                    setVerifiedRecipient({ name: res.data.name, loading: false });
                    // Clear global error if it was "Account not found"
                    setActionMsg(prev => prev.text === 'Account not found' ? { text: '', ok: true } : prev);
                } catch (e) {
                    setVerifiedRecipient({ name: '', loading: false });
                }
            } else {
                setVerifiedRecipient(null);
            }
        };
        const timer = setTimeout(verify, 600);
        return () => clearTimeout(timer);
    }, [transferTo, api]);

    const generatePDF = () => {
        try {
            console.log("PDF Generation Triggered v4 - Kisan Bank");
            const doc = new jsPDF();
            doc.setFontSize(20);
            doc.text('Kisan Bank - Account Statement', 14, 22);
            doc.setFontSize(11);
            doc.text(`Account Name: ${profile?.customer?.name || user?.fullName}`, 14, 30);
            doc.text(`Account Number: ${account?.accountNumber}`, 14, 36);
            doc.text(`Statement Date: ${new Date().toLocaleDateString('en-IN')}`, 14, 42);

            const tableColumn = ["Date & Time", "Description", "Type", "Reference", "Amount"];
            const tableRows = transactions.map(t => {
                const isCredit = t.toAccount === account?.accountNumber && t.type !== 'transfer';
                return [
                    fmtDateTime(t.createdAt),
                    t.description || (t.type === 'transfer' ? 'Fund Transfer' : 'Transaction'),
                    isCredit ? 'Credit' : 'Debit',
                    t.transactionId || '-',
                    `${isCredit ? '+' : '-'} ₹${fmt(t.amount || 0)}`
                ];
            });

            autoTable(doc, {
                head: [tableColumn],
                body: tableRows,
                startY: 50,
                styles: { fontSize: 9, font: 'helvetica' },
                headStyles: { fillColor: [22, 163, 74] },
            });

            const blob = doc.output('blob');
            const fileName = "KisanBank_Statement.pdf";

            if (window.navigator && window.navigator.msSaveOrOpenBlob) {
                window.navigator.msSaveOrOpenBlob(blob, fileName);
            } else {
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.style.display = 'none';
                a.href = url;
                a.download = fileName;
                document.body.appendChild(a);
                a.click();
                setTimeout(() => {
                    document.body.removeChild(a);
                    window.URL.revokeObjectURL(url);
                }, 100);
            }
        } catch (error) {
            console.error("PDF Error:", error);
            toast.error("Failed to create PDF. Error: " + error.message);
        }
    };

    const SkeletonLoader = () => (
        <div className="min-h-screen flex bg-gray-50 overflow-hidden">
            <div className="hidden md:block w-64 bg-white border-r border-gray-100 p-6 flex-shrink-0">
                <div className="flex items-center gap-3 mb-10">
                    <div className="w-10 h-10 bg-gray-200 rounded-lg animate-pulse" />
                    <div className="space-y-2">
                        <div className="w-24 h-4 bg-gray-200 rounded animate-pulse" />
                        <div className="w-16 h-3 bg-gray-100 rounded animate-pulse" />
                    </div>
                </div>
                <div className="space-y-4">
                    {[...Array(6)].map((_, i) => <div key={i} className="h-10 bg-gray-100 rounded-xl animate-pulse" />)}
                </div>
            </div>
            <div className="flex-1 p-6 md:p-10">
                <div className="flex justify-between items-center mb-10">
                    <div className="w-48 h-8 bg-gray-200 rounded-lg animate-pulse" />
                    <div className="flex gap-4">
                        <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse" />
                        <div className="w-20 h-8 bg-gray-200 rounded-full animate-pulse" />
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="md:col-span-2 h-[300px] bg-white rounded-3xl shadow-sm border border-gray-50 flex flex-col p-6 animate-pulse">
                        <div className="w-32 h-6 bg-gray-200 rounded mb-6" />
                        <div className="flex-1 bg-gray-100 rounded-xl" />
                    </div>
                    <div className="h-[300px] bg-white rounded-3xl shadow-sm border border-gray-50 p-6 flex flex-col gap-4 animate-pulse">
                        <div className="w-24 h-6 bg-gray-200 rounded mb-2" />
                        {[...Array(4)].map((_, i) => <div key={i} className="flex-1 bg-gray-100 rounded-xl" />)}
                    </div>
                </div>
            </div>
        </div>
    );

    if (loading) return <SkeletonLoader />;

    const inp = "w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:outline-none bg-gray-50 text-sm";
    const btnPrimary = "btn-primary w-full py-3 rounded-xl font-semibold flex items-center justify-center gap-2";

    // Sidebar items
    const Sidebar = () => (
        <aside className="w-64 bg-gradient-to-b from-primary to-blue-900 text-white flex flex-col min-h-screen">
            <div className="p-6 border-b border-blue-700">
                <div className="flex items-center gap-3">
                    <img src={logo} alt="Kisan Bank Logo" className="h-10 w-auto object-contain bg-white rounded-md p-1" />
                    <div>
                        <p className="font-bold text-lg">Kisan Bank</p>
                        <p className="text-blue-300 text-xs">Digital Banking</p>
                    </div>
                </div>
            </div>
            <div className="p-4 border-b border-blue-700">
                <div className="flex items-center gap-3 p-3 bg-blue-800/50 rounded-xl">
                    <div className="w-10 h-10 bg-green-400 rounded-full flex items-center justify-center font-bold text-white text-lg">
                        {user?.fullName?.[0]?.toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="font-bold text-sm truncate flex items-center gap-1">
                            {user?.fullName}
                            <CheckCircle size={12} className="text-green-400 fill-green-400/20" />
                        </p>
                        <p className="text-blue-300 text-[10px] truncate uppercase tracking-widest">{account?.accountType} Account</p>
                    </div>
                </div>
            </div>
            <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                {tabs.map(tab => {
                    const Icon = tab.icon;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => { setActiveTab(tab.id); setSidebarOpen(false); }}
                            className={`flex items-center gap-3 w-full p-3 rounded-xl transition-all text-sm font-medium ${activeTab === tab.id ? 'bg-white text-primary shadow' : 'hover:bg-blue-800/50 text-blue-100'}`}
                        >
                            <Icon size={18} /> {tab.label}
                        </button>
                    );
                })}
            </nav>
            <div className="p-4 border-t border-blue-700">
                <button onClick={() => { logout(); navigate('/'); }}
                    className="flex items-center gap-3 w-full p-3 rounded-xl text-red-300 hover:bg-red-900/30 transition text-sm font-medium">
                    <LogOut size={18} /> Logout
                </button>
            </div>
        </aside>
    );

    return (
        <div className="min-h-screen flex bg-gray-50">
            {/* Desktop Sidebar */}
            <div className="hidden md:block flex-shrink-0">
                <Sidebar />
            </div>

            {/* Mobile sidebar overlay */}
            {sidebarOpen && (
                <div className="fixed inset-0 z-50 flex md:hidden">
                    <div className="w-64"><Sidebar /></div>
                    <div className="flex-1 bg-black/50" onClick={() => setSidebarOpen(false)} />
                </div>
            )}

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto">
                <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="flex flex-col min-h-screen">
                    <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
                        <div className="flex items-center gap-4">
                            <button className="md:hidden" onClick={() => setSidebarOpen(true)}>
                                <div className="space-y-1"><div className="w-5 h-0.5 bg-gray-600" /><div className="w-5 h-0.5 bg-gray-600" /><div className="w-5 h-0.5 bg-gray-600" /></div>
                            </button>
                            <div className="flex flex-col">
                                <h1 className="font-extrabold text-gray-900 flex items-center gap-2">
                                    {tabs.find(t => t.id === activeTab)?.label}
                                    {activeTab === 'overview' && <Shield size={16} className="text-green-600" />}
                                </h1>
                                <div className="flex items-center gap-2 text-xs">
                                    <span className={`px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wider scale-90 origin-left border ${timeLeft.startsWith('00') ? 'bg-red-50 text-red-600 border-red-100 animate-pulse' : 'bg-blue-50 text-blue-600 border-blue-100'}`}>
                                        Auto Logout: {timeLeft}
                                    </span>
                                    <span className="text-gray-400">|</span>
                                    <span className="text-gray-400">Last Login: {loginTime ? new Date(loginTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '...'}</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 relative">
                            <button onClick={loadData} className="p-2 rounded-lg hover:bg-gray-100 text-gray-500" title="Refresh">
                                <RefreshCw size={16} />
                            </button>
                            {/* Notification Bell */}
                            <div className="relative">
                                <button onClick={() => setShowNotifPanel(p => !p)} className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 relative">
                                    <Bell size={18} />
                                    {notifCount > 0 && <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border border-white" />}
                                </button>
                                {showNotifPanel && (
                                    <div className="absolute right-0 top-12 w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden">
                                        <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                                            <p className="font-bold text-gray-800 text-sm">Notifications</p>
                                            <span className="bg-red-50 text-red-600 text-xs font-bold px-2 py-0.5 rounded-full">{notifCount} New</span>
                                        </div>
                                        <div className="divide-y divide-gray-50">
                                            {notifs.map((n, i) => {
                                                const NI = n.icon;
                                                return (
                                                    <div key={i} className="px-4 py-3 hover:bg-gray-50 flex items-start gap-3 cursor-pointer">
                                                        <NI size={16} className={`mt-0.5 flex-shrink-0 ${n.color}`} />
                                                        <div className="flex-1 min-w-0">
                                                            <p className="text-sm text-gray-800 font-medium leading-snug">{n.msg}</p>
                                                            <p className="text-xs text-gray-400 mt-0.5">{n.time}</p>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                        <div className="px-4 py-2 border-t border-gray-50">
                                            <button onClick={() => { setNotifCount(0); setShowNotifPanel(false); }} className="text-xs font-bold text-primary hover:underline">Mark all as read</button>
                                        </div>
                                    </div>
                                )}
                            </div>
                            <div className="hidden sm:flex flex-col items-end mr-2 text-right">
                                <p className="text-[10px] text-gray-400 leading-none">KYC Status</p>
                                <p className="text-[10px] text-green-600 font-bold uppercase">Verified Agent</p>
                            </div>
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${account?.status === 'active' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
                                {account?.status?.toUpperCase()}
                            </span>
                        </div>
                    </header>

                    <div className="p-6 max-w-5xl mx-auto">
                        {/* Action message */}
                        {actionMsg.text && (
                            <div className={`mb-6 p-4 rounded-xl flex items-center gap-3 text-sm font-medium ${actionMsg.ok ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                                {actionMsg.ok ? <CheckCircle size={18} /> : <AlertCircle size={18} />} {actionMsg.text}
                            </div>
                        )}

                        {/* --- OVERVIEW TAB --- */}
                        {activeTab === 'overview' && (
                            <div className="space-y-6">
                                {/* Greeting Banner */}
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="bg-gradient-to-r from-primary via-blue-700 to-blue-900 rounded-3xl p-6 md:p-8 text-white relative overflow-hidden shadow-2xl shadow-blue-900/20"
                                >
                                    <div className="absolute -top-10 -right-10 w-48 h-48 bg-white/5 rounded-full blur-2xl" />
                                    <div className="absolute bottom-0 left-1/3 w-32 h-32 bg-blue-400/10 rounded-full blur-xl" />
                                    <div className="relative z-10 flex items-start justify-between flex-wrap gap-4">
                                        <div>
                                            <p className="text-blue-200 text-sm font-semibold mb-1 flex items-center gap-2">
                                                <span>{getGreeting().emoji}</span> {getGreeting().text}
                                            </p>
                                            <h2 className="text-2xl md:text-3xl font-black mb-1">{profile?.customer?.name || user?.fullName}</h2>
                                            <p className="text-blue-300 text-sm font-mono">{account?.accountNumber} &bull; {account?.accountType?.toUpperCase()}</p>
                                            <div className="flex items-center gap-2 mt-4 flex-wrap">
                                                <span className="bg-white/10 backdrop-blur-sm border border-white/20 text-white text-xs px-3 py-1 rounded-full font-bold">✅ KYC Verified</span>
                                                <span className="bg-white/10 backdrop-blur-sm border border-white/20 text-white text-xs px-3 py-1 rounded-full font-bold">🔒 Secured</span>
                                                <span className="bg-white/10 backdrop-blur-sm border border-white/20 text-white text-xs px-3 py-1 rounded-full font-bold">📋 IFSC: {account?.ifsc}</span>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-blue-200 text-xs font-bold uppercase tracking-widest mb-2">Available Balance</p>
                                            <p className="text-3xl md:text-4xl font-black tracking-tight">₹{fmt(account?.balance)}</p>
                                            <p className="text-blue-300 text-xs mt-2">Main Branch, New Delhi</p>
                                        </div>
                                    </div>
                                </motion.div>

                                {/* Animated Stat Cards */}
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    {[
                                        { label: 'Total Credited', icon: TrendingUp, color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-100', value: '₹' + fmt(transactions.filter(t => t.toAccount === account?.accountNumber && t.type !== 'transfer').reduce((s, t) => s + Number(t.amount), 0)) },
                                        { label: 'Total Debited', icon: TrendingDown, color: 'text-red-500', bg: 'bg-red-50', border: 'border-red-100', value: '₹' + fmt(transactions.filter(t => t.fromAccount === account?.accountNumber).reduce((s, t) => s + Number(t.amount), 0)) },
                                        { label: 'Transactions', icon: History, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-100', value: transactions.length },
                                        { label: 'Security Score', icon: Shield, color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-100', value: '92 / 100' },
                                    ].map((s, i) => {
                                        const SI = s.icon;
                                        return (
                                            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                                                className={`${s.bg} border ${s.border} rounded-2xl p-4 md:p-5`}>
                                                <div className={`w-9 h-9 rounded-xl bg-white flex items-center justify-center mb-3 shadow-sm`}>
                                                    <SI size={18} className={s.color} strokeWidth={2} />
                                                </div>
                                                <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest">{s.label}</p>
                                                <p className="font-black text-gray-900 text-lg md:text-xl mt-1 tabular-nums">{s.value}</p>
                                            </motion.div>
                                        );
                                    })}
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                                    <div className="lg:col-span-2 bg-white rounded-3xl p-6 shadow-sm border border-gray-50 flex flex-col">
                                        <h3 className="font-bold text-gray-900 mb-6 text-lg">Cash Flow Overview</h3>
                                        <div className="flex-1 min-h-[250px] w-full">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <BarChart data={getChartData()} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} dy={10} />
                                                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} tickFormatter={(value) => `₹${value / 1000}k`} />
                                                    <Tooltip
                                                        cursor={{ fill: '#f9fafb' }}
                                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                                    />
                                                    <Bar dataKey="income" fill="#22c55e" radius={[4, 4, 0, 0]} maxBarSize={40} name="Income" />
                                                    <Bar dataKey="expense" fill="#ef4444" radius={[4, 4, 0, 0]} maxBarSize={40} name="Expense" />
                                                </BarChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </div>
                                    <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-50 flex flex-col justify-center">
                                        <h3 className="font-bold text-gray-900 mb-6 text-lg">Quick Actions</h3>
                                        <div className="grid grid-cols-2 gap-3">
                                            {[
                                                { label: 'Deposit', icon: TrendingUp, tab: 'deposit', color: 'bg-green-50 text-green-600 border-green-200' },
                                                { label: 'Withdraw', icon: TrendingDown, tab: 'withdraw', color: 'bg-red-50 text-red-600 border-red-200' },
                                                { label: 'Transfer', icon: Send, tab: 'transfer', color: 'bg-blue-50 text-blue-600 border-blue-200' },
                                                { label: 'Statements', icon: History, tab: 'statements', color: 'bg-purple-50 text-purple-600 border-purple-200' },
                                            ].map(q => {
                                                const I = q.icon;
                                                return (
                                                    <button key={q.tab} onClick={() => setActiveTab(q.tab)}
                                                        className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 ${q.color} hover:shadow-md transition-all active:scale-95 group`}>
                                                        <div className="p-2 rounded-xl group-hover:bg-white transition-colors"><I size={24} /></div>
                                                        <span className="text-xs font-bold uppercase tracking-tight">{q.label}</span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>

                                {/* Realistic Quick Services */}
                                <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-gray-50 mb-8">
                                    <div className="flex items-center justify-between mb-8">
                                        <h3 className="font-bold text-gray-900 text-lg md:text-xl">Digital Banking Services</h3>
                                        <span className="text-xs bg-blue-100/50 text-blue-700 px-3 py-1 rounded-full font-bold uppercase tracking-wider">New</span>
                                    </div>
                                    <div className="grid grid-cols-4 gap-4 md:gap-8 max-w-4xl mx-auto">
                                        {[
                                            { label: 'BILL PAY', icon: Wallet, color: 'text-orange-500', bg: 'bg-orange-50/50 hover:bg-orange-50' },
                                            { label: 'RECHARGE', icon: Phone, color: 'text-blue-500', bg: 'bg-blue-50/50 hover:bg-blue-50' },
                                            { label: 'INSURANCE', icon: Shield, color: 'text-green-500', bg: 'bg-green-50/50 hover:bg-green-50' },
                                            { label: 'TAX (GST)', icon: Briefcase, color: 'text-purple-500', bg: 'bg-purple-50/50 hover:bg-purple-50' },
                                        ].map((s, i) => {
                                            const SI = s.icon;
                                            return (
                                                <button
                                                    key={i}
                                                    onClick={() => {
                                                        setSelectedService(s);
                                                        setServiceFormData({ id: '', amount: '', provider: '' });
                                                        setServiceStatus({ type: '', msg: '' });
                                                    }}
                                                    className="flex flex-col items-center gap-4 group transition-all active:scale-95 cursor-pointer"
                                                >
                                                    <div className={`w-14 h-14 md:w-16 md:h-16 rounded-[1.25rem] flex items-center justify-center transition-all ${s.bg}`}>
                                                        <SI className={`w-6 h-6 md:w-7 md:h-7 ${s.color}`} strokeWidth={1.5} />
                                                    </div>
                                                    <span className="text-[10px] md:text-xs font-bold text-gray-400 group-hover:text-gray-800 transition-colors uppercase tracking-widest">{s.label}</span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Recent transactions Timeline */}
                                <div className="bg-white rounded-3xl shadow-sm border border-gray-50 p-6 md:p-8">
                                    <div className="flex justify-between items-center mb-8">
                                        <h3 className="font-bold text-gray-900 text-lg md:text-xl">Recent Transactions</h3>
                                        <button onClick={() => setActiveTab('statements')} className="text-secondary hover:text-primary text-sm font-bold uppercase tracking-wider transition-colors">View All</button>
                                    </div>
                                    <div className="relative pl-4 space-y-6">
                                        {/* Vertical Line */}
                                        <div className="absolute left-[29px] top-4 bottom-4 w-0.5 bg-gray-100/80 rounded-full" />

                                        {transactions.slice(0, 6).map((t, i) => {
                                            const isCredit = t.toAccount === account?.accountNumber && t.type !== 'transfer';
                                            return (
                                                <div key={i} className="relative flex items-center justify-between group">
                                                    <div className="flex items-center gap-4">
                                                        <div className={`relative z-10 w-11 h-11 rounded-2xl flex items-center justify-center transition-all shadow-sm ${isCredit ? 'bg-green-50 text-green-600 shadow-green-100/50' : 'bg-red-50 text-red-500 shadow-red-100/50'}`}>
                                                            {isCredit ? <ArrowDownLeft size={20} strokeWidth={2.5} /> : <ArrowUpRight size={20} strokeWidth={2.5} />}
                                                        </div>
                                                        <div>
                                                            <p className="font-bold text-gray-800 text-sm md:text-base group-hover:text-primary transition-colors">{t.description || (t.type === 'transfer' ? 'Fund Transfer' : t.type)}</p>
                                                            <p className="text-xs text-gray-400 font-medium uppercase tracking-widest mt-1">{fmtDateTime(t.createdAt)}</p>
                                                        </div>
                                                    </div>
                                                    <p className={`font-black tracking-tight ${isCredit ? 'text-green-600' : 'text-gray-900'}`}>
                                                        {isCredit ? '+' : '-'}₹{fmt(t.amount)}
                                                    </p>
                                                </div>
                                            );
                                        })}
                                        {transactions.length === 0 && (
                                            <div className="text-center py-12 flex flex-col items-center opacity-50">
                                                <History size={48} className="text-gray-300 mb-4" />
                                                <p className="font-bold text-gray-400">No transactions found.</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* â•â•â• PROFILE TAB â•â•â• */}
                        {activeTab === 'profile' && (
                            <div className="space-y-6">
                                <div className="bg-gradient-to-r from-primary to-blue-700 rounded-2xl p-6 text-white flex items-center gap-5">
                                    <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center text-primary font-extrabold text-3xl shadow-lg">
                                        {user?.fullName?.[0]?.toUpperCase()}
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-extrabold">{profile?.customer?.name || user?.fullName}</h2>
                                        <p className="text-blue-200">{account?.accountType?.toUpperCase()} ACCOUNT</p>
                                        <p className="text-blue-300 text-sm font-mono">{account?.accountNumber}</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Personal */}
                                    <div className="bg-white rounded-2xl shadow border border-gray-100 p-6">
                                        <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2"><User size={18} className="text-primary" />Personal Details</h3>
                                        <div className="space-y-3 text-sm">
                                            {[
                                                { label: 'Full Name', value: profile?.customer?.name || user?.fullName },
                                                { label: 'Age', value: profile?.customer?.age },
                                                { label: 'Date of Birth', value: profile?.customer?.dob ? new Date(profile.customer.dob).toLocaleDateString('en-IN') : '-' },
                                                { label: 'Father\'s Name', value: profile?.customer?.father_name || '-' },
                                                { label: 'Mother\'s Name', value: profile?.customer?.mother_name || '-' },
                                                { label: 'Occupation', value: profile?.customer?.occupation || '-' },
                                                { label: 'Account Status', value: <span className="flex items-center gap-1 text-green-600"><CheckCircle size={14} /> Fully Verified (KYC)</span> },
                                                { label: 'Last Login', value: 'Today, ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
                                            ].map((row, i) => (
                                                <div key={i} className="flex justify-between py-2 border-b border-gray-50">
                                                    <span className="text-gray-500">{row.label}</span>
                                                    <span className="font-semibold text-gray-800">{row.value}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Contact */}
                                    <div className="bg-white rounded-2xl shadow border border-gray-100 p-6">
                                        <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2"><Phone size={18} className="text-primary" />Contact & KYC</h3>
                                        <div className="space-y-3 text-sm">
                                            {[
                                                { icon: <Mail size={14} />, label: 'Email', value: profile?.user?.email },
                                                { icon: <Phone size={14} />, label: 'Mobile', value: profile?.user?.phone },
                                                { icon: <MapPin size={14} />, label: 'Address', value: profile?.user?.address },
                                                { icon: <Shield size={14} />, label: 'Aadhaar', value: profile?.user?.aadhaar ? '****' + profile.user.aadhaar.slice(-4) : '-' },
                                                { icon: <Shield size={14} />, label: 'PAN', value: profile?.user?.pan },
                                            ].map((row, i) => (
                                                <div key={i} className="flex justify-between py-2 border-b border-gray-50 gap-4">
                                                    <span className="text-gray-500 flex items-center gap-1 flex-shrink-0">{row.icon}{row.label}</span>
                                                    <span className="font-semibold text-gray-800 text-right break-all">{row.value}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Account */}
                                    <div className="bg-white rounded-2xl shadow border border-gray-100 p-6 md:col-span-2">
                                        <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2"><img src={logo} alt="" className="h-5 w-auto inline" />Account Details</h3>
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                            {[
                                                { label: 'Account Number', value: account?.accountNumber },
                                                { label: 'IFSC Code', value: account?.ifsc },
                                                { label: 'Account Type', value: account?.accountType?.toUpperCase() },
                                                { label: 'Balance', value: `₹${fmt(account?.balance)}` },
                                            ].map((item, i) => (
                                                <div key={i} className="bg-gray-50 rounded-xl p-4">
                                                    <p className="text-xs text-gray-400 mb-1">{item.label}</p>
                                                    <p className="font-bold text-gray-800 font-mono text-sm">{item.value}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* â•â•â• DEBIT CARD TAB â•â•â• */}
                        {activeTab === 'card' && (
                            <div className="space-y-6 max-w-lg mx-auto">
                                {/* Virtual Card */}
                                <div className="bg-gradient-to-br from-gray-800 via-gray-900 to-black rounded-3xl p-7 text-white shadow-2xl relative overflow-hidden" style={{ aspectRatio: '1.6/1' }}>
                                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/3" />
                                    <div className="absolute bottom-0 left-0 w-48 h-48 bg-primary/20 rounded-full translate-y-1/2 -translate-x-1/3" />
                                    <div className="relative z-10 flex flex-col h-full justify-between">
                                        <div className="flex justify-between items-start">
                                            <div className="flex items-center gap-2 bg-white/10 px-2 py-1.5 rounded-xl backdrop-blur-sm border border-white/20">
                                                <img src={logo} alt="Kisan Bank" className="h-8 w-auto bg-white rounded-md p-1" />
                                                <div className="flex flex-col">
                                                    <span className="font-extrabold tracking-tighter text-sm leading-none uppercase">Kisan Bank</span>
                                                    <span className="text-[9px] text-blue-200 font-medium tracking-widest uppercase leading-none mt-[1px]">Digital Banking</span>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-gray-400 text-[10px] tracking-widest mb-0.5">VALID THRU</p>
                                                <p className="font-mono font-bold text-sm">12/29</p>
                                            </div>
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-3 mb-3">
                                                <p className="font-mono text-xl tracking-widest">
                                                    {showCardNum
                                                        ? cardNumber.slice(0, 3).join(' ') + ' ' + account?.accountNumber?.slice(-4)
                                                        : cardNumber.map((g, i) => i < 3 ? '****' : g).join(' ')
                                                    }
                                                </p>
                                                <button onClick={() => setShowCardNum(!showCardNum)} className="text-gray-400 hover:text-white">
                                                    {showCardNum ? <EyeOff size={16} /> : <Eye size={16} />}
                                                </button>
                                            </div>
                                            <div className="flex justify-between items-end">
                                                <div>
                                                    <p className="font-bold text-lg tracking-widest uppercase mb-1">{user?.fullName}</p>
                                                    <p className="text-gray-400 text-[10px] tracking-wider">KISAN BANK SAVINGS DEBIT CARD</p>
                                                </div>
                                                <div className="flex flex-col items-end">
                                                    <div className="flex items-center gap-0.5 font-black text-xl italic tracking-tighter">
                                                        <span className="text-orange-500">Ru</span>
                                                        <span className="text-blue-500">Pay</span>
                                                    </div>
                                                    <p className="text-[8px] text-gray-500 font-bold uppercase tracking-widest leading-none">Global</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Card details */}
                                <div className="bg-white rounded-2xl shadow border border-gray-100 p-6">
                                    <h3 className="font-bold text-gray-800 mb-4">Card Information</h3>
                                    <div className="space-y-3 text-sm">
                                        {[
                                            { label: 'Card Type', value: 'Debit Card (Rupay)' },
                                            { label: 'Card Status', value: <span className="flex items-center gap-1 text-green-600"><CheckCircle size={14} /> Active</span> },
                                            { label: 'Daily ATM Limit', value: '₹25,000' },
                                            { label: 'Online Limit', value: '₹1,00,000' },
                                            { label: 'Linked Account', value: account?.accountNumber },
                                            { label: 'Available Balance', value: `₹${fmt(account?.balance)}` },
                                            { label: 'Card Network', value: 'RuPay National' },
                                        ].map((r, i) => (
                                            <div key={i} className="flex justify-between py-2 border-b border-gray-50">
                                                <span className="text-gray-500">{r.label}</span>
                                                <span className="font-semibold text-gray-800">{r.value}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* â•â•â• DEPOSIT TAB â•â•â• */}
                        {activeTab === 'deposit' && (
                            <div className="max-w-md mx-auto">
                                <div className="bg-white rounded-2xl shadow border border-gray-100 p-8">
                                    <div className="w-14 h-14 bg-green-100 rounded-2xl flex items-center justify-center mb-4">
                                        <TrendingUp size={28} className="text-green-600" />
                                    </div>
                                    <h2 className="text-xl font-bold text-gray-800 mb-1">Deposit Money</h2>
                                    <p className="text-gray-400 text-sm mb-6">Add funds to your Kisan Bank account</p>
                                    <div className="bg-green-50 rounded-xl p-4 mb-6">
                                        <p className="text-xs text-gray-500">Current Balance</p>
                                        <p className="text-2xl font-extrabold text-green-700">₹{fmt(account?.balance)}</p>
                                    </div>
                                    <form onSubmit={handleDeposit} className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Amount (₹) *</label>
                                            <input type="number" required min="1" value={depositAmt} onChange={e => setDepositAmt(e.target.value)} className={inp} placeholder="Enter amount" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                            <input type="text" value={depositDesc} onChange={e => setDepositDesc(e.target.value)} className={inp} placeholder="e.g. Crop sale proceeds" />
                                        </div>
                                        <button type="submit" disabled={actionLoading} className={`${btnPrimary} bg-green-600 hover:bg-green-700 border-green-600`}>
                                            {actionLoading ? 'Processing...' : <><TrendingUp size={18} /> Deposit Now</>}
                                        </button>
                                    </form>
                                </div>
                            </div>
                        )}

                        {/* â•â•â• WITHDRAW TAB â•â•â• */}
                        {activeTab === 'withdraw' && (
                            <div className="max-w-md mx-auto">
                                <div className="bg-white rounded-2xl shadow border border-gray-100 p-8">
                                    <div className="w-14 h-14 bg-red-100 rounded-2xl flex items-center justify-center mb-4">
                                        <TrendingDown size={28} className="text-red-600" />
                                    </div>
                                    <h2 className="text-xl font-bold text-gray-800 mb-1">Withdraw Money</h2>
                                    <p className="text-gray-400 text-sm mb-6">Withdraw cash from your account</p>
                                    <div className="bg-red-50 rounded-xl p-4 mb-6">
                                        <p className="text-xs text-gray-500">Available Balance</p>
                                        <p className="text-2xl font-extrabold text-red-600">₹{fmt(account?.balance)}</p>
                                    </div>
                                    <form onSubmit={handleWithdraw} className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Amount (₹) *</label>
                                            <input type="number" required min="1" max={Number(account?.balance)} value={withdrawAmt} onChange={e => setWithdrawAmt(e.target.value)} className={inp} placeholder="Enter amount" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                            <input type="text" value={withdrawDesc} onChange={e => setWithdrawDesc(e.target.value)} className={inp} placeholder="e.g. Personal expense" />
                                        </div>
                                        <button type="submit" disabled={actionLoading} className={`w-full py-3 rounded-xl font-semibold flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white transition`}>
                                            {actionLoading ? 'Processing...' : <><TrendingDown size={18} /> Withdraw Now</>}
                                        </button>
                                    </form>
                                </div>
                            </div>
                        )}

                        {/* â•â•â• STATEMENTS TAB â•â•â• */}
                        {activeTab === 'statements' && (
                            <div className="bg-white rounded-2xl shadow border border-gray-100">
                                <div className="p-6 border-b">
                                    <div className="flex flex-wrap gap-3 items-center justify-between mb-4">
                                        <h3 className="font-bold text-gray-900 text-lg">Account Statement</h3>
                                        <button onClick={generatePDF} disabled={transactions.length === 0}
                                            className="btn-primary text-xs py-1.5 px-4 rounded-lg flex items-center gap-1.5 shadow-sm disabled:opacity-50">
                                            <ArrowDownLeft size={14} className="rotate-45" /> Download PDF
                                        </button>
                                    </div>
                                    <div className="flex gap-2 flex-wrap">
                                        {[['all', `All (${transactions.length})`], ['credit', `Credit (${transactions.filter(t => t.toAccount === account?.accountNumber && t.type !== 'transfer').length})`], ['debit', `Debit (${transactions.filter(t => t.fromAccount === account?.accountNumber).length})`]].map(([f, label]) => (
                                            <button key={f} onClick={() => { setStmtFilter(f); setStmtPage(1); }}
                                                className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border transition-all ${stmtFilter === f ? f === 'credit' ? 'bg-green-600 text-white border-green-600' : f === 'debit' ? 'bg-red-500 text-white border-red-500' : 'bg-primary text-white border-primary' : 'bg-white text-gray-500 border-gray-200 hover:border-gray-400'
                                                    }`}>{label}</button>
                                        ))}
                                    </div>
                                </div>
                                {(() => {
                                    const filtered = transactions.filter(t => {
                                        const isCredit = t.toAccount === account?.accountNumber && t.type !== 'transfer';
                                        if (stmtFilter === 'credit') return isCredit;
                                        if (stmtFilter === 'debit') return !isCredit;
                                        return true;
                                    });
                                    if (filtered.length === 0) return (
                                        <div className="text-center py-16 text-gray-400">
                                            <History size={48} className="mx-auto mb-3 opacity-30" />
                                            <p>No transactions found</p>
                                        </div>
                                    );
                                    return (
                                        <>
                                            <div className="overflow-x-auto">
                                                <table className="w-full text-sm">
                                                    <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
                                                        <tr>
                                                            <th className="px-6 py-3 text-left">Date</th>
                                                            <th className="px-6 py-3 text-left">Description</th>
                                                            <th className="px-6 py-3 text-left">Type</th>
                                                            <th className="px-6 py-3 text-left">Reference</th>
                                                            <th className="px-6 py-3 text-right">Amount</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-gray-50">
                                                        {filtered.slice((stmtPage - 1) * STMT_PER_PAGE, stmtPage * STMT_PER_PAGE).map((t, i) => {
                                                            const isCredit = t.toAccount === account?.accountNumber && t.type !== 'transfer';
                                                            return (
                                                                <tr key={i} className="hover:bg-gray-50 transition">
                                                                    <td className="px-6 py-4 text-gray-500 whitespace-nowrap">
                                                                        {fmtDateTime(t.createdAt)}
                                                                    </td>
                                                                    <td className="px-6 py-4 font-medium text-gray-800">{t.description || 'Transaction'}</td>
                                                                    <td className="px-6 py-4">
                                                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${isCredit ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                                            {isCredit ? 'Credit' : 'Debit'}
                                                                        </span>
                                                                    </td>
                                                                    <td className="px-6 py-4 font-mono text-xs text-gray-400">{t.transactionId}</td>
                                                                    <td className={`px-6 py-4 text-right font-bold ${isCredit ? 'text-green-600' : 'text-red-500'}`}>
                                                                        {isCredit ? '+' : '-'}₹{fmt(t.amount)}
                                                                    </td>
                                                                </tr>
                                                            );
                                                        })}
                                                    </tbody>
                                                </table>
                                            </div>
                                            {
                                                filtered.length > STMT_PER_PAGE && (
                                                    <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 bg-gray-50/50">
                                                        <span className="text-sm text-gray-500">
                                                            Showing {(stmtPage - 1) * STMT_PER_PAGE + 1} to {Math.min(stmtPage * STMT_PER_PAGE, filtered.length)} of {filtered.length} entries
                                                        </span>
                                                        <div className="flex gap-2">
                                                            <button onClick={() => setStmtPage(p => Math.max(1, p - 1))} disabled={stmtPage === 1} className="px-3 py-1.5 text-sm font-medium border border-gray-200 rounded-lg bg-white disabled:opacity-50 hover:bg-gray-50 transition">
                                                                Previous
                                                            </button>
                                                            <button onClick={() => setStmtPage(p => Math.min(Math.ceil(filtered.length / STMT_PER_PAGE), p + 1))} disabled={stmtPage >= Math.ceil(filtered.length / STMT_PER_PAGE)} className="px-3 py-1.5 text-sm font-medium border border-gray-200 rounded-lg bg-white disabled:opacity-50 hover:bg-gray-50 transition">
                                                                Next
                                                            </button>
                                                        </div>
                                                    </div>
                                                )
                                            }
                                        </>
                                    );
                                })()}
                            </div>
                        )}

                        {/* â•â•â• TRANSFER TAB â•â•â• */}
                        {activeTab === 'transfer' && (
                            <div className="max-w-md mx-auto">
                                <div className="bg-white rounded-2xl shadow border border-gray-100 p-8">
                                    <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center mb-4">
                                        <Send size={28} className="text-blue-600" />
                                    </div>
                                    <h2 className="text-xl font-bold text-gray-800 mb-1">Fund Transfer</h2>
                                    <p className="text-gray-400 text-sm mb-6">Transfer money to another Kisan Bank account</p>
                                    <div className="bg-blue-50 rounded-xl p-4 mb-6">
                                        <p className="text-xs text-gray-500">Available Balance</p>
                                        <p className="text-2xl font-extrabold text-blue-700">₹{fmt(account?.balance)}</p>
                                    </div>
                                    <form onSubmit={handleTransfer} className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">To Account Number *</label>
                                            <input type="text" required value={transferTo} onChange={e => setTransferTo(e.target.value)} className={inp} placeholder="Enter recipient account number" />
                                            {verifiedRecipient && (
                                                <div className="mt-1 flex items-center gap-2 px-1">
                                                    {verifiedRecipient.loading ? (
                                                        <RefreshCw size={12} className="text-blue-500 animate-spin" />
                                                    ) : verifiedRecipient.name ? (
                                                        <div className="flex items-center gap-1.5 text-green-600 bg-green-50 px-2 py-1 rounded-lg">
                                                            <CheckCircle size={14} />
                                                            <span className="text-xs font-bold uppercase tracking-tight">{verifiedRecipient.name}</span>
                                                        </div>
                                                    ) : (
                                                        <span className="text-xs text-red-500 font-medium">Account not found</span>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Amount (₹) *</label>
                                            <input type="number" required min="1" max={Number(account?.balance)} value={transferAmt} onChange={e => setTransferAmt(e.target.value)} className={inp} placeholder="Enter amount to transfer" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">Payment Type</label>
                                            <div className="grid grid-cols-3 gap-2">
                                                {['IMPS', 'NEFT', 'RTGS'].map(type => (
                                                    <button
                                                        key={type}
                                                        type="button"
                                                        onClick={() => setPaymentType(type)}
                                                        className={`py-2 px-3 rounded-xl border-2 text-xs font-bold transition-all ${paymentType === type ? 'border-primary bg-primary text-white shadow-md' : 'border-gray-100 bg-gray-50 text-gray-400 hover:border-gray-200'}`}
                                                    >
                                                        {type}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Remarks</label>
                                            <input type="text" value={transferDesc} onChange={e => setTransferDesc(e.target.value)} className={inp} placeholder="e.g. Rent payment" />
                                        </div>
                                        <button type="submit" disabled={actionLoading} className={btnPrimary}>
                                            {actionLoading ? 'Transferring...' : <><Send size={18} /> Transfer Now</>}
                                        </button>
                                    </form>
                                </div>
                            </div>
                        )}
                        {/* â•â•â• SUPPORT TAB â•â•â• */}
                        {activeTab === 'support' && (
                            <div className="space-y-6 max-w-2xl mx-auto">
                                <div className="bg-white rounded-2xl shadow border border-gray-100 p-8 text-center ring-1 ring-blue-50">
                                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <LifeBuoy size={32} className="text-blue-600" />
                                    </div>
                                    <h2 className="text-2xl font-bold text-gray-800 mb-2">How can we help you?</h2>
                                    <p className="text-gray-500 mb-8 text-sm">Our team is here to assist you 24/7 with your banking needs.</p>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                                        <div className="p-4 border border-gray-100 rounded-xl hover:bg-gray-50 transition cursor-pointer">
                                            <p className="font-bold text-gray-800 text-sm mb-1">Customer Care</p>
                                            <p className="text-xs text-primary font-mono">1800-123-KISAN</p>
                                        </div>
                                        <button onClick={() => setShowSupportModal(true)} className="p-4 border border-gray-100 rounded-xl hover:bg-gray-50 transition block text-left w-full">
                                            <p className="font-bold text-gray-800 text-sm mb-1">Email Support</p>
                                            <p className="text-xs text-primary font-mono">msaabhiram@gmail.com</p>
                                        </button>
                                    </div>
                                </div>

                                <div className="bg-white rounded-2xl shadow border border-gray-100 p-6">
                                    <h3 className="font-bold text-gray-800 mb-4 border-b pb-2">Frequently Asked Questions</h3>
                                    <div className="space-y-4">
                                        {[
                                            { q: "How do I change my MPIN?", a: "Go to Profile > Security Settings to reset your 6-digit transaction PIN." },
                                            { q: "What are the transfer limits?", a: "Current Daily limit is ₹1,00,000 for NEFT/RTGS and ₹25,000 for IMPS." },
                                            { q: "Is my account secure?", a: "Yes, we use bank-grade 256-bit encryption and multi-factor authentication." }
                                        ].map((faq, i) => (
                                            <div key={i} className="pb-4 border-b border-gray-50 last:border-0 last:pb-0">
                                                <p className="text-sm font-bold text-gray-800 mb-1 leading-tight">{faq.q}</p>
                                                <p className="text-xs text-gray-500 leading-relaxed">{faq.a}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="bg-blue-600 rounded-2xl p-6 text-white shadow-lg flex items-center justify-between relative overflow-hidden">
                                    <div className="absolute top-0 right-0 opacity-10 -rotate-12 translate-x-4 translate-y-4">
                                        <LifeBuoy size={120} />
                                    </div>
                                    <div className="relative z-10">
                                        <p className="font-bold text-lg">Need immediate assistance?</p>
                                        <p className="text-blue-100 text-xs">Chat with our AI assistant for quick resolutions.</p>
                                    </div>
                                    <button className="relative z-10 bg-white text-blue-600 px-4 py-2 rounded-xl font-bold text-xs shadow-sm hover:bg-blue-50 transition active:scale-95">
                                        Start Chat
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </motion.div>
            </main>
            {/* Support Form Modal */}
            {
                showSupportModal && (
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4">
                        <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden">
                            <div className="bg-primary text-white p-5 flex justify-between items-center">
                                <h3 className="font-bold text-lg">Contact Support</h3>
                                <button onClick={() => setShowSupportModal(false)} className="text-white hover:text-red-300 bg-transparent p-1"><X size={24} /></button>
                            </div>
                            <div className="p-6">
                                {supportStatus && (
                                    <div className={`p-3 rounded-lg mb-4 text-sm ${supportStatus.type === 'error' ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                                        {supportStatus.msg}
                                    </div>
                                )}
                                <form onSubmit={handleSupportSubmit} className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                                        <input
                                            type="text"
                                            required
                                            value={supportForm.subject}
                                            onChange={(e) => setSupportForm({ ...supportForm, subject: e.target.value })}
                                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none"
                                            placeholder="Briefly describe your issue"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                                        <textarea
                                            required
                                            rows="5"
                                            value={supportForm.message}
                                            onChange={(e) => setSupportForm({ ...supportForm, message: e.target.value })}
                                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none resize-none"
                                            placeholder="Provide details about the issue you are facing..."
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={isSubmittingSupport}
                                        className={`w-full py-3 rounded-xl font-bold text-white transition ${isSubmittingSupport ? 'bg-gray-400 cursor-not-allowed' : 'bg-primary hover:bg-blue-700'}`}
                                    >
                                        {isSubmittingSupport ? 'Sending...' : 'Send to Support'}
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                )
            }

            {/* Service Action Modal */}
            {
                selectedService && (
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4">
                        <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
                            <div className="bg-gradient-to-r from-primary to-blue-700 text-white p-5 flex justify-between items-center">
                                <div className="flex items-center gap-3">
                                    {React.createElement(selectedService.icon, { size: 24 })}
                                    <h3 className="font-bold text-lg">{selectedService.label}</h3>
                                </div>
                                <button onClick={() => setSelectedService(null)} className="text-white hover:text-red-200 transition-colors bg-transparent p-1"><X size={24} /></button>
                            </div>
                            <div className="p-6">
                                {serviceStatus.msg && (
                                    <div className={`p-3 rounded-xl mb-4 text-sm font-medium flex items-center gap-2 ${serviceStatus.type === 'error' ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-green-50 text-green-600 border border-green-100'}`}>
                                        {serviceStatus.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
                                        {serviceStatus.msg}
                                    </div>
                                )}
                                <form onSubmit={handleServiceSubmit} className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            {selectedService.label?.toLowerCase() === 'bill pay' ? 'Consumer/Account ID *' :
                                                selectedService.label?.toLowerCase() === 'recharge' ? 'Mobile Number *' :
                                                    selectedService.label?.toLowerCase() === 'insurance' ? 'Policy Number *' : 'PAN/GST Number *'}
                                        </label>
                                        <input
                                            type={selectedService.label?.toLowerCase() === 'recharge' ? 'tel' : 'text'}
                                            required
                                            value={serviceFormData.id}
                                            onChange={(e) => setServiceFormData({ ...serviceFormData, id: e.target.value })}
                                            className={inp}
                                            placeholder={selectedService.label?.toLowerCase() === 'recharge' ? 'Enter mobile number' : 'Enter details'}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Provider/Category *</label>
                                        <select
                                            required
                                            className={inp}
                                            value={serviceFormData.provider}
                                            onChange={(e) => setServiceFormData({ ...serviceFormData, provider: e.target.value })}
                                        >
                                            <option value="">Select Provider</option>
                                            {selectedService.label?.toLowerCase() === 'bill pay' && <>
                                                <option value="Electricity">Electricity Board</option>
                                                <option value="Water">Water Department</option>
                                                <option value="Gas">Gas Petroleum</option>
                                                <option value="Internet">Internet/ISP</option>
                                                <option value="Broadband">Broadband</option>
                                                <option value="Cable">Cable TV</option>
                                                <option value="Rent">Rent / Maintenance</option>
                                                <option value="Mobile">Mobile Postpaid</option>
                                                <option value="DTH">DTH</option>
                                            </>}
                                            {selectedService.label?.toLowerCase() === 'recharge' && <>
                                                <option value="Jio">Reliance Jio</option>
                                                <option value="Airtel">Bharti Airtel</option>
                                                <option value="BSNL">BSNL</option>
                                                <option value="Vi">Vodafone Idea</option>
                                            </>}
                                            {selectedService.label?.toLowerCase() === 'insurance' && <>
                                                <option value="LIC">LIC of India</option>
                                                <option value="HDFC">HDFC Ergo</option>
                                                <option value="ICICI">ICICI Lombard</option>
                                                <option value="BajajAllianz">Bajaj Allianz</option>
                                                <option value="SBI">SBI General</option>
                                                <option value="TATA">Tata AIG</option>
                                                <option value="NewIndia">New India Assurance</option>
                                                <option value="Niva">Niva Bupa (Now Niva)</option>
                                                <option value="StarHealth">Star Health</option>
                                                <option value="Reliance">Reliance General</option>
                                                <option value="Crop">PM Fasal Bima (Crop Insurance)</option>
                                            </>}
                                            {selectedService.label?.toLowerCase() === 'tax (gst)' && <>
                                                <option value="GST">GST Payment</option>
                                                <option value="IncomeTax">Income Tax (Self)</option>
                                                <option value="Property">Property Tax</option>
                                            </>}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Amount (₹)</label>
                                        <input
                                            type="number"
                                            required
                                            min="1"
                                            max={account?.balance}
                                            value={serviceFormData.amount}
                                            onChange={(e) => setServiceFormData({ ...serviceFormData, amount: e.target.value })}
                                            className={inp}
                                            placeholder="0.00"
                                        />
                                        <p className="text-[10px] text-gray-400 mt-1">Available: ₹{fmt(account?.balance)}</p>
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={isProcessingService || !serviceFormData.amount || !serviceFormData.provider}
                                        className={`${btnPrimary} ${isProcessingService ? 'bg-gray-400' : 'bg-primary hover:bg-blue-700'} mt-2 shadow-lg shadow-blue-900/10`}
                                    >
                                        {isProcessingService ? 'Processing...' : `Pay ₹${serviceFormData.amount || '0'} Now`}
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                )
            }
        </div >
    );
}
