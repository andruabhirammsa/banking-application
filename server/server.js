const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/bank', require('./routes/bankRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/loan', require('./routes/loanRoutes'));
app.use('/api/support', require('./routes/supportRoutes'));

// Load models so they are synced to DB on startup
require('./models/Customer');


const { connectDB } = require('./config/database');

const PORT = process.env.PORT || 5000;

connectDB()
    .then(() => {
        app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
    })
    .catch(err => console.error('Could not connect to MySQL', err));

app.get('/', (req, res) => {
    res.send('Kisan Bank API is running...');
});
