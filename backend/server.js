const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

const User = require('./models/User');
const Category = require('./models/Category');

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Request logging middleware
app.use((req, res, next) => {
    console.log(`${req.method} ${req.originalUrl}`, req.body);
    next();
});

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/research', require('./routes/researchRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/datasets', require('./routes/datasetRoutes'));
app.use('/api/graph-configs', require('./routes/graphConfigRoutes'));
app.use('/api/research-content', require('./routes/researchContentRoutes'));
app.use('/api/changelog', require('./routes/changeLogRoutes'));

// Seed default admin user if configured
async function ensureAdminUser() {
    try {
        const adminEmail = process.env.ADMIN_EMAIL || 'admin@biodata.com';
        const adminPassword = process.env.ADMIN_PASSWORD;
        if (!adminPassword) {
            console.warn('ADMIN_PASSWORD not configured - skipping admin user seeding');
            return;
        }
        const existing = await User.findOne({ email: adminEmail });
        if (existing) {
            console.log('Admin user already exists:', adminEmail);
            return;
        }
        await User.create({
            username: 'Admin',
            email: adminEmail,
            password: adminPassword,
            role: 'admin',
            status: 'active',
        });
        console.log('Seeded default admin user:', adminEmail);
    } catch (err) {
        console.error('Failed to seed admin user:', err.message);
    }
}

// Seed default categories
async function ensureDefaultCategories() {
    try {
        const count = await Category.countDocuments();
        if (count === 0) {
            const defaults = ["Genetics", "Microbiology", "Ecology"];
            await Category.insertMany(defaults.map(name => ({ name })));
            console.log('Seeded default categories:', defaults.join(', '));
        }
    } catch (err) {
        console.error('Failed to seed categories:', err.message);
    }
}

// Start Server
const startServer = async () => {
    try {
        // Connect to Database first
        await connectDB();

        // Seed data only after connection is successful
        await ensureAdminUser();
        await ensureDefaultCategories();

        const PORT = process.env.PORT || 5000;
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (err) {
        console.error('Failed to start server:', err.message);
        process.exit(1);
    }
};

startServer();
