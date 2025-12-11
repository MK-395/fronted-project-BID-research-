/**
 * Seed script to test the full author workflow
 * Run with: node seed-test-data.js
 */

const axios = require('axios');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const API_BASE = 'http://localhost:5000/api';

// Test data
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@biodata.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const TEST_AUTHOR_EMAIL = 'testauthor@example.com';
const TEST_AUTHOR_PASSWORD = 'testpassword123';

let adminToken = '';
let authorToken = '';

// Sample CSV data
const SAMPLE_CSV = `year,crop,region,yield_kg_ha,pesticide_use_kg_ha,rainfall_mm
2020,cotton,region_A,1200,5.2,750
2020,cotton,region_B,950,6.1,680
2021,cotton,region_A,1450,4.8,820
2021,cotton,region_B,1100,5.5,750
2022,cotton,region_A,1380,5.0,790
2022,cotton,region_B,1250,5.3,800`;

async function request(method, endpoint, data, token = '') {
    try {
        const config = {
            method,
            url: `${API_BASE}${endpoint}`,
            data,
            headers: {},
        };
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        const res = await axios(config);
        return res.data;
    } catch (err) {
        console.error(`Error ${method} ${endpoint}:`, err.response?.data || err.message);
        throw err;
    }
}

async function runTests() {
    console.log('🌱 Starting seed test script...\n');

    try {
        // 1. Login as admin
        console.log('1️⃣ Logging in as admin...');
        const adminLoginRes = await request('POST', '/auth/login', {
            email: ADMIN_EMAIL,
            password: ADMIN_PASSWORD,
            role: 'admin',
        });
        adminToken = adminLoginRes.token;
        console.log(`   ✅ Logged in as ${adminLoginRes.user.email}\n`);

        // 2. Create test author
        console.log('2️⃣ Creating test author account...');
        try {
            const authorRes = await request('POST', '/auth/create-author', {
                name: 'Test Author',
                email: TEST_AUTHOR_EMAIL,
                password: TEST_AUTHOR_PASSWORD,
            }, adminToken);
            console.log(`   ✅ Author created: ${authorRes.user.email}\n`);
        } catch (err) {
            if (err.response?.status === 400 && err.response?.data?.message.includes('already exists')) {
                console.log(`   ℹ️ Author already exists: ${TEST_AUTHOR_EMAIL}\n`);
            } else {
                throw err;
            }
        }

        // 3. Login as author
        console.log('3️⃣ Logging in as author...');
        const authorLoginRes = await request('POST', '/auth/login', {
            email: TEST_AUTHOR_EMAIL,
            password: TEST_AUTHOR_PASSWORD,
            role: 'author',
        });
        authorToken = authorLoginRes.token;
        console.log(`   ✅ Logged in as ${authorLoginRes.user.email}\n`);

        // 4. Upload dataset
        console.log('4️⃣ Uploading CSV dataset...');
        const datasetRes = await request('POST', '/datasets', {
            title: 'Cotton Yield Study 2020-2022',
            description: 'A 3-year study on cotton yield across different regions with pesticide usage and rainfall data.',
            tags: ['cotton', 'yield', 'pesticide', 'rainfall'],
            csvData: SAMPLE_CSV,
            filename: 'cotton-yield.csv',
        }, authorToken);
        const datasetId = datasetRes.dataset._id;
        console.log(`   ✅ Dataset uploaded: ${datasetId}`);
        console.log(`   📊 Generated ${datasetRes.generatedGraphs?.length || 0} suggested graphs\n`);

        // 5. Create research content
        console.log('5️⃣ Creating research content...');
        const contentRes = await request('POST', '/research-content', {
            title: 'Impact of Pesticide Management on Cotton Yields',
            body: `
This research examines the relationship between pesticide application levels and cotton crop yields 
across different geographic regions. The study found that cotton farming in region A showed higher yields 
with moderate pesticide use (5.0 kg/ha), while region B required slightly higher pesticide doses to 
achieve competitive yields. Climate factors, particularly rainfall patterns, also significantly influenced 
the results, with consistent rainfall above 750mm being optimal for cotton growth. The data suggests that 
Bt cotton varieties and genetically modified insect pest resistance mechanisms could reduce the need for 
high pesticide application rates in both regions.
            `,
            summary: 'Analysis of pesticide use, yields, and climate impact on cotton farming',
            tags: ['cotton', 'gm-crops', 'pesticide-management', 'yield-optimization'],
            relatedDatasetIds: [datasetId],
            relatedGraphIds: datasetRes.generatedGraphs?.map(g => g._id) || [],
        }, authorToken);
        console.log(`   ✅ Research content created: ${contentRes._id}`);
        console.log(`   🏷️ Auto-categorized as: ${contentRes.category}\n`);

        // 6. List author's datasets
        console.log('6️⃣ Listing author datasets...');
        const datasets = await request('GET', '/datasets', null, authorToken);
        console.log(`   ✅ Found ${datasets.length} dataset(s)\n`);

        // 7. List author's content
        console.log('7️⃣ Listing author research content...');
        const contents = await request('GET', '/research-content', null, authorToken);
        console.log(`   ✅ Found ${contents.length} content item(s)\n`);

        // 8. List graphs
        console.log('8️⃣ Listing author graphs...');
        const graphs = await request('GET', '/graphs', null, authorToken);
        console.log(`   ✅ Found ${graphs.length} graph(s)\n`);

        // 9. View author's changelog
        console.log('9️⃣ Viewing author activity log...');
        const authorLogRes = await request('GET', `/changelogs/author/${authorLoginRes.user._id}`, null, authorToken);
        console.log(`   ✅ Found ${authorLogRes.entries?.length || 0} activity log entries\n`);

        // 10. Admin views all changelogs
        console.log('🔟 Admin viewing all changelogs...');
        const allLogsRes = await request('GET', '/changelogs', null, adminToken);
        console.log(`   ✅ Admin found ${allLogsRes.entries?.length || 0} total activity entries\n`);

        console.log('═══════════════════════════════════════════════════════════════');
        console.log('✅ All tests passed successfully!\n');
        console.log('📋 Test Summary:');
        console.log(`   - Admin Email: ${ADMIN_EMAIL}`);
        console.log(`   - Test Author: ${TEST_AUTHOR_EMAIL}`);
        console.log(`   - Password: ${TEST_AUTHOR_PASSWORD}`);
        console.log(`   - Dataset Created: ${datasetId}`);
        console.log(`   - Content Created: ${contentRes._id}`);
        console.log('═══════════════════════════════════════════════════════════════\n');
        console.log('🌐 You can now test the full workflow:');
        console.log(`   1. Visit http://localhost:3000/author-login`);
        console.log(`   2. Login with: ${TEST_AUTHOR_EMAIL} / ${TEST_AUTHOR_PASSWORD}`);
        console.log(`   3. View your datasets, content, and activity log\n`);

        process.exit(0);
    } catch (err) {
        console.error('\n❌ Test failed:', err.message);
        process.exit(1);
    }
}

// Check prerequisites
if (!ADMIN_PASSWORD) {
    console.error('❌ Error: ADMIN_PASSWORD not set in .env file');
    process.exit(1);
}

runTests();
