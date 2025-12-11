const ChangeLog = require('../models/ChangeLog');
const AuthorActivityLog = require('../models/AuthorActivityLog');

/**
 * Create a ChangeLog entry
 * @param {ObjectId} authorId - ID of the author making the change
 * @param {string} actionType - Type of action (e.g., CREATE_DATASET, UPDATE_DATASET, DELETE_DATASET, etc.)
 * @param {string} targetType - Type of target (dataset, content, graphConfig)
 * @param {ObjectId} targetId - ID of the target resource
 * @param {Object} metadata - Optional metadata (previous values, new values, summary)
 */
async function logAction(authorId, actionType, targetType, targetId, metadata = {}) {
    try {
        const entry = await ChangeLog.create({
            authorId,
            actionType,
            targetType,
            targetId,
            metadata,
        });
        console.log(`ChangeLog entry created: ${actionType} on ${targetType}`);
        return entry;
    } catch (error) {
        console.error('Error creating ChangeLog entry:', error);
        // Don't throw - we don't want to break the main operation if logging fails
        return null;
    }
}

/**
 * Log author activity to the authors activity log collection
 * @param {ObjectId} authorId - ID of the author
 * @param {string} authorName - Name of the author
 * @param {string} action - Action performed (e.g., LOGIN, CREATE_DATASET, UPDATE_CONTENT)
 * @param {string} targetType - Type of target
 * @param {ObjectId} targetId - Optional ID of the target resource
 * @param {Object} metadata - Optional metadata
 */
async function logAuthorActivity(authorId, authorName, action, targetType, targetId = null, metadata = {}) {
    try {
        const entry = await AuthorActivityLog.create({
            authorId,
            authorName,
            action,
            targetType,
            targetId,
            metadata,
        });
        console.log(`Author activity logged: ${authorName} - ${action}`);
        return entry;
    } catch (error) {
        console.error('Error logging author activity:', error);
        return null;
    }
}

module.exports = {
    logAction,
    logAuthorActivity,
};
