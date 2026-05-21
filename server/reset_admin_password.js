const { Sequelize } = require('sequelize');
const bcrypt = require('bcryptjs');

const sequelize = new Sequelize('kisan_bank', 'system', 'Abhi@123', {
    host: 'localhost',
    port: 3307,
    dialect: 'mysql'
});

async function resetPass() {
    try {
        await sequelize.authenticate();
        console.log('Database connected.');

        const email = 'msaabhiram@gmail.com';
        const newPassword = 'Password123!';
        
        const hashed = await bcrypt.hash(newPassword, 10);
        
        const [results] = await sequelize.query(`UPDATE users SET password = ? WHERE email = ?`, {
            replacements: [hashed, email]
        });

        if (results.affectedRows > 0 || results.changedRows > 0) {
            console.log(`\n✅ Password successfully updated for ${email}`);
            console.log(`Your new password is: ${newPassword}`);
        } else {
            console.log(`\n⚠️  Could not find user with email ${email} in the database.`);
        }
    } catch(err) {
        console.error('Error:', err.message);
    } finally {
        await sequelize.close();
    }
}

resetPass();
