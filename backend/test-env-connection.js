const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load env vars
dotenv.config({ path: path.join(__dirname, '.env') });

const uri = process.env.MONGO_URI;
const port = process.env.PORT;

console.log('MONGO_URI from .env:', uri ? uri.replace(/:([^:@]+)@/, ':****@') : 'undefined'); // Hide password
console.log('PORT from .env:', port || 'undefined (will default to 5000)');

if (!uri) {
    console.error('MONGO_URI is not defined in .env');
    process.exit(1);
}

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(uri);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
        process.exit(0);
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

connectDB();
