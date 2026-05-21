const { sequelize } = require('./config/database');
const User = require('./models/User');
const Account = require('./models/Account');
const Customer = require('./models/Customer');

async function repair() {
    try {
        await sequelize.authenticate();
        console.log('DB connected.');

        const customers = await Customer.findAll();
        let fixedCount = 0;

        for (const customer of customers) {
            // Check if account already exists
            const existingAccount = await Account.findOne({ where: { accountNumber: customer.accountNumber } });
            
            if (!existingAccount) {
                // Determine email
                const email = customer.mobile + '@dummy.com';
                
                // Create user
                let user;
                try {
                    user = await User.findOne({ where: { email } });
                    if (!user) {
                        user = await User.create({
                            fullName: customer.name,
                            email,
                            phone: customer.mobile,
                            aadhaar: customer.aadhaar,
                            pan: customer.pan,
                            address: customer.address || 'Unknown',
                            password: 'Password123!', // Hook will hash it
                            role: 'customer',
                            status: 'active'
                        });
                    }
                } catch (userErr) {
                    console.error('Error creating user for:', customer.name, userErr.message);
                    continue; // skip creating account if user creation fails
                }

                // Create account
                try {
                    await Account.create({
                        userId: user.id,
                        accountNumber: customer.accountNumber,
                        balance: customer.balance,
                        accountType: 'savings',
                        status: 'active'
                    });
                    fixedCount++;
                } catch (accErr) {
                    console.error('Error creating account for:', customer.name, accErr.message);
                }
            }
        }
        console.log(`Successfully repaired and created ${fixedCount} missing accounts.`);
    } catch (err) {
        console.error('Fatal error:', err);
    } finally {
        await sequelize.close();
        process.exit(0);
    }
}

repair();
