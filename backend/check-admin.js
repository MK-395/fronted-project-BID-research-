const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const connectDB = require('./config/db');

dotenv.config();

const checkAdmin = async () => {
    try {
        await connectDB();
        const adminEmail = process.env.ADMIN_EMAIL || 'admin@biodata.com';
        
        console.log(`Checking for admin user: ${adminEmail}`);
        const admin = await User.findOne({ email: adminEmail });
        
        if (admin) {
            console.log('Admin user found:');
            console.log('- Email:', admin.email);
            console.log('- Username:', admin.username);
            console.log('- Role:', admin.role);
            console.log('- Status:', admin.status);
            console.log('- Created:', admin.createdAt);
            
            // Test password
            const testPassword = process.env.ADMIN_PASSWORD || 'admin123';
            const isMatch = await admin.matchPassword(testPassword);
            console.log(`- Password match test: ${isMatch ? 'SUCCESS' : 'FAILED'}`);
        } else {
            console.log('Admin user NOT found. Creating one...');
            const newAdmin = await User.create({
                username: 'Admin',
                email: adminEmail,
                password: process.env.ADMIN_PASSWORD || 'admin123',
                role: 'admin',
                status: 'active',
            });
            console.log('Admin user created:', newAdmin.email);
        }
        
        process.exit(0);
    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
};

checkAdmin();
