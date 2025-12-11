const mongoose = require('mongoose');

const authorActivityLogSchema = mongoose.Schema({
    authorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    authorName: {
        type: String,
        required: true,
    },
    action: {
        type: String,
        required: true,
    },
    targetType: {
        type: String,
        required: true,
    },
    targetId: {
        type: mongoose.Schema.Types.ObjectId,
    },
    metadata: {
        type: Object,
        default: {},
    },
}, {
    timestamps: true,
});

const AuthorActivityLog = mongoose.model('AuthorActivityLog', authorActivityLogSchema, 'authors activity log');

module.exports = AuthorActivityLog;
