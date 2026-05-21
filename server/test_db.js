const { Sequelize } = require('sequelize');
const sequelize = new Sequelize('kisan_bank', 'system', 'Abhi@123', {
    host: 'localhost',
    port: 3307,
    dialect: 'mysql'
});

async function run() {
    try {
        const [results] = await sequelize.query("SELECT email FROM users WHERE email='Abhiram@gmail.com'");
        if (results.length === 0) {
            console.log("USER_NOT_FOUND");
        } else {
            console.log("USER_FOUND", results[0].email);
        }
    } catch (e) {
        console.error(e);
    } finally {
        await sequelize.close();
    }
}
run();
