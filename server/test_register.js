const axios = require('axios');

async function run() {
    try {
        const response = await axios.post('http://localhost:5000/api/auth/register', {
            fullName: "Abhiram",
            email: "Abhiram@gmail.com",
            phone: "9876543210",
            aadhaar: "123412341234",
            pan: "ABCDE1234F",
            address: "Hyd",
            password: "Abhi@#123",
            age: 25,
            dob: "1999-01-01"
        });
        console.log("Registration successful:", response.data);
    } catch (e) {
        console.error("Registration failed:", e.response ? e.response.data : e.message);
    }
}
run();
