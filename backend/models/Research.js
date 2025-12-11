const mongoose = require('mongoose');

const researchSchema = mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    authors: {
        type: [String],
        required: true,
    },
    abstract: {
        type: String,
        required: true,
    },

    tags: {
        type: [String],
        default: [],
    },
    chartId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'ResearchChart',
        default: null,
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        // required: true, // Make optional for now to allow easier testing without auth
    },
}, {
    timestamps: true,
});

const Research = mongoose.model('Research', researchSchema, 'researchcollection');

module.exports = Research;
