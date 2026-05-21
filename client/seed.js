import axios from 'axios';

// Use CommonJS-style require for Node.js compatibility without ESM config
const { default: axiosClient } = await import('axios');

const api = axiosClient.create({
    baseURL: 'http://127.0.0.1:5000/api',
    timeout: 10000
});

const users = [
    { fullName: 'Rajesh Kumar Sharma', email: 'rajesh.sharma@demo.in', phone: '9876543210', aadhaar: '123456789012', pan: 'ABCDE1234F', address: '123 Test St', password: 'demo123', role: 'customer' },
    { fullName: 'Priya Nair Pillai', email: 'priya.nair@demo.in', phone: '9876543211', aadhaar: '123456789013', pan: 'ABCDE1234G', address: '123 Test St', password: 'demo123', role: 'customer' },
    { fullName: 'Mohammed Farhan Khan', email: 'farhan.khan@demo.in', phone: '9876543212', aadhaar: '123456789014', pan: 'ABCDE1234H', address: '123 Test St', password: 'demo123', role: 'customer' },
    { fullName: 'New User', email: 'new.user@demo.in', phone: '9866860745', aadhaar: '123456789015', pan: 'ABCDE1234I', address: '123 Test St', password: 'demo123', role: 'customer' },
];

const spendingTransactions = [
    { type: 'withdraw', amount: 2000, description: 'ATM Withdrawal - MG Road Branch' },
    { type: 'withdraw', amount: 3500, description: 'D-Mart Grocery Store' },
    { type: 'withdraw', amount: 800, description: 'Zomato Food Delivery' },
    { type: 'withdraw', amount: 450, description: 'Netflix Monthly Subscription' },
    { type: 'withdraw', amount: 1200, description: 'Petrol - HP Fuel Station' },
];

async function seed() {
    console.log('=== Kisan Bank Data Seeder ===\n');

    for (const u of users) {
        console.log(`\n>>> Processing: ${u.fullName}`);

        // Register
        try {
            await api.post('/auth/register', u);
            console.log(`  ✓ Registered`);
        } catch (e) {
            const msg = e.response?.data?.message || e.message;
            console.log(`  ~ Registration: ${msg}`);
        }

        // Login
        let token = null;
        try {
            const loginRes = await api.post('/auth/login', { email: u.email, password: u.password });
            token = loginRes.data.token;
            console.log(`  ✓ Logged in`);
        } catch (e) {
            console.log(`  ✗ Login failed: ${e.message}`);
            continue;
        }

        const auth = { headers: { Authorization: `Bearer ${token}` } };

        // Always deposit a large amount first to ensure sufficient balance
        const salaryAmt = Math.floor(Math.random() * 30000) + 40000;
        try {
            await api.post('/bank/deposit', { amount: salaryAmt, description: 'Salary Credit - Monthly Disbursement' }, auth);
            console.log(`  ✓ Deposited ₹${salaryAmt} (Salary)`);
        } catch (e) {
            console.log(`  ✗ Deposit failed: ${e.response?.data || e.message}`);
        }

        // Small random deposit (bonus/cashback)
        const bonusAmt = Math.floor(Math.random() * 3000) + 500;
        try {
            await api.post('/bank/deposit', { amount: bonusAmt, description: 'Cashback & Referral Bonus' }, auth);
            console.log(`  ✓ Deposited ₹${bonusAmt} (Bonus)`);
        } catch (e) { /* ignore */ }

        // Spending transactions
        for (const tx of spendingTransactions.sort(() => 0.5 - Math.random()).slice(0, 3)) {
            try {
                await api.post('/bank/withdraw', { amount: tx.amount, description: tx.description }, auth);
                console.log(`  ✓ Withdraw ₹${tx.amount} — ${tx.description}`);
            } catch (e) {
                console.log(`  ~ ${tx.description}: ${e.response?.data || e.message}`);
            }
        }
    }

    console.log('\n=== Seeding Complete ===');
}

seed().catch(console.error);
