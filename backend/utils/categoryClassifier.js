/**
 * Auto-categorize research content based on keyword matching
 */
const CATEGORY_KEYWORDS = {
    'Agriculture': ['cotton', 'crop', 'farm', 'farming', 'agricultural', 'harvest', 'yield', 'soil'],
    'GM crops': ['bt', 'gm', 'genetically modified', 'transgenic', 'genetic engineering', 'modification'],
    'Insect pests': ['bollworm', 'pest', 'insect', 'moth', 'larva', 'infestation', 'predator'],
    'Climate': ['climate', 'temperature', 'rainfall', 'weather', 'monsoon', 'drought', 'precipitation'],
    'Economics': ['economic', 'cost', 'profit', 'income', 'market', 'price', 'revenue', 'financial'],
};

/**
 * Classify content into a category based on text analysis
 * @param {string} text - The text to classify
 * @returns {string} - The category name
 */
function classifyContent(text) {
    if (!text) return 'Other';

    const lowerText = text.toLowerCase();
    const scores = {};

    // Score each category based on keyword matches
    for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
        let matches = 0;
        for (const keyword of keywords) {
            if (lowerText.includes(keyword)) {
                matches++;
            }
        }
        if (matches > 0) {
            scores[category] = matches;
        }
    }

    // Return category with highest score, default to 'Other'
    if (Object.keys(scores).length === 0) {
        return 'Other';
    }

    return Object.entries(scores).reduce((a, b) => (a[1] > b[1] ? a : b))[0];
}

module.exports = {
    classifyContent,
    CATEGORY_KEYWORDS,
};
