const ChangeLog = require('../models/ChangeLog');
const AuthorActivityLog = require('../models/AuthorActivityLog');

// @desc    List all changelog entries (admin only)
// @route   GET /api/changelogs
// @access  Admin
const listChangeLogs = async (req, res) => {
    try {
        const { authorId, startDate, endDate, actionType, targetType, page = 1, limit = 20 } = req.query;

        const query = {};

        if (authorId) {
            query.authorId = authorId;
        }

        if (startDate || endDate) {
            query.createdAt = {};
            if (startDate) {
                query.createdAt.$gte = new Date(startDate);
            }
            if (endDate) {
                query.createdAt.$lte = new Date(endDate);
            }
        }

        if (actionType) {
            query.actionType = actionType;
        }

        if (targetType) {
            query.targetType = targetType;
        }

        const pageNum = Math.max(1, parseInt(page));
        const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
        const skip = (pageNum - 1) * limitNum;

        const total = await ChangeLog.countDocuments(query);
        const entries = await ChangeLog.find(query)
            .populate('authorId', 'username email')
            .sort('-createdAt')
            .skip(skip)
            .limit(limitNum);

        res.json({
            entries,
            pagination: {
                page: pageNum,
                limit: limitNum,
                total,
                pages: Math.ceil(total / limitNum),
            },
        });
    } catch (error) {
        console.error('Error listing changelogs:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get changelog entries for an author (author can see their own)
// @route   GET /api/changelogs/author/:authorId
// @access  Author (self) or Admin
const getAuthorChangeLogs = async (req, res) => {
    try {
        const { authorId } = req.params;
        const { page = 1, limit = 20 } = req.query;

        // Check authorization
        if (req.user.role !== 'admin' && req.user._id.toString() !== authorId) {
            return res.status(403).json({ message: 'Not authorized to view these logs' });
        }

        const pageNum = Math.max(1, parseInt(page));
        const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
        const skip = (pageNum - 1) * limitNum;

        const total = await ChangeLog.countDocuments({ authorId });
        const entries = await ChangeLog.find({ authorId })
            .sort('-createdAt')
            .skip(skip)
            .limit(limitNum);

        res.json({
            entries,
            pagination: {
                page: pageNum,
                limit: limitNum,
                total,
                pages: Math.ceil(total / limitNum),
            },
        });
    } catch (error) {
        console.error('Error listing author changelogs:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    List author activity logs (admin only)
// @route   GET /api/changelogs/activity
// @access  Admin
const listAuthorActivityLogs = async (req, res) => {
    try {
        const { authorId, startDate, endDate, action, page = 1, limit = 50 } = req.query;

        const query = {};

        if (authorId) {
            query.authorId = authorId;
        }

        if (startDate || endDate) {
            query.createdAt = {};
            if (startDate) {
                query.createdAt.$gte = new Date(startDate);
            }
            if (endDate) {
                query.createdAt.$lte = new Date(endDate);
            }
        }

        if (action) {
            query.action = action;
        }

        const pageNum = Math.max(1, parseInt(page));
        const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
        const skip = (pageNum - 1) * limitNum;

        const total = await AuthorActivityLog.countDocuments(query);
        const entries = await AuthorActivityLog.find(query)
            .populate('authorId', 'username email')
            .sort('-createdAt')
            .skip(skip)
            .limit(limitNum);

        res.json({
            entries,
            pagination: {
                page: pageNum,
                limit: limitNum,
                total,
                pages: Math.ceil(total / limitNum),
            },
        });
    } catch (error) {
        console.error('Error listing activity logs:', error);
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    listChangeLogs,
    getAuthorChangeLogs,
    listAuthorActivityLogs,
};
