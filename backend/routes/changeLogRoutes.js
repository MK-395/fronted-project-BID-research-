const express = require('express');
const router = express.Router();
const { requireAuth, requireAdmin } = require('../middleware/auth');
const {
    listChangeLogs,
    getAuthorChangeLogs,
    listAuthorActivityLogs,
} = require('../controllers/changeLogController');

// Admin can list all changelogs with filters
router.get('/', requireAuth, requireAdmin, listChangeLogs);

// Admin can list author activity logs
router.get('/activity', requireAuth, requireAdmin, listAuthorActivityLogs);

// Author can see their own changelogs
router.get('/author/:authorId', requireAuth, getAuthorChangeLogs);

module.exports = router;
