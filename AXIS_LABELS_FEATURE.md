# Axis Labels Feature Implementation

## Overview
This document describes the implementation of the custom axis labeling feature that allows users to label X and Y axes, with auto-fetching as the default behavior.

## Feature Details

### ✅ What Was Implemented

1. **Auto-fetch axis labels from CSV data**
   - When a CSV file is uploaded, column names are automatically extracted
   - X-axis label defaults to the first column name
   - Y-axis label defaults to the second column name (or all Y-columns joined with commas)

2. **User-editable axis labels**
   - Two new input fields in the upload form: "X-Axis Label" and "Y-Axis Label"
   - Users can customize these labels or leave them empty to use auto-fetched values
   - Helpful placeholder text guides users

3. **Real-time preview**
   - Chart preview updates immediately when axis labels are changed
   - Labels are displayed on the chart axes with proper styling

4. **Persistent storage**
   - Axis labels are stored in MongoDB database
   - Axis labels are also saved in JSON files in `backend/content/research/`

## Files Modified

### Backend Changes

**1. `backend/models/ResearchContent.js`**
```javascript
// Added new schema field
axisLabels: {
    xLabel: {
        type: String,
        default: '',
    },
    yLabel: {
        type: String,
        default: '',
    },
}
```

**2. `backend/controllers/researchContentController.js`**
- Accepts `axisLabels` from request body
- Saves axis labels to JSON file
- Stores axis labels in database

### Frontend Changes

**1. `frontend/src/components/ChartFrame.jsx`**
- Added `xLabel` and `yLabel` props
- Updated all chart types (Line, Bar, Scatter) to display custom labels
- Fallback to column names if no custom labels provided
- Styled labels with proper formatting (bold, correct positioning)

**2. `frontend/src/pages/AdminDashboardNew.jsx`**
- Added `xLabel` and `yLabel` to form state
- Auto-populates labels when CSV is uploaded
- New UI input fields for customizing axis labels
- Passes labels to ChartFrame preview
- Includes labels in form submission payload

## How It Works

### Workflow

1. **User uploads CSV file**
   ```
   Column headers: ['Year', 'Population', 'Growth Rate']
   ↓
   Auto-fetched:
   - xLabel = 'Year'
   - yLabel = 'Population, Growth Rate'
   ```

2. **User can customize labels**
   - Edit "X-Axis Label" field → e.g., "Year (AD)"
   - Edit "Y-Axis Label" field → e.g., "Population (millions)"

3. **Preview updates in real-time**
   - Chart shows custom labels on axes
   - If fields are empty, uses column names

4. **Data is saved**
   - Labels stored in database under `axisLabels` field
   - Labels saved in JSON file at `backend/content/research/<filename>.json`

## UI Example

```
┌─────────────────────────────────────┐
│ X-Axis Label                        │
│ [Year (AD)                       ]  │
│ Leave empty to use column name      │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│ Y-Axis Label                        │
│ [Population (millions)           ]  │
│ Leave empty to use column name      │
└─────────────────────────────────────┘
```

## Chart Display

The labels appear on the chart axes:
- **X-axis label**: Positioned at the bottom center
- **Y-axis label**: Positioned on the left, rotated 90 degrees
- **Styling**: Bold (font-weight: 600), dark gray color
- **Fallback**: If no custom label, uses the first column name for X and second for Y

## Data Structure

### In Database (MongoDB)
```json
{
  "title": "Population Growth Study",
  "chart": {
    "type": "line",
    "data": [...]
  },
  "axisLabels": {
    "xLabel": "Year (AD)",
    "yLabel": "Population (millions)"
  }
}
```

### In JSON File (content/research/)
```json
{
  "title": "Population Growth Study",
  "authorId": "...",
  "category": "Agriculture",
  "chart": {
    "type": "line",
    "x": "Year",
    "y": ["Population", "Growth Rate"],
    "data": [...]
  },
  "axisLabels": {
    "xLabel": "Year (AD)",
    "yLabel": "Population (millions)"
  },
  "createdAt": "2025-12-10T14:24:57.000Z"
}
```

## Benefits

1. **Automatic defaults**: No manual work required for simple cases
2. **Full customization**: Users can override auto-fetched labels
3. **Clear visualization**: Professional-looking charts with proper axis labels
4. **Backward compatible**: Empty labels fall back to column names
5. **User-friendly**: Helpful placeholder text and small hints guide users

## Testing

To test this feature:

1. Navigate to Admin Dashboard → Upload Research
2. Click "Upload Chart CSV (New)" and select a CSV file
3. Observe auto-fetched labels in the X-Axis and Y-Axis input fields
4. Modify the labels or leave them as-is
5. Check the Chart Preview to see labels displayed on axes
6. Submit the form and verify labels are saved

## Future Enhancements

Potential improvements:
- Allow different labels for multiple Y-axes in multi-series charts
- Add font size customization for labels
- Support for LaTeX/mathematical notation in labels
- Axis unit specification (separate from label)
