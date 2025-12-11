const mongoose = require('mongoose');

const changeLogSchema = mongoose.Schema({
    authorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    actionType: {
        // e.g., CREATE_DATASET, UPDATE_DATASET, DELETE_DATASET, CREATE_CONTENT, UPDATE_CONTENT, DELETE_CONTENT, CREATE_GRAPH, UPDATE_GRAPH, DELETE_GRAPH
        type: String,
        required: true,
    },
    targetType: {
        type: String,
        enum: ['dataset', 'content', 'graphConfig'],
        required: true,
    },
    targetId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
    },
    metadata: {
        // Optional: store previous values, new values, summary
        type: Object,
        default: {},
    },
}, {
    timestamps: true,
});

const ChangeLog = mongoose.model('ChangeLog', changeLogSchema);

module.exports = ChangeLog;
