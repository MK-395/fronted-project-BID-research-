const express = require('express');
const router = express.Router();
const { requireAuth, requireAuthor } = require('../middleware/auth');
const {
    createResearchContent,
    listResearchContent,
    getResearchContent,
    updateResearchContent,
    deleteResearchContent,
} = require('../controllers/researchContentController');

// All routes require authentication and author role
router.use(requireAuth, requireAuthor);

router.route('/')
    .post(createResearchContent)
    .get(listResearchContent);

router.route('/:id')
    .get(getResearchContent)
    .put(updateResearchContent)
    .delete(deleteResearchContent);

module.exports = router;
