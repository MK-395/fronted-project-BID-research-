const express = require('express');
const router = express.Router();
const { requireAuth, requireAuthor } = require('../middleware/auth');
const {
    createGraphConfig,
    listGraphConfigs,
    getGraphConfig,
    updateGraphConfig,
    deleteGraphConfig,
    attachGraphToContent,
    detachGraphFromContent,
} = require('../controllers/graphConfigController');

// All routes require authentication and author role
router.use(requireAuth, requireAuthor);

router.route('/')
    .post(createGraphConfig)
    .get(listGraphConfigs);

router.route('/:id')
    .get(getGraphConfig)
    .put(updateGraphConfig)
    .delete(deleteGraphConfig);

router.post('/:id/attach/:contentId', attachGraphToContent);
router.delete('/:id/detach/:contentId', detachGraphFromContent);

module.exports = router;
