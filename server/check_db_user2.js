const { Sequelize } = require('sequelize');
const sequelize = new Sequelize('kisan_bank', 'system', 'Abhi@123', {
    host: 'localhost',
    port: 3307,
    dialect: 'mysql'
});

async function run() {
    try {
        const [users] = await sequelize.query("SELECT * FROM users WHERE id = 2");
        console.log("User:", users);

        const [accounts] = await sequelize.query("SELECT * FROM accounts WHERE userId = 2");
        console.log("Accounts:", accounts);

        if (accounts.length > 0) {
            const accNum = accounts[0].accountNumber;
            const [transactions] = await sequelize.query(`SELECT * FROM transactions WHERE fromAccount = '${accNum}' OR toAccount = '${accNum}'`);
            console.log("Transactions:", transactions.length);
        }

        const [customers] = await sequelize.query("SELECT * FROM customers_information WHERE mobile = ?", {
            replacements: [users[0].phone]
        });
        console.log("Customer Profile:", customers);

    } catch (e) {
        console.error(e);
    } finally {
        await sequelize.close();
    }
}
run();
