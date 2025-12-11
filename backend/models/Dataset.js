const mongoose = require('mongoose');

const datasetSchema = mongoose.Schema({
    authorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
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
    tags: {
        type: [String],
        default: [],
    },
    originalFilename: {
        type: String,
        required: true,
    },
    dataSchema: {
        // Summary of columns with types, e.g. { "age": "number", "name": "string", "date": "date" }
        type: Object,
        default: {},
    },
    csvData: {
        // Store parsed CSV as array of objects
        type: Array,
        default: [],
    },
    csvRaw: {
        // Optional: store raw CSV text
        type: String,
    },
}, {
    timestamps: true,
});

const Dataset = mongoose.model('Dataset', datasetSchema);

module.exports = Dataset;
