async function run() {
    try {
        const response = await fetch('http://localhost:5000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: "Abhiram@gmail.com",
                password: "Abhi@#123",
            })
        });
        const data = await response.json();
        console.log("Status:", response.status, "Data:", data);
    } catch (e) {
        console.error("Test failed:", e);
    }
}
run();
