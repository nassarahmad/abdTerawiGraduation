/**
 * Router Verification Script
 * Run this in Node.js to verify router logic
 */

// Mock window object for Node.js
global.window = {
    location: { hash: '' },
    addEventListener: function() {}
};

// Load router code (simplified for testing)
const Router = (function() {
    'use strict';
    
    function parseRoute(route) {
        const parts = route.replace(/^\//, '').split('/').filter(p => p);
        
        if (parts.length === 0) {
            return {
                type: 'landing',
                subdomain: null,
                page: null,
                raw: route
            };
        }
        
        const subdomain = parts[0];
        const page = parts[1] || 'main';
        
        let type = 'graduate-page';
        if (page === 'dashboard') {
            type = 'dashboard';
        } else if (page === 'setup') {
            type = 'setup';
        }
        
        return {
            type: type,
            subdomain: subdomain,
            page: page,
            raw: route
        };
    }
    
    return { parseRoute };
})();

// Test cases
const tests = [
    {
        name: 'Landing page route',
        input: '/',
        expected: { type: 'landing', subdomain: null, page: null }
    },
    {
        name: 'Graduate page route',
        input: '/ahmad2024',
        expected: { type: 'graduate-page', subdomain: 'ahmad2024', page: 'main' }
    },
    {
        name: 'Dashboard route',
        input: '/ahmad2024/dashboard',
        expected: { type: 'dashboard', subdomain: 'ahmad2024', page: 'dashboard' }
    },
    {
        name: 'Setup route',
        input: '/ahmad2024/setup',
        expected: { type: 'setup', subdomain: 'ahmad2024', page: 'setup' }
    },
    {
        name: 'Empty hash',
        input: '',
        expected: { type: 'landing', subdomain: null, page: null }
    }
];

// Run tests
console.log('🧪 Running Router Verification Tests\n');

let passed = 0;
let failed = 0;

tests.forEach(test => {
    const result = Router.parseRoute(test.input);
    const match = 
        result.type === test.expected.type &&
        result.subdomain === test.expected.subdomain &&
        result.page === test.expected.page;
    
    if (match) {
        console.log(`✅ PASS: ${test.name}`);
        console.log(`   Input: "${test.input}"`);
        console.log(`   Output: type="${result.type}", subdomain="${result.subdomain}", page="${result.page}"\n`);
        passed++;
    } else {
        console.log(`❌ FAIL: ${test.name}`);
        console.log(`   Input: "${test.input}"`);
        console.log(`   Expected: type="${test.expected.type}", subdomain="${test.expected.subdomain}", page="${test.expected.page}"`);
        console.log(`   Got: type="${result.type}", subdomain="${result.subdomain}", page="${result.page}"\n`);
        failed++;
    }
});

console.log(`\n📊 Results: ${passed} passed, ${failed} failed out of ${tests.length} tests`);

if (failed === 0) {
    console.log('✨ All tests passed! Router is working correctly.\n');
    process.exit(0);
} else {
    console.log('⚠️  Some tests failed. Please review the implementation.\n');
    process.exit(1);
}
