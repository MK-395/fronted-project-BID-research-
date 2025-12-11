const mongoose = require('mongoose');

const researchContentSchema = mongoose.Schema({
    authorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    title: {
        type: String,
        required: true,
    },
    body: {
        type: String,
        required: true,
    },
    summary: {
        type: String,
        default: '',
    },
    relatedDatasetIds: {
        type: [mongoose.Schema.Types.ObjectId],
        ref: 'Dataset',
        default: [],
    },
    relatedGraphIds: {
        type: [mongoose.Schema.Types.ObjectId],
        ref: 'GraphConfig',
        default: [],
    },
    rawJson: {
        // Store original JSON if uploaded
        type: Object,
    },
    tags: {
        type: [String],
        default: [],
    },
    category: {
        type: String,
        default: 'Other',
        enum: ['Agriculture', 'GM crops', 'Insect pests', 'Climate', 'Economics', 'Other'],
    },
    chart: {
        type: mongoose.Schema.Types.Mixed,
        default: {},
    },
    axisLabels: {
        xLabel: {
            type: String,
            default: '',
        },
        yLabel: {
            type: String,
            default: '',
        },
    },
}, {
    timestamps: true,
});

const ResearchContent = mongoose.model('ResearchContent', researchContentSchema);

module.exports = ResearchContent;
