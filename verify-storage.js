/**
 * Storage Module Verification Script
 * Run with: node verify-storage.js
 */

// Mock localStorage for Node.js environment
class LocalStorageMock {
    constructor() {
        this.store = {};
    }

    getItem(key) {
        return this.store[key] || null;
    }

    setItem(key, value) {
        // Simulate QuotaExceededError for very large data
        if (value.length > 10 * 1024 * 1024) { // 10MB
            const error = new Error('QuotaExceededError');
            error.name = 'QuotaExceededError';
            throw error;
        }
        this.store[key] = value.toString();
    }

    removeItem(key) {
        delete this.store[key];
    }

    clear() {
        this.store = {};
    }
}

global.localStorage = new LocalStorageMock();
global.Blob = class Blob {
    constructor(parts) {
        this.size = parts.reduce((acc, part) => acc + part.length, 0);
    }
};

// Load the Storage module
const fs = require('fs');
const vm = require('vm');
const storageCode = fs.readFileSync('js/storage.js', 'utf8');

// Create a context with necessary globals
const context = {
    localStorage: global.localStorage,
    Blob: global.Blob,
    console: console,
    Storage: null
};

vm.createContext(context);
vm.runInContext(storageCode, context);

// Extract Storage from context
const Storage = context.Storage;

// Test utilities
let testsPassed = 0;
let testsFailed = 0;

function assert(condition, message) {
    if (condition) {
        console.log(`✓ ${message}`);
        testsPassed++;
    } else {
        console.error(`✗ ${message}`);
        testsFailed++;
    }
}

function testSection(title) {
    console.log(`\n${'='.repeat(60)}`);
    console.log(title);
    console.log('='.repeat(60));
}

// Run tests
testSection('Test 1: Save and Load Site');
{
    const subdomain = 'ahmad2024';
    const siteData = {
        template: 'vip-page',
        graduateData: {
            name: 'أحمد محمد',
            photo: 'data:image/jpeg;base64,test',
            welcomeMessage: 'مرحباً بكم',
            graduationDate: '2024-06-15T10:00:00Z',
            successQuote: 'النهاية مجرد بداية',
            universityPhotos: [],
            backgroundMusic: null
        }
    };

    const saveResult = Storage.saveSite(subdomain, siteData);
    assert(saveResult.success, 'Site saved successfully');
    assert(!saveResult.error, 'No error on save');

    const loadResult = Storage.loadSite(subdomain);
    assert(loadResult.success, 'Site loaded successfully');
    assert(loadResult.data !== null, 'Site data is not null');
    assert(loadResult.data.subdomain === subdomain, 'Subdomain matches');
    assert(loadResult.data.template === 'vip-page', 'Template matches');
    assert(loadResult.data.graduateData.name === 'أحمد محمد', 'Graduate name matches');
    assert(loadResult.data.createdAt !== undefined, 'createdAt timestamp exists');
    assert(loadResult.data.updatedAt !== undefined, 'updatedAt timestamp exists');
    assert(Array.isArray(loadResult.data.messages), 'Messages array initialized');
    assert(Array.isArray(loadResult.data.challengeResponses), 'Challenge responses array initialized');
    assert(loadResult.data.visitorCount === 0, 'Visitor count initialized to 0');
}

testSection('Test 2: Site Exists Check');
{
    const existingSubdomain = 'ahmad2024';
    const nonExistentSubdomain = 'nonexistent';

    assert(Storage.siteExists(existingSubdomain), 'Existing site returns true');
    assert(!Storage.siteExists(nonExistentSubdomain), 'Non-existent site returns false');
    assert(!Storage.siteExists(null), 'Null subdomain returns false');
    assert(!Storage.siteExists(''), 'Empty subdomain returns false');
}

testSection('Test 3: Save and Get Messages');
{
    const subdomain = 'messages2024';
    
    // Create site
    Storage.saveSite(subdomain, {
        template: 'vip-page',
        graduateData: { name: 'Test' }
    });

    // Save messages
    const message1 = { text: 'مبروك التخرج!' };
    const message2 = { text: 'ألف مبروك', type: 'memory-book-entry' };
    const message3 = { text: 'نجاح دائم', id: 'custom_id_123' };

    const result1 = Storage.saveMessage(subdomain, message1);
    assert(result1.success, 'Message 1 saved successfully');
    assert(result1.messageId !== null, 'Message 1 has ID');

    const result2 = Storage.saveMessage(subdomain, message2);
    assert(result2.success, 'Message 2 saved successfully');

    const result3 = Storage.saveMessage(subdomain, message3);
    assert(result3.success, 'Message 3 saved successfully');
    assert(result3.messageId === 'custom_id_123', 'Custom message ID preserved');

    // Get messages
    const getResult = Storage.getMessages(subdomain);
    assert(getResult.success, 'Messages retrieved successfully');
    assert(getResult.data.length === 3, 'All 3 messages retrieved');
    assert(getResult.data[0].text === 'مبروك التخرج!', 'Message 1 text matches');
    assert(getResult.data[0].id !== undefined, 'Message 1 has ID');
    assert(getResult.data[0].timestamp !== undefined, 'Message 1 has timestamp');
    assert(getResult.data[0].type === 'guest-message', 'Message 1 has default type');
    assert(getResult.data[1].type === 'memory-book-entry', 'Message 2 has custom type');
}

testSection('Test 4: Visitor Counter');
{
    const subdomain = 'visitor2024';
    
    // Create site
    Storage.saveSite(subdomain, {
        template: 'challenge-page',
        graduateData: { name: 'Test' }
    });

    // Get initial count
    let countResult = Storage.getVisitorCount(subdomain);
    assert(countResult.success, 'Initial count retrieved');
    assert(countResult.count === 0, 'Initial count is 0');

    // Increment counter
    for (let i = 1; i <= 5; i++) {
        const incResult = Storage.incrementVisitorCount(subdomain);
        assert(incResult.success, `Increment ${i} successful`);
        assert(incResult.count === i, `Count is ${i} after increment ${i}`);
    }

    // Get final count
    countResult = Storage.getVisitorCount(subdomain);
    assert(countResult.success, 'Final count retrieved');
    assert(countResult.count === 5, 'Final count is 5');
}

testSection('Test 5: Delete Site');
{
    const subdomain = 'delete2024';
    
    // Create site
    Storage.saveSite(subdomain, {
        template: 'vip-page',
        graduateData: { name: 'Test Delete' }
    });

    assert(Storage.siteExists(subdomain), 'Site exists before delete');

    // Delete site
    const deleteResult = Storage.deleteSite(subdomain);
    assert(deleteResult.success, 'Site deleted successfully');

    assert(!Storage.siteExists(subdomain), 'Site does not exist after delete');

    // Try to delete non-existent site
    const deleteResult2 = Storage.deleteSite('nonexistent');
    assert(!deleteResult2.success, 'Deleting non-existent site fails');
    assert(deleteResult2.error !== null, 'Error message provided for non-existent site');
}

testSection('Test 6: Get All Subdomains');
{
    // Clear storage first
    localStorage.clear();

    // Create multiple sites
    const subdomains = ['site1', 'site2', 'site3'];
    subdomains.forEach(subdomain => {
        Storage.saveSite(subdomain, {
            template: 'vip-page',
            graduateData: { name: subdomain }
        });
    });

    const allSubdomains = Storage.getAllSubdomains();
    assert(allSubdomains.length === 3, 'All 3 subdomains retrieved');
    assert(allSubdomains.includes('site1'), 'site1 in list');
    assert(allSubdomains.includes('site2'), 'site2 in list');
    assert(allSubdomains.includes('site3'), 'site3 in list');
}

testSection('Test 7: Error Handling - Invalid Inputs');
{
    // Invalid subdomain
    let result = Storage.saveSite(null, {});
    assert(!result.success, 'Null subdomain rejected');
    assert(result.error !== null, 'Error message for null subdomain');

    result = Storage.saveSite('', {});
    assert(!result.success, 'Empty subdomain rejected');

    result = Storage.saveSite(123, {});
    assert(!result.success, 'Non-string subdomain rejected');

    // Invalid site data
    result = Storage.saveSite('test', null);
    assert(!result.success, 'Null site data rejected');

    result = Storage.saveSite('test', 'not an object');
    assert(!result.success, 'Non-object site data rejected');

    // Invalid message
    Storage.saveSite('msgtest', { graduateData: { name: 'Test' } });
    result = Storage.saveMessage('msgtest', null);
    assert(!result.success, 'Null message rejected');
    assert(result.messageId === null, 'No message ID for failed save');

    result = Storage.saveMessage('msgtest', {});
    assert(!result.success, 'Message without text rejected');

    // Operations on non-existent site
    result = Storage.getMessages('nonexistent');
    assert(!result.success, 'Getting messages from non-existent site fails');

    result = Storage.incrementVisitorCount('nonexistent');
    assert(!result.success, 'Incrementing counter for non-existent site fails');

    result = Storage.getVisitorCount('nonexistent');
    assert(!result.success, 'Getting count for non-existent site fails');
}

testSection('Test 8: Data Persistence and Updates');
{
    const subdomain = 'update2024';
    
    // Create initial site
    Storage.saveSite(subdomain, {
        template: 'vip-page',
        graduateData: { name: 'Initial Name' }
    });

    const loadResult1 = Storage.loadSite(subdomain);
    const createdAt = loadResult1.data.createdAt;

    // Wait a bit to ensure different timestamp
    setTimeout(() => {}, 10);

    // Update site
    Storage.saveSite(subdomain, {
        template: 'memory-book',
        graduateData: { name: 'Updated Name' }
    });

    const loadResult2 = Storage.loadSite(subdomain);
    assert(loadResult2.data.graduateData.name === 'Updated Name', 'Name updated');
    assert(loadResult2.data.template === 'memory-book', 'Template updated');
    assert(loadResult2.data.createdAt === createdAt, 'createdAt preserved on update');
    assert(loadResult2.data.updatedAt !== createdAt, 'updatedAt changed on update');
}

testSection('Test 9: Data Structure Validation');
{
    const subdomain = 'structure2024';
    
    Storage.saveSite(subdomain, {
        template: 'vip-page',
        graduateData: {
            name: 'Test',
            photo: 'data:image/jpeg;base64,test',
            welcomeMessage: 'Welcome',
            graduationDate: '2024-06-15T10:00:00Z',
            successQuote: 'Quote',
            universityPhotos: ['photo1', 'photo2'],
            backgroundMusic: 'audio_data'
        }
    });

    const loadResult = Storage.loadSite(subdomain);
    const data = loadResult.data;

    // Check required structure
    assert(data.subdomain === subdomain, 'Subdomain field present');
    assert(data.template === 'vip-page', 'Template field present');
    assert(typeof data.graduateData === 'object', 'graduateData is object');
    assert(Array.isArray(data.messages), 'messages is array');
    assert(Array.isArray(data.challengeResponses), 'challengeResponses is array');
    assert(typeof data.visitorCount === 'number', 'visitorCount is number');
    assert(typeof data.createdAt === 'string', 'createdAt is string');
    assert(typeof data.updatedAt === 'string', 'updatedAt is string');

    // Check graduateData structure
    assert(data.graduateData.name === 'Test', 'graduateData.name preserved');
    assert(data.graduateData.photo === 'data:image/jpeg;base64,test', 'graduateData.photo preserved');
    assert(Array.isArray(data.graduateData.universityPhotos), 'universityPhotos is array');
    assert(data.graduateData.universityPhotos.length === 2, 'universityPhotos length preserved');
}

// Summary
testSection('Test Summary');
console.log(`\nTotal Tests: ${testsPassed + testsFailed}`);
console.log(`Passed: ${testsPassed}`);
console.log(`Failed: ${testsFailed}`);

if (testsFailed === 0) {
    console.log('\n✓ All tests passed!');
    process.exit(0);
} else {
    console.log(`\n✗ ${testsFailed} test(s) failed`);
    process.exit(1);
}
