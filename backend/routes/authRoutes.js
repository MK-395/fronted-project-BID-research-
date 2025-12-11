const express = require('express');
const router = express.Router();
const { registerUser, loginUser, getMe, createAuthorByAdmin, listAuthorsByAdmin, updateAuthorStatus, resetAuthorPassword } = require('../controllers/authController');
const { requireAuth, requireAdmin } = require('../middleware/auth');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/me', getMe);

// Admin-only routes
router.post('/create-author', requireAuth, requireAdmin, createAuthorByAdmin);
router.get('/authors', requireAuth, requireAdmin, listAuthorsByAdmin);
router.put('/authors/:id/status', requireAuth, requireAdmin, updateAuthorStatus);
router.put('/authors/:id/password', requireAuth, requireAdmin, resetAuthorPassword);

module.exports = router;
