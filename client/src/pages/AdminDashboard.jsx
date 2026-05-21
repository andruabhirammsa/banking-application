import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Users, CreditCard, Activity, Shield, LogOut } from 'lucide-react';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
    const { api, logout } = useAuth();
    const [customers, setCustomers] = useState([]);
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAdminData = async () => {
            try {
                const [custRes, transRes] = await Promise.all([
                    api.get('/admin/customers'),
                    api.get('/admin/transactions')
                ]);
                setCustomers(custRes.data);
                setTransactions(transRes.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchAdminData();
    }, [api]);

    const handleStatusUpdate = async (id, status) => {
        try {
            await api.patch(`/admin/customer/${id}/status`, { status });
            setCustomers(customers.map(c => c.id === id ? { ...c, status } : c));
        } catch (err) {
            toast.error('Failed to update status');
        }
    };

    if (loading) return <div className="p-20 text-center">Loading Admin Panel...</div>;

    return (
        <div className="min-h-screen bg-gray-100 flex">
            {/* Sidebar */}
            <aside className="w-64 bg-gray-900 text-white p-6 hidden md:block">
                <h2 className="text-2xl font-bold mb-10 text-secondary">Admin Portal</h2>
                <nav className="space-y-4">
                    <button className="flex items-center gap-3 w-full p-2 bg-gray-800 rounded"><Users size={18} /> Customers</button>
                    <button className="flex items-center gap-3 w-full p-2 hover:bg-gray-800 rounded"><Activity size={18} /> Transactions</button>
                    <button onClick={logout} className="flex items-center gap-3 w-full p-2 mt-20 text-red-400 hover:text-red-300"><LogOut size={18} /> Logout</button>
                </nav>
            </aside>

            {/* Main */}
            <main className="flex-1 p-6 overflow-y-auto">
                <h1 className="text-2xl font-bold mb-8 flex items-center gap-2">
                    <Shield className="text-secondary" /> Bank Administration
                </h1>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                    <div className="card flex items-center justify-between">
                        <div>
                            <p className="text-gray-500 text-sm">Total Customers</p>
                            <h3 className="text-3xl font-bold">{customers.length}</h3>
                        </div>
                        <Users size={40} className="text-blue-200" />
                    </div>
                    <div className="card flex items-center justify-between">
                        <div>
                            <p className="text-gray-500 text-sm">Total Transactions</p>
                            <h3 className="text-3xl font-bold">{transactions.length}</h3>
                        </div>
                        <CreditCard size={40} className="text-green-200" />
                    </div>
                </div>

                {/* Customers Table */}
                <section className="card mb-10 overflow-x-auto">
                    <h2 className="text-xl font-bold mb-6">Customer Management</h2>
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b">
                                <th className="pb-4">Name</th>
                                <th className="pb-4">Email</th>
                                <th className="pb-4">Aadhaar</th>
                                <th className="pb-4">Status</th>
                                <th className="pb-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {customers.map(cust => (
                                <tr key={cust.id} className="border-b last:border-0">
                                    <td className="py-4 font-medium">{cust.fullName}</td>
                                    <td className="py-4 text-gray-600">{cust.email}</td>
                                    <td className="py-4 font-mono text-sm">{cust.aadhaar}</td>
                                    <td className="py-4">
                                        <span className={`px-2 py-1 rounded text-xs font-bold ${cust.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                            {cust.status.toUpperCase()}
                                        </span>
                                    </td>
                                    <td className="py-4 text-right space-x-2">
                                        {cust.status === 'pending' && <button onClick={() => handleStatusUpdate(cust.id, 'active')} className="text-green-600 font-bold text-sm">Approve</button>}
                                        {cust.status === 'active' ?
                                            <button onClick={() => handleStatusUpdate(cust.id, 'frozen')} className="text-red-500 font-bold text-sm">Freeze</button> :
                                            cust.status === 'frozen' && <button onClick={() => handleStatusUpdate(cust.id, 'active')} className="text-blue-500 font-bold text-sm">Unfreeze</button>
                                        }
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </section>
            </main>
        </div>
    );
};

export default AdminDashboard;
