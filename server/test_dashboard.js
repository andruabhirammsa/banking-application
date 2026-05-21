const jwt = require('jsonwebtoken');
require('dotenv').config();

const token = jwt.sign({ id: 2, role: 'customer' }, process.env.JWT_SECRET, { expiresIn: '1d' });

async function test(path) {
    try {
        const res = await fetch(`http://localhost:5000/api/bank${path}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.status !== 200) {
            console.log(`ERROR: ${path} | STATUS: ${res.status} | DATA:`, JSON.stringify(data));
        } else {
            console.log(`SUCCESS: ${path} | DATA size: ${JSON.stringify(data).length}`);
        }
    } catch (e) {
        console.error(`PATH: ${path} | FAILED:`, e.message);
    }
}

async function run() {
    await test('/summary');
    await test('/transactions');
    await test('/profile');
}
run();
