const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const uri = process.env.MONGO_URI;
        const dbName = process.env.DB_NAME || 'bid';
        if (!uri) {
            throw new Error('MONGO_URI not set');
        }
        const conn = await mongoose.connect(uri, { dbName });

        console.log(`MongoDB Connected: ${conn.connection.host} [db=${dbName}]`);
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

module.exports = connectDB;
