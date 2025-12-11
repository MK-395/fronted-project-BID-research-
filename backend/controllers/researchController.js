const Research = require('../models/Research');
const ResearchChart = require('../models/ResearchChart');
const fs = require('fs');
const path = require('path');

// @desc    Create new research
// @route   POST /api/research
// @access  Public (for now)
const createResearch = async (req, res) => {
    try {
        console.log('Received createResearch request');
        // console.log('Body:', JSON.stringify(req.body, null, 2));

        const { title, authors, abstract, tags, chartData, chartJson, chart } = req.body;

        // Try to attach user from token
        let userId = null;
        try {
            const authHeader = req.headers['authorization'] || req.headers['Authorization'];
            if (authHeader && authHeader.startsWith('Bearer ')) {
                const token = authHeader.substring(7);
                if (token) {
                    const User = require('../models/User');
                    const user = await User.findById(token);
                    if (user) userId = user._id;
                }
            }
        } catch (e) {
            // ignore token errors
        }

        // Determine chart payload
        const finalChartData = chart || chartData || chartJson || {};
        let chartId = null;

        // 1. If chart data exists, save it to ResearchChart collection
        if (finalChartData && Object.keys(finalChartData).length > 0) {
            const newChart = await ResearchChart.create({
                chartData: finalChartData
            });
            chartId = newChart._id;
            console.log('ResearchChart created:', chartId);

            // Handle File Saving (Backup)
            try {
                const safeTitle = title.replace(/[^a-z0-9]/gi, '_').toLowerCase();
                const fileName = `${safeTitle}.json`;
                const contentDir = path.join(process.cwd(), 'content', 'research');
                if (!fs.existsSync(contentDir)) {
                    fs.mkdirSync(contentDir, { recursive: true });
                }
                const filePath = path.join(contentDir, fileName);
                const filePayload = {
                    title,
                    authors,
                    abstract,
                    tags,
                    chartId: chartId,
                    chart: finalChartData,
                    createdAt: new Date()
                };
                fs.writeFileSync(filePath, JSON.stringify(filePayload, null, 2));
                console.log(`Saved research JSON to ${filePath}`);
            } catch (fsError) {
                console.error("Failed to save research JSON file:", fsError);
            }
        }

        // 2. Save metadata to Research collection with reference to chart
        const research = await Research.create({
            title,
            authors,
            abstract,
            tags,
            chartId: chartId, // Reference to the separate chart document
            user: userId,
        });

        // 3. (Optional) Back-link the research ID to the chart
        if (chartId) {
            await ResearchChart.findByIdAndUpdate(chartId, { researchId: research._id });
        }

        console.log('Research created successfully:', research._id);
        res.status(201).json(research);
    } catch (error) {
        console.error('Error creating research:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all research
// @route   GET /api/research
// @access  Public
// @desc    Get all research
// @route   GET /api/research
// @access  Public
const listResearch = async (req, res) => {
    try {
        let query = {};

        // Support ?mine=true to return only researches for authenticated user
        if (req.query && req.query.mine === 'true') {
            const authHeader = req.headers['authorization'] || req.headers['Authorization'];
            if (!authHeader || !authHeader.startsWith('Bearer ')) {
                return res.status(401).json({ message: 'Not authorized' });
            }
            const token = authHeader.substring(7);
            const User = require('../models/User');
            const user = await User.findById(token);
            if (!user) return res.status(401).json({ message: 'Not authorized' });
            query.user = user._id;
        }

        const researches = await Research.find(query)
            .sort({ createdAt: -1 })
            .populate('user', 'username email')
            .populate('chartId'); // Populate the chart data from ResearchChart collection

        // Transform data for frontend compatibility
        // Frontend expects chartJson/chartData to be directly on the object
        const transformedData = researches.map(item => {
            const obj = item.toObject();
            if (obj.chartId && obj.chartId.chartData) {
                obj.chartJson = obj.chartId.chartData;
                obj.chartData = obj.chartId.chartData;
            }
            return obj;
        });

        res.json(transformedData);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single research by ID
// @route   GET /api/research/:id
// @access  Public
const getResearchById = async (req, res) => {
    try {
        const research = await Research.findById(req.params.id)
            .populate('user', 'username email')
            .populate('chartId');

        if (research) {
            const obj = research.toObject();
            // Transform data for frontend compatibility
            if (obj.chartId && obj.chartId.chartData) {
                obj.chartJson = obj.chartId.chartData;
                obj.chartData = obj.chartId.chartData;
            }
            res.json(obj);
        } else {
            res.status(404).json({ message: 'Research not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete research
// @route   DELETE /api/research/:id
// @access  Public (for now)
const deleteResearch = async (req, res) => {
    try {
        const research = await Research.findById(req.params.id);

        if (research) {
            // Also delete the associated chart if it exists
            if (research.chartId) {
                await ResearchChart.findByIdAndDelete(research.chartId);
            }
            await research.deleteOne();
            res.json({ message: 'Research removed' });
        } else {
            res.status(404).json({ message: 'Research not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createResearch,
    listResearch,
    getResearchById,
    deleteResearch,
};
