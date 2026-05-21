const { Sequelize } = require('sequelize');
const sequelize = new Sequelize('kisan_bank', 'system', 'Abhi@123', {
    host: 'localhost',
    port: 3307,
    dialect: 'mysql'
});

async function run() {
    const tables = ['users', 'accounts', 'transactions', 'customers_information'];
    for (const table of tables) {
        try {
            const [results] = await sequelize.query(`SHOW COLUMNS FROM ${table} LIKE 'updatedAt'`);
            if (results.length === 0) {
                console.log(`Table ${table} is MISSING updatedAt`);
            } else {
                console.log(`Table ${table} HAS updatedAt`);
            }
        } catch (e) {
            console.error(`Error checking ${table}:`, e.message);
        }
    }
    await sequelize.close();
}
run();
