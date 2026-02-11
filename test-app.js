#!/usr/bin/env node

/**
 * Full Application Test Suite
 * Tests backend APIs and frontend pages
 */

const API_BASE = "http://localhost:3001";
const FRONTEND_BASE = "http://localhost:3000";

async function testBackend() {
    console.log("🔧 Testing Backend APIs\n");

    // Test 1: Health Check
    console.log("1️⃣ Health Check...");
    const healthResponse = await fetch(`${API_BASE}/health`);
    if (healthResponse.ok) {
        const health = await healthResponse.json();
        console.log(`✅ Server is healthy (${health.status})`);
    } else {
        console.log("❌ Health check failed");
        return false;
    }

    // Test 2: Login
    console.log("\n2️⃣ Testing Login...");
    const loginResponse = await fetch(`${API_BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            email: "auditor@demo.com",
            password: "password123"
        })
    });

    if (!loginResponse.ok) {
        console.log("❌ Login failed");
        return false;
    }

    const loginData = await loginResponse.json();
    const accessToken = loginData.accessToken;
    console.log(`✅ Login successful (${loginData.user.first_name} ${loginData.user.last_name})`);
    console.log(`   Role: ${loginData.user.role}`);

    // Test 3: Get Profile
    console.log("\n3️⃣ Testing Profile...");
    const profileResponse = await fetch(`${API_BASE}/api/auth/me`, {
        headers: { "Authorization": `Bearer ${accessToken}` }
    });

    if (profileResponse.ok) {
        const profile = await profileResponse.json();
        console.log(`✅ Profile retrieved`);
        console.log(`   Organization: ${profile.organization.name}`);
        console.log(`   Subscription: ${profile.organization.subscription_tier}`);
    } else {
        console.log("❌ Profile retrieval failed");
        return false;
    }

    // Test 4: Get Controls
    console.log("\n4️⃣ Testing Controls API...");
    const controlsResponse = await fetch(`${API_BASE}/controls`);
    if (controlsResponse.ok) {
        const controls = await controlsResponse.json();
        console.log(`✅ Controls retrieved (${controls.length} controls)`);
        if (controls.length > 0) {
            console.log(`   First control: ${controls[0].control_id} - ${controls[0].title.substring(0, 50)}...`);
        } else {
            console.log(`   Note: No controls in database (legacy table)`);
        }
    } else {
        console.log("❌ Controls retrieval failed");
        return false;
    }

    return true;
}

async function testFrontend() {
    console.log("\n\n🎨 Testing Frontend Pages\n");

    // Test 1: Landing Page
    console.log("1️⃣ Testing Landing Page...");
    const landingResponse = await fetch(FRONTEND_BASE);
    if (landingResponse.ok) {
        const html = await landingResponse.text();
        if (html.includes("AuditReady")) {
            console.log("✅ Landing page loads");
        } else {
            console.log("⚠️  Landing page loads but content may be incomplete");
        }
    } else {
        console.log("❌ Landing page failed to load");
        return false;
    }

    // Test 2: Dashboard
    console.log("\n2️⃣ Testing Dashboard...");
    const dashboardResponse = await fetch(`${FRONTEND_BASE}/dashboard`);
    if (dashboardResponse.ok) {
        console.log("✅ Dashboard page loads");
    } else {
        console.log("❌ Dashboard failed to load");
        return false;
    }

    // Test 3: Control Library
    console.log("\n3️⃣ Testing Control Library...");
    const controlsPageResponse = await fetch(`${FRONTEND_BASE}/dashboard/controls`);
    if (controlsPageResponse.ok) {
        console.log("✅ Control Library page loads");
    } else {
        console.log("❌ Control Library failed to load");
        return false;
    }

    return true;
}

async function runTests() {
    console.log("╔════════════════════════════════════════════════════╗");
    console.log("║   Audit Platform - Full Application Test Suite    ║");
    console.log("╚════════════════════════════════════════════════════╝\n");

    const backendOk = await testBackend();
    const frontendOk = await testFrontend();

    console.log("\n\n╔════════════════════════════════════════════════════╗");
    console.log("║                   Test Summary                     ║");
    console.log("╚════════════════════════════════════════════════════╝");
    console.log(`Backend:  ${backendOk ? '✅ PASS' : '❌ FAIL'}`);
    console.log(`Frontend: ${frontendOk ? '✅ PASS' : '❌ FAIL'}`);

    if (backendOk && frontendOk) {
        console.log("\n🎉 All tests passed! Application is ready.");
        console.log("\n📍 Access Points:");
        console.log(`   Frontend: ${FRONTEND_BASE}`);
        console.log(`   Backend:  ${API_BASE}`);
        console.log(`   API Docs: See auth-api-docs.md`);
        console.log("\n🔐 Test Credentials:");
        console.log(`   Email: auditor@demo.com`);
        console.log(`   Password: password123`);
    } else {
        console.log("\n❌ Some tests failed. Please check the errors above.");
        process.exit(1);
    }
}

runTests().catch(error => {
    console.error("\n❌ Test suite failed:", error.message);
    process.exit(1);
});
