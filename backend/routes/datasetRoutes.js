const express = require('express');
const router = express.Router();
const { requireAuth, requireAuthor } = require('../middleware/auth');
const {
    createDataset,
    listDatasets,
    getDataset,
    updateDataset,
    deleteDataset,
} = require('../controllers/datasetController');

// All routes require authentication and author role
router.use(requireAuth, requireAuthor);

router.route('/')
    .post(createDataset)
    .get(listDatasets);

router.route('/:id')
    .get(getDataset)
    .put(updateDataset)
    .delete(deleteDataset);

module.exports = router;
