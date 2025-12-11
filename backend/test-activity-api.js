const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const AuthorActivityLog = require('./models/AuthorActivityLog');

dotenv.config();

const testAPI = async () => {
    try {
        await connectDB();
        
        // Check collection name
        console.log('Collection name:', AuthorActivityLog.collection.name);
        
        // Count documents
        const count = await AuthorActivityLog.countDocuments();
        console.log('Total activity logs:', count);
        
        // Fetch all logs
        const logs = await AuthorActivityLog.find().sort('-createdAt').limit(10);
        console.log('\n=== Activity Logs ===');
        logs.forEach(log => {
            console.log({
                author: log.authorName,
                action: log.action,
                targetType: log.targetType,
                timestamp: log.createdAt
            });
        });
        
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

testAPI();
