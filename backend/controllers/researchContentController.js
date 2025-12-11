const ResearchContent = require('../models/ResearchContent');
const ChangeLog = require('../models/ChangeLog');
const { classifyContent } = require('../utils/categoryClassifier');
const { logAction } = require('../services/changeLogService');

const fs = require('fs');
const path = require('path');

// @desc    Create research content
// @route   POST /api/research-content
// @access  Author
const createResearchContent = async (req, res) => {
    try {
        const { title, body, summary, tags, relatedDatasetIds, relatedGraphIds, chart, axisLabels } = req.body;
        const authorId = req.user._id;

        if (!title || !body) {
            return res.status(400).json({ message: 'Missing required fields: title, body' });
        }

        // Auto-classify content
        const category = classifyContent(body);

        // Handle File Saving if chart data is present
        // Save the chart JSON to content/research/<fileName>.json
        if (chart && chart.data) {
            try {
                // Sanitize title for filename
                const safeTitle = title.replace(/[^a-z0-9]/gi, '_').toLowerCase();
                const fileName = `${safeTitle}.json`;

                // Define path: backend/content/research/<fileName>
                const contentDir = path.join(process.cwd(), 'content', 'research');

                // Ensure directory exists
                if (!fs.existsSync(contentDir)) {
                    fs.mkdirSync(contentDir, { recursive: true });
                }

                const filePath = path.join(contentDir, fileName);

                // Save only the chart data to file
                const filePayload = {
                    title,
                    authorId,
                    category,
                    chart: chart,
                    axisLabels: axisLabels || { xLabel: '', yLabel: '' },
                    createdAt: new Date()
                };

                fs.writeFileSync(filePath, JSON.stringify(filePayload, null, 2));
                console.log(`Saved research JSON to ${filePath}`);
            } catch (fsError) {
                console.error("Failed to save research JSON file:", fsError);
                // Continue without failing the DB creation
            }
        }

        const content = await ResearchContent.create({
            authorId,
            title,
            body,
            summary: summary || '',
            tags: tags || [],
            relatedDatasetIds: relatedDatasetIds || [],
            relatedGraphIds: relatedGraphIds || [],
            category,
            chart: chart || {},
            axisLabels: axisLabels || { xLabel: '', yLabel: '' },
        });

        // Log the action
        await logAction(authorId, 'CREATE_CONTENT', 'content', content._id, {
            title,
            category,
            datasetCount: (relatedDatasetIds || []).length,
        });

        res.status(201).json(content);
    } catch (error) {
        console.error('Error creating research content:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    List research content for author
// @route   GET /api/research-content
// @access  Author
const listResearchContent = async (req, res) => {
    try {
        const authorId = req.user._id;
        const { category } = req.query;

        const query = { authorId };
        if (category) {
            query.category = category;
        }

        const contents = await ResearchContent.find(query)
            .populate('relatedDatasetIds', 'title')
            .populate('relatedGraphIds', 'title')
            .sort('-createdAt');
        res.json(contents);
    } catch (error) {
        console.error('Error listing research content:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get a single research content
// @route   GET /api/research-content/:id
// @access  Author (owner) or Admin
const getResearchContent = async (req, res) => {
    try {
        const { id } = req.params;
        const content = await ResearchContent.findById(id)
            .populate('relatedDatasetIds', 'title dataSchema')
            .populate('relatedGraphIds', 'title type xField yField');

        if (!content) {
            return res.status(404).json({ message: 'Research content not found' });
        }

        // Check authorization
        if (req.user.role !== 'admin' && content.authorId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to view this content' });
        }

        res.json(content);
    } catch (error) {
        console.error('Error getting research content:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update research content
// @route   PUT /api/research-content/:id
// @access  Author (owner) or Admin
const updateResearchContent = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, body, summary, tags, relatedDatasetIds, relatedGraphIds } = req.body;

        const content = await ResearchContent.findById(id);
        if (!content) {
            return res.status(404).json({ message: 'Research content not found' });
        }

        // Check authorization
        if (req.user.role !== 'admin' && content.authorId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to update this content' });
        }

        const updates = {};
        if (title !== undefined) updates.title = title;
        if (body !== undefined) {
            updates.body = body;
            // Re-classify if body changed
            updates.category = classifyContent(body);
        }
        if (summary !== undefined) updates.summary = summary;
        if (tags !== undefined) updates.tags = tags;
        if (relatedDatasetIds !== undefined) updates.relatedDatasetIds = relatedDatasetIds;
        if (relatedGraphIds !== undefined) updates.relatedGraphIds = relatedGraphIds;

        const updatedContent = await ResearchContent.findByIdAndUpdate(id, updates, { new: true });

        // Log the action
        await logAction(req.user._id, 'UPDATE_CONTENT', 'content', id, {
            changes: updates,
        });

        res.json(updatedContent);
    } catch (error) {
        console.error('Error updating research content:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete research content
// @route   DELETE /api/research-content/:id
// @access  Author (owner) or Admin
const deleteResearchContent = async (req, res) => {
    try {
        const { id } = req.params;
        const content = await ResearchContent.findById(id);

        if (!content) {
            return res.status(404).json({ message: 'Research content not found' });
        }

        // Check authorization
        if (req.user.role !== 'admin' && content.authorId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to delete this content' });
        }

        // Delete the content
        await ResearchContent.findByIdAndDelete(id);

        // Log the action
        await logAction(req.user._id, 'DELETE_CONTENT', 'content', id, {
            title: content.title,
        });

        res.json({ message: 'Research content deleted successfully' });
    } catch (error) {
        console.error('Error deleting research content:', error);
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createResearchContent,
    listResearchContent,
    getResearchContent,
    updateResearchContent,
    deleteResearchContent,
};
