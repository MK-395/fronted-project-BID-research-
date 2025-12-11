const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const connectDB = require('./config/db');

dotenv.config();

const resetAdmin = async () => {
    try {
        await connectDB();
        const adminEmail = process.env.ADMIN_EMAIL || 'admin@biodata.com';

        console.log(`Searching for user: ${adminEmail}`);
        const result = await User.deleteOne({ email: adminEmail });

        if (result.deletedCount > 0) {
            console.log('Successfully deleted admin user.');
        } else {
            console.log('Admin user not found.');
        }

        process.exit(0);
    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
};

resetAdmin();
