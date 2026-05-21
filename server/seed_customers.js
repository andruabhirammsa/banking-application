const { sequelize } = require('./config/database');
const Customer = require('./models/Customer');

const firstNames = ['Aarav', 'Vivaan', 'Aditya', 'Vihaan', 'Arjun', 'Sai', 'Reyansh', 'Ayaan', 'Krishna', 'Ishaan', 'Shaurya', 'Atharv', 'Advik', 'Pranav', 'Rishi', 'Karan', 'Vikram', 'Anil', 'Suresh', 'Ramesh', 'Raju', 'Gopal', 'Hari', 'Mahesh', 'Ashok', 'Prakash', 'Sunil', 'Ajay', 'Vijay', 'Rahul'];
const lastNames = ['Sharma', 'Patel', 'Kumar', 'Singh', 'Reddy', 'Rao', 'Das', 'Gupta', 'Yadav', 'Joshi', 'Mishra', 'Chauhan', 'Verma', 'Nair', 'Menon', 'Pillai', 'Iyer', 'Naidu', 'Gowda', 'Desai'];

const occupations = ['Farmer', 'Agriculture', 'Dairy Farming', 'Small Business', 'Trading', 'Daily Wager', 'Teacher', 'Artisan'];
const addresses = ['Hyderabad', 'Warangal', 'Nizamabad', 'Khammam', 'Karimnagar', 'Mahabubnagar', 'Suryapet', 'Village A', 'Village B', 'Village C'];

function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getRandomString(length, chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789') {
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(getRandomInt(0, chars.length - 1));
    }
    return result;
}

async function seedCustomers() {
    try {
        await sequelize.authenticate();
        console.log('Database connected.');

        // Get current max values to avoid collisions
        let baseMobile = 9000000000 + Date.now() % 100000;
        let baseAadhaar = 100000000000 + Date.now() % 100000;
        let baseAccount = 200000000000 + Date.now() % 100000;

        let insertedCount = 0;
        for (let i = 0; i < 30; i++) {
            const firstName = firstNames[getRandomInt(0, firstNames.length - 1)];
            const lastName = lastNames[getRandomInt(0, lastNames.length - 1)];
            // Make name unique
            const name = `${firstName} ${lastName} ${getRandomString(4, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ')}`;
            const age = getRandomInt(20, 65);
            const dob = new Date(new Date().getFullYear() - age, getRandomInt(0, 11), getRandomInt(1, 28)).toISOString().split('T')[0];
            const mobile = (baseMobile + i).toString();
            const aadhaar = (baseAadhaar + i).toString();
            
            // PAN format: 5 letters, 4 numbers, 1 letter
            const pan = getRandomString(5, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') + getRandomString(4, '0123456789') + getRandomString(1, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ');
            
            const address = addresses[getRandomInt(0, addresses.length - 1)];
            const balance = getRandomInt(100, 50000) + Math.random();
            const motherName = 'Mrs. ' + lastNames[getRandomInt(0, lastNames.length - 1)];
            const fatherName = 'Mr. ' + lastNames[getRandomInt(0, lastNames.length - 1)];
            const occupation = occupations[getRandomInt(0, occupations.length - 1)];
            const accountNumber = (baseAccount + i).toString();

            try {
                await Customer.create({
                    name,
                    age,
                    dob,
                    mobile,
                    aadhaar,
                    pan,
                    address,
                    balance: balance.toFixed(2),
                    motherName,
                    fatherName,
                    occupation,
                    accountNumber
                });
                insertedCount++;
            } catch (err) {
                console.log(`Failed to insert record ${i + 1}:`, err.message);
            }
        }
        
        console.log(`Successfully added ${insertedCount} members to customers_information table.`);

    } catch (e) {
        console.error('An error occurred:', e);
    } finally {
        await sequelize.close();
        process.exit(0);
    }
}

seedCustomers();
