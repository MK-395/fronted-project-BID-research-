/**
 * Generate chart configuration suggestions based on dataset schema and data
 */

function suggestGraphConfigs(dataset) {
    const { _id: datasetId, title: datasetTitle, dataSchema } = dataset;
    const suggestions = [];

    const columns = Object.keys(dataSchema || {});
    const numericColumns = columns.filter(col => dataSchema[col] === 'number');
    const dateColumns = columns.filter(col => dataSchema[col] === 'date');
    const stringColumns = columns.filter(col => dataSchema[col] === 'string');

    // Suggestion 1: Time series (line chart) if there's a date column
    if (dateColumns.length > 0 && numericColumns.length > 0) {
        suggestions.push({
            title: `${datasetTitle} - Time Series`,
            description: 'Line chart showing trends over time',
            type: 'line',
            xField: dateColumns[0],
            yField: numericColumns.slice(0, 2),
            datasetId,
        });
    }

    // Suggestion 2: Categorical comparison (bar chart) if there's a string column
    if (stringColumns.length > 0 && numericColumns.length > 0) {
        suggestions.push({
            title: `${datasetTitle} - Categorical Comparison`,
            description: 'Bar chart comparing categories',
            type: 'bar',
            xField: stringColumns[0],
            yField: numericColumns.slice(0, 1),
            datasetId,
        });
    }

    // Suggestion 3: Scatter plot if we have 2+ numeric columns
    if (numericColumns.length >= 2) {
        suggestions.push({
            title: `${datasetTitle} - Scatter Plot`,
            description: 'Scatter plot showing relationships between numeric variables',
            type: 'scatter',
            xField: numericColumns[0],
            yField: [numericColumns[1]],
            datasetId,
        });
    }

    // Suggestion 4: Area chart if we have multiple numeric columns
    if (numericColumns.length >= 2 && dateColumns.length > 0) {
        suggestions.push({
            title: `${datasetTitle} - Area Chart`,
            description: 'Area chart showing stacked data over time',
            type: 'area',
            xField: dateColumns[0],
            yField: numericColumns.slice(0, 2),
            datasetId,
        });
    }

    return suggestions;
}

module.exports = {
    suggestGraphConfigs,
};
