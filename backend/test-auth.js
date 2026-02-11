#!/usr/bin/env node

/**
 * Authentication API Test Script
 * Tests registration, login, token refresh, and profile endpoints
 */

const API_BASE = "http://localhost:3001/api/auth";

async function testAuth() {
    console.log("🧪 Testing Authentication API\n");

    // Test 1: Register new user
    console.log("1️⃣ Testing Registration...");
    const registerResponse = await fetch(`${API_BASE}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            email: "test@example.com",
            password: "Test1234!",
            first_name: "Test",
            last_name: "User",
            organization_name: "Test Company",
            role: "AUDITOR"
        })
    });

    if (registerResponse.ok) {
        const registerData = await registerResponse.json();
        console.log("✅ Registration successful");
        console.log(`   User ID: ${registerData.user.id}`);
        console.log(`   Email: ${registerData.user.email}`);
        console.log(`   Role: ${registerData.user.role}`);
        console.log(`   Access Token: ${registerData.accessToken.substring(0, 20)}...`);
    } else {
        const error = await registerResponse.json();
        console.log(`❌ Registration failed: ${error.message || JSON.stringify(error)}`);
    }

    // Test 2: Login with existing user
    console.log("\n2️⃣ Testing Login...");
    const loginResponse = await fetch(`${API_BASE}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            email: "auditor@demo.com",
            password: "password123"
        })
    });

    if (loginResponse.ok) {
        const loginData = await loginResponse.json();
        console.log("✅ Login successful");
        console.log(`   User: ${loginData.user.first_name} ${loginData.user.last_name}`);
        console.log(`   Role: ${loginData.user.role}`);

        const accessToken = loginData.accessToken;
        const refreshToken = loginData.refreshToken;

        // Test 3: Get profile
        console.log("\n3️⃣ Testing Profile Endpoint...");
        const profileResponse = await fetch(`${API_BASE}/me`, {
            headers: {
                "Authorization": `Bearer ${accessToken}`
            }
        });

        if (profileResponse.ok) {
            const profileData = await profileResponse.json();
            console.log("✅ Profile retrieved");
            console.log(`   Name: ${profileData.first_name} ${profileData.last_name}`);
            console.log(`   Organization: ${profileData.organization.name}`);
            console.log(`   Subscription: ${profileData.organization.subscription_tier}`);
        } else {
            console.log("❌ Profile retrieval failed");
        }

        // Test 4: Refresh token
        console.log("\n4️⃣ Testing Token Refresh...");
        const refreshResponse = await fetch(`${API_BASE}/refresh`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ refreshToken })
        });

        if (refreshResponse.ok) {
            const refreshData = await refreshResponse.json();
            console.log("✅ Token refreshed");
            console.log(`   New Access Token: ${refreshData.accessToken.substring(0, 20)}...`);
        } else {
            console.log("❌ Token refresh failed");
        }

        // Test 5: Invalid token
        console.log("\n5️⃣ Testing Invalid Token...");
        const invalidResponse = await fetch(`${API_BASE}/me`, {
            headers: {
                "Authorization": `Bearer invalid-token`
            }
        });

        if (invalidResponse.status === 403) {
            console.log("✅ Invalid token correctly rejected");
        } else {
            console.log("❌ Invalid token should be rejected");
        }

    } else {
        const error = await loginResponse.json();
        console.log(`❌ Login failed: ${error.message}`);
    }

    console.log("\n✅ Authentication tests complete!");
}

testAuth().catch(error => {
    console.error("❌ Test failed:", error);
    process.exit(1);
});
