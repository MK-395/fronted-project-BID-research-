const GraphConfig = require('../models/GraphConfig');
const ResearchContent = require('../models/ResearchContent');
const ChangeLog = require('../models/ChangeLog');
const { logAction } = require('../services/changeLogService');

// @desc    Create a graph config
// @route   POST /api/graphs
// @access  Author
const createGraphConfig = async (req, res) => {
    try {
        const { datasetId, title, description, type, xField, yField, options } = req.body;
        const authorId = req.user._id;

        if (!datasetId || !title || !type || !xField) {
            return res.status(400).json({ 
                message: 'Missing required fields: datasetId, title, type, xField' 
            });
        }

        const graphConfig = await GraphConfig.create({
            authorId,
            datasetId,
            title,
            description: description || '',
            type,
            xField,
            yField: Array.isArray(yField) ? yField : (yField ? [yField] : []),
            options: options || {},
        });

        // Log the action
        await logAction(authorId, 'CREATE_GRAPH', 'graphConfig', graphConfig._id, {
            title,
            datasetId,
            type,
        });

        res.status(201).json(graphConfig);
    } catch (error) {
        console.error('Error creating graph config:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    List graph configs for author
// @route   GET /api/graphs
// @access  Author
const listGraphConfigs = async (req, res) => {
    try {
        const authorId = req.user._id;
        const { datasetId } = req.query;

        const query = { authorId };
        if (datasetId) {
            query.datasetId = datasetId;
        }

        const graphs = await GraphConfig.find(query)
            .populate('datasetId', 'title')
            .sort('-createdAt');
        res.json(graphs);
    } catch (error) {
        console.error('Error listing graph configs:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get a single graph config
// @route   GET /api/graphs/:id
// @access  Author (owner) or Admin
const getGraphConfig = async (req, res) => {
    try {
        const { id } = req.params;
        const graph = await GraphConfig.findById(id).populate('datasetId', 'title csvData dataSchema');

        if (!graph) {
            return res.status(404).json({ message: 'Graph config not found' });
        }

        // Check authorization
        if (req.user.role !== 'admin' && graph.authorId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to view this graph config' });
        }

        res.json(graph);
    } catch (error) {
        console.error('Error getting graph config:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update graph config
// @route   PUT /api/graphs/:id
// @access  Author (owner) or Admin
const updateGraphConfig = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, type, xField, yField, options } = req.body;

        const graph = await GraphConfig.findById(id);
        if (!graph) {
            return res.status(404).json({ message: 'Graph config not found' });
        }

        // Check authorization
        if (req.user.role !== 'admin' && graph.authorId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to update this graph config' });
        }

        const updates = {};
        if (title !== undefined) updates.title = title;
        if (description !== undefined) updates.description = description;
        if (type !== undefined) updates.type = type;
        if (xField !== undefined) updates.xField = xField;
        if (yField !== undefined) updates.yField = Array.isArray(yField) ? yField : (yField ? [yField] : []);
        if (options !== undefined) updates.options = options;

        const updatedGraph = await GraphConfig.findByIdAndUpdate(id, updates, { new: true });

        // Log the action
        await logAction(req.user._id, 'UPDATE_GRAPH', 'graphConfig', id, {
            changes: updates,
        });

        res.json(updatedGraph);
    } catch (error) {
        console.error('Error updating graph config:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete graph config
// @route   DELETE /api/graphs/:id
// @access  Author (owner) or Admin
const deleteGraphConfig = async (req, res) => {
    try {
        const { id } = req.params;
        const graph = await GraphConfig.findById(id);

        if (!graph) {
            return res.status(404).json({ message: 'Graph config not found' });
        }

        // Check authorization
        if (req.user.role !== 'admin' && graph.authorId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to delete this graph config' });
        }

        // Remove from any research contents that reference it
        await ResearchContent.updateMany(
            { relatedGraphIds: id },
            { $pull: { relatedGraphIds: id } }
        );

        // Delete the graph
        await GraphConfig.findByIdAndDelete(id);

        // Log the action
        await logAction(req.user._id, 'DELETE_GRAPH', 'graphConfig', id, {
            title: graph.title,
        });

        res.json({ message: 'Graph config deleted successfully' });
    } catch (error) {
        console.error('Error deleting graph config:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Attach graph to research content
// @route   POST /api/graphs/:id/attach/:contentId
// @access  Author (owner) or Admin
const attachGraphToContent = async (req, res) => {
    try {
        const { id, contentId } = req.params;

        const graph = await GraphConfig.findById(id);
        if (!graph) {
            return res.status(404).json({ message: 'Graph config not found' });
        }

        const content = await ResearchContent.findById(contentId);
        if (!content) {
            return res.status(404).json({ message: 'Research content not found' });
        }

        // Check authorization
        if (req.user.role !== 'admin' && graph.authorId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to attach this graph' });
        }
        if (req.user.role !== 'admin' && content.authorId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to modify this content' });
        }

        // Add graph to content if not already there
        if (!content.relatedGraphIds.includes(id)) {
            content.relatedGraphIds.push(id);
            await content.save();
        }

        res.json({ message: 'Graph attached successfully', content });
    } catch (error) {
        console.error('Error attaching graph:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Detach graph from research content
// @route   DELETE /api/graphs/:id/detach/:contentId
// @access  Author (owner) or Admin
const detachGraphFromContent = async (req, res) => {
    try {
        const { id, contentId } = req.params;

        const content = await ResearchContent.findById(contentId);
        if (!content) {
            return res.status(404).json({ message: 'Research content not found' });
        }

        // Check authorization
        if (req.user.role !== 'admin' && content.authorId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to modify this content' });
        }

        content.relatedGraphIds = content.relatedGraphIds.filter(gid => gid.toString() !== id);
        await content.save();

        res.json({ message: 'Graph detached successfully', content });
    } catch (error) {
        console.error('Error detaching graph:', error);
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createGraphConfig,
    listGraphConfigs,
    getGraphConfig,
    updateGraphConfig,
    deleteGraphConfig,
    attachGraphToContent,
    detachGraphFromContent,
};
