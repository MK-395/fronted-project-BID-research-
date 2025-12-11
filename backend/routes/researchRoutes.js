const express = require('express');
const router = express.Router();
const { createResearch, listResearch, deleteResearch, getResearchById } = require('../controllers/researchController');

router.route('/')
    .post(createResearch)
    .get(listResearch);

router.route('/:id')
    .get(getResearchById)
    .delete(deleteResearch);

module.exports = router;
