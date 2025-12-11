/**
 * Parse CSV data and infer schema (column types)
 */

function inferColumnType(values) {
    // Remove empty values
    const nonEmpty = values.filter(v => v !== null && v !== undefined && v.toString().trim() !== '');
    
    if (nonEmpty.length === 0) return 'string';

    // Check if all are numbers
    const allNumbers = nonEmpty.every(v => !isNaN(v) && v !== '');
    if (allNumbers) return 'number';

    // Check if all look like dates
    const datePattern = /^\d{4}-\d{2}-\d{2}|^\d{1,2}\/\d{1,2}\/\d{2,4}/;
    const allDates = nonEmpty.every(v => datePattern.test(v.toString().trim()));
    if (allDates) return 'date';

    return 'string';
}

/**
 * Parse CSV text into objects and infer schema
 * @param {string} csvText - Raw CSV text
 * @returns {Object} - { data: Array, schema: Object }
 */
function parseCSV(csvText) {
    const lines = csvText.trim().split('\n');
    if (lines.length < 2) {
        return { data: [], schema: {} };
    }

    // Parse header
    const header = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
    
    // Parse data rows
    const data = [];
    const columnValues = {};

    // Initialize column tracking
    header.forEach(col => {
        columnValues[col] = [];
    });

    for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map(v => v.trim().replace(/^"|"$/g, ''));
        if (values.length !== header.length) continue;

        const row = {};
        header.forEach((col, idx) => {
            row[col] = values[idx] || '';
            columnValues[col].push(values[idx]);
        });
        data.push(row);
    }

    // Infer schema for each column
    const schema = {};
    header.forEach(col => {
        schema[col] = inferColumnType(columnValues[col]);
    });

    return { data, schema };
}

module.exports = {
    parseCSV,
    inferColumnType,
};
