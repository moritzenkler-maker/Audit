#!/usr/bin/env node

/**
 * Finding & Action API Test Script
 */

const API_BASE = "http://localhost:3001/api";

async function testFindingActionAPI() {
    console.log("🧪 Testing Finding & Action CRUD API\n");

    // Step 1: Login as Auditor
    console.log("1️⃣ Logging in as Auditor...");
    const loginResponse = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            email: "auditor@demo.com",
            password: "password123"
        })
    });

    if (!loginResponse.ok) {
        console.log("❌ Login failed");
        return;
    }

    const loginData = await loginResponse.json();
    const token = loginData.accessToken;
    const userId = loginData.user.id;
    console.log(`✅ Logged in as ${loginData.user.first_name} ${loginData.user.last_name}`);

    // Step 2: Get all Audits to get an ID
    console.log("\n2️⃣ Getting audits...");
    const auditResponse = await fetch(`${API_BASE}/audits`, {
        headers: { "Authorization": `Bearer ${token}` }
    });
    const audits = await auditResponse.json();
    const auditId = audits[0].id;
    console.log(`✅ Using Audit: ${audits[0].title}`);

    // Step 3: Create a Finding
    console.log("\n3️⃣ Creating a Finding...");
    const createFindingRes = await fetch(`${API_BASE}/findings`, {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            audit_id: auditId,
            title: "Encryption Issue",
            description: "Sensitive data is not encrypted at rest.",
            severity: "HIGH",
            category: "Security"
        })
    });

    if (!createFindingRes.ok) {
        const err = await createFindingRes.json();
        console.log(`❌ Failed to create finding: ${JSON.stringify(err)}`);
        return;
    }

    const findingData = await createFindingRes.json();
    const findingId = findingData.finding.id;
    console.log(`✅ Finding created: ${findingData.finding.title} (ID: ${findingId})`);

    // Step 4: Create an Action for this Finding
    console.log("\n4️⃣ Creating an Action...");
    const createActionRes = await fetch(`${API_BASE}/actions`, {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            finding_id: findingId,
            title: "Implement AES-256",
            description: "Enable transparent data encryption on the database.",
            assigned_to: userId,
            due_date: "2026-12-31"
        })
    });

    if (!createActionRes.ok) {
        const err = await createActionRes.json();
        console.log(`❌ Failed to create action: ${JSON.stringify(err)}`);
        return;
    }

    const actionData = await createActionRes.json();
    const actionId = actionData.action.id;
    console.log(`✅ Action created: ${actionData.action.title} (ID: ${actionId})`);

    // Step 5: Update Action Status to COMPLETED
    console.log("\n5️⃣ Updating Action to COMPLETED...");
    const updateActionRes = await fetch(`${API_BASE}/actions/${actionId}`, {
        method: "PUT",
        headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            status: "COMPLETED"
        })
    });

    if (updateActionRes.ok) {
        const updatedAction = await updateActionRes.json();
        console.log(`✅ Action updated. Status: ${updatedAction.action.status}, Completed At: ${updatedAction.action.completed_at}`);
    } else {
        console.log(`❌ Failed to update action`);
    }

    // Step 6: Get Finding with Actions
    console.log("\n6️⃣ Getting Finding details...");
    const getFindingRes = await fetch(`${API_BASE}/findings/${findingId}`, {
        headers: { "Authorization": `Bearer ${token}` }
    });
    const findingDetails = await getFindingRes.json();
    console.log(`✅ Finding retrieved. Title: ${findingDetails.title}, Actions Count: ${findingDetails.actions_count}`);

    console.log("\n✅ All Finding & Action API tests complete!");
}

testFindingActionAPI().catch(err => console.error(err));
