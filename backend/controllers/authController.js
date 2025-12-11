const User = require('../models/User');
const AuthorActivityLog = require('../models/AuthorActivityLog');

// @desc    Register a new user - DISABLED (only admin/author login)
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
    // User registration is disabled - only admin and author roles allowed
    return res.status(403).json({ 
        message: 'User registration is disabled. Please use admin or author login.' 
    });
};

const loginUser = async (req, res) => {
    const { email, password, role } = req.body;
    console.log('Login attempt:', { email, role });

    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Check if user is active
        if (user.status === 'inactive') {
            return res.status(401).json({ message: 'User account is inactive' });
        }

        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Check if user role matches requested role
        if (role && user.role !== role) {
            return res.status(401).json({ message: `Invalid credentials for ${role} role` });
        }

        // Log author login activity
        if (user.role === 'author') {
            await AuthorActivityLog.create({
                authorId: user._id,
                authorName: user.username,
                action: 'LOGIN',
                targetType: 'auth',
            });
        }

        return res.json({
            user: {
                _id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
            },
            token: user._id.toString(),
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: error.message });
    }
};

const getMe = async (req, res) => {
    try {
        const authHeader = req.headers['authorization'] || req.headers['Authorization'];
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ message: 'Not authorized' });
        }
        const token = authHeader.substring(7);
        if (!token) {
            return res.status(401).json({ message: 'Not authorized' });
        }
        const user = await User.findById(token);
        if (!user) {
            return res.status(401).json({ message: 'Not authorized' });
        }
        return res.json({
            user: {
                _id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
            }
        });
    } catch (error) {
        console.error('GetMe error:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Admin creates an author account
// @route   POST /api/auth/create-author
// @access  Admin
const createAuthorByAdmin = async (req, res) => {
    try {
        const authHeader = req.headers['authorization'] || req.headers['Authorization'];
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ message: 'Not authorized' });
        }
        const token = authHeader.substring(7);
        const adminUser = await User.findById(token);
        if (!adminUser || adminUser.role !== 'admin') {
            return res.status(403).json({ message: 'Forbidden. Admin role required.' });
        }

        const { name, email, password } = req.body;
        if (!email || !password || !name) {
            return res.status(400).json({ message: 'Missing fields' });
        }

        const existing = await User.findOne({ email });
        if (existing) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const user = await User.create({
            username: name,
            email,
            password,
            role: 'author',
            status: 'active',
        });

        return res.status(201).json({
            user: {
                _id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
            }
        });
    } catch (error) {
        console.error('createAuthorByAdmin error:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Admin lists authors
// @route   GET /api/auth/authors
// @access  Admin
const listAuthorsByAdmin = async (req, res) => {
    try {
        const authHeader = req.headers['authorization'] || req.headers['Authorization'];
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ message: 'Not authorized' });
        }
        const token = authHeader.substring(7);
        const adminUser = await User.findById(token);
        if (!adminUser || adminUser.role !== 'admin') {
            return res.status(403).json({ message: 'Forbidden. Admin role required.' });
        }

        const users = await User.find({ role: 'author' }).select('_id username email status createdAt updatedAt');
        res.json(users);
    } catch (error) {
        console.error('listAuthorsByAdmin error:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Admin deactivates/reactivates an author
// @route   PUT /api/auth/authors/:id/status
// @access  Admin
const updateAuthorStatus = async (req, res) => {
    try {
        const authHeader = req.headers['authorization'] || req.headers['Authorization'];
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ message: 'Not authorized' });
        }
        const token = authHeader.substring(7);
        const adminUser = await User.findById(token);
        if (!adminUser || adminUser.role !== 'admin') {
            return res.status(403).json({ message: 'Forbidden. Admin role required.' });
        }

        const { id } = req.params;
        const { status } = req.body;

        if (!['active', 'inactive'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        const user = await User.findByIdAndUpdate(
            id,
            { status },
            { new: true }
        ).select('_id username email status');

        if (!user) {
            return res.status(404).json({ message: 'Author not found' });
        }

        res.json(user);
    } catch (error) {
        console.error('updateAuthorStatus error:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Admin resets author password
// @route   PUT /api/auth/authors/:id/password
// @access  Admin
const resetAuthorPassword = async (req, res) => {
    try {
        const authHeader = req.headers['authorization'] || req.headers['Authorization'];
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ message: 'Not authorized' });
        }
        const token = authHeader.substring(7);
        const adminUser = await User.findById(token);
        if (!adminUser || adminUser.role !== 'admin') {
            return res.status(403).json({ message: 'Forbidden. Admin role required.' });
        }

        const { id } = req.params;
        const { password } = req.body;

        if (!password || password.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters' });
        }

        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ message: 'Author not found' });
        }

        user.password = password;
        await user.save();

        res.json({ message: 'Password reset successfully' });
    } catch (error) {
        console.error('resetAuthorPassword error:', error);
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    registerUser,
    loginUser,
    getMe,
    createAuthorByAdmin,
    listAuthorsByAdmin,
    updateAuthorStatus,
    resetAuthorPassword,
};

