const mongoose = require('mongoose');

const graphConfigSchema = mongoose.Schema({
    authorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    datasetId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Dataset',
        required: true,
    },
    title: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        default: '',
    },
    type: {
        type: String,
        enum: ['line', 'bar', 'scatter', 'area', 'pie', 'doughnut'],
        default: 'line',
    },
    xField: {
        type: String,
        required: true,
    },
    yField: {
        // Can be single field or array for multi-series
        type: [String],
        default: [],
    },
    options: {
        // Extra chart options (colors, aggregation, etc.)
        type: Object,
        default: {},
    },
}, {
    timestamps: true,
});

const GraphConfig = mongoose.model('GraphConfig', graphConfigSchema);

module.exports = GraphConfig;
