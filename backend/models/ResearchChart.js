const mongoose = require('mongoose');

const researchChartSchema = mongoose.Schema({
    researchId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Research',
    },
    chartData: {
        type: mongoose.Schema.Types.Mixed,
        required: true,
    },
}, {
    timestamps: true,
});

const ResearchChart = mongoose.model('ResearchChart', researchChartSchema, 'researchchart');

module.exports = ResearchChart;
