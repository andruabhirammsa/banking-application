const { Sequelize } = require('sequelize');
const sequelize = new Sequelize('kisan_bank', 'system', 'Abhi@123', {
    host: 'localhost',
    port: 3307,
    dialect: 'mysql'
});

async function check(table) {
    try {
        const [results] = await sequelize.query(`DESCRIBE ${table}`);
        console.log(`Table: ${table}`);
        console.table(results.map(r => ({ Field: r.Field, Type: r.Type })));
    } catch (e) {
        console.error(`Error describing ${table}:`, e.message);
    }
}

async function run() {
    await check('users');
    await check('accounts');
    await check('transactions');
    await check('customers_information');
    await sequelize.close();
}
run();
