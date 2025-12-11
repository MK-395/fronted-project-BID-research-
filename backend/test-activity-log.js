const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const AuthorActivityLog = require('./models/AuthorActivityLog');
const User = require('./models/User');

dotenv.config();

const testActivityLog = async () => {
    try {
        await connectDB();
        
        // Find an author user
        const author = await User.findOne({ role: 'author' });
        
        if (!author) {
            console.log('No author found. Creating test author...');
            const testAuthor = await User.create({
                username: 'Test Author',
                email: 'testauthor@test.com',
                password: 'test123',
                role: 'author',
                status: 'active',
            });
            
            // Log test activity
            await AuthorActivityLog.create({
                authorId: testAuthor._id,
                authorName: testAuthor.username,
                action: 'LOGIN',
                targetType: 'auth',
            });
            
            console.log('Test author created and login activity logged');
        } else {
            // Log test activity for existing author
            await AuthorActivityLog.create({
                authorId: author._id,
                authorName: author.username,
                action: 'LOGIN',
                targetType: 'auth',
            });
            
            console.log(`Login activity logged for ${author.username}`);
        }
        
        // Fetch and display all activity logs
        const logs = await AuthorActivityLog.find()
            .sort('-createdAt')
            .limit(10);
        
        console.log('\n=== Recent Activity Logs ===');
        logs.forEach(log => {
            console.log(`${log.authorName} | ${log.action} | ${log.targetType} | ${log.createdAt}`);
        });
        
        process.exit(0);
    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
};

testActivityLog();
