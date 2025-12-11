const Dataset = require('../models/Dataset');
const GraphConfig = require('../models/GraphConfig');
const ChangeLog = require('../models/ChangeLog');
const { parseCSV } = require('../utils/csvParser');
const { suggestGraphConfigs } = require('../utils/graphSuggestions');
const { logAction } = require('../services/changeLogService');

// @desc    Create a new dataset from CSV
// @route   POST /api/datasets
// @access  Author
const createDataset = async (req, res) => {
    try {
        const { title, description, tags, csvData } = req.body;
        const authorId = req.user._id;

        if (!title || !csvData) {
            return res.status(400).json({ message: 'Missing required fields: title, csvData' });
        }

        // Parse CSV data
        const { data, schema } = parseCSV(csvData);
        if (data.length === 0) {
            return res.status(400).json({ message: 'No data found in CSV' });
        }

        // Create dataset
        const dataset = await Dataset.create({
            authorId,
            title,
            description: description || '',
            tags: tags || [],
            originalFilename: req.body.filename || `${title}.csv`,
            dataSchema: schema,
            csvData: data,
            csvRaw: csvData,
        });

        // Log the action
        await logAction(authorId, 'CREATE_DATASET', 'dataset', dataset._id, {
            title,
            rowCount: data.length,
            columns: Object.keys(schema),
        });

        // Auto-generate graph suggestions
        const graphSuggestions = suggestGraphConfigs(dataset);
        const createdGraphs = [];
        for (const suggestion of graphSuggestions) {
            const graph = await GraphConfig.create({
                authorId,
                ...suggestion,
            });
            createdGraphs.push(graph);
            await logAction(authorId, 'CREATE_GRAPH', 'graphConfig', graph._id, {
                title: suggestion.title,
                datasetId: dataset._id,
            });
        }

        res.status(201).json({
            dataset,
            generatedGraphs: createdGraphs,
        });
    } catch (error) {
        console.error('Error creating dataset:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    List datasets for author
// @route   GET /api/datasets
// @access  Author
const listDatasets = async (req, res) => {
    try {
        const authorId = req.user._id;
        const datasets = await Dataset.find({ authorId }).sort('-createdAt');
        res.json(datasets);
    } catch (error) {
        console.error('Error listing datasets:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get a single dataset
// @route   GET /api/datasets/:id
// @access  Author (owner) or Admin
const getDataset = async (req, res) => {
    try {
        const { id } = req.params;
        const dataset = await Dataset.findById(id);

        if (!dataset) {
            return res.status(404).json({ message: 'Dataset not found' });
        }

        // Check authorization
        if (req.user.role !== 'admin' && dataset.authorId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to view this dataset' });
        }

        res.json(dataset);
    } catch (error) {
        console.error('Error getting dataset:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update dataset
// @route   PUT /api/datasets/:id
// @access  Author (owner) or Admin
const updateDataset = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, tags } = req.body;

        const dataset = await Dataset.findById(id);
        if (!dataset) {
            return res.status(404).json({ message: 'Dataset not found' });
        }

        // Check authorization
        if (req.user.role !== 'admin' && dataset.authorId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to update this dataset' });
        }

        const updates = {};
        if (title) updates.title = title;
        if (description !== undefined) updates.description = description;
        if (tags) updates.tags = tags;

        const updatedDataset = await Dataset.findByIdAndUpdate(id, updates, { new: true });

        // Log the action
        await logAction(req.user._id, 'UPDATE_DATASET', 'dataset', id, {
            changes: updates,
        });

        res.json(updatedDataset);
    } catch (error) {
        console.error('Error updating dataset:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete dataset and related graphs
// @route   DELETE /api/datasets/:id
// @access  Author (owner) or Admin
const deleteDataset = async (req, res) => {
    try {
        const { id } = req.params;
        const dataset = await Dataset.findById(id);

        if (!dataset) {
            return res.status(404).json({ message: 'Dataset not found' });
        }

        // Check authorization
        if (req.user.role !== 'admin' && dataset.authorId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to delete this dataset' });
        }

        // Delete associated graph configs
        const graphs = await GraphConfig.find({ datasetId: id });
        for (const graph of graphs) {
            await GraphConfig.findByIdAndDelete(graph._id);
            await logAction(req.user._id, 'DELETE_GRAPH', 'graphConfig', graph._id, {
                datasetId: id,
            });
        }

        // Delete the dataset
        await Dataset.findByIdAndDelete(id);

        // Log the action
        await logAction(req.user._id, 'DELETE_DATASET', 'dataset', id, {
            title: dataset.title,
        });

        res.json({ message: 'Dataset deleted successfully' });
    } catch (error) {
        console.error('Error deleting dataset:', error);
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createDataset,
    listDatasets,
    getDataset,
    updateDataset,
    deleteDataset,
};
