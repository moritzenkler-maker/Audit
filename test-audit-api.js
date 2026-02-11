#!/usr/bin/env node

/**
 * Audit API Test Script
 * Tests all CRUD operations for audits
 */

const API_BASE = "http://localhost:3001/api";

async function testAuditAPI() {
    console.log("🧪 Testing Audit CRUD API\n");

    // Step 1: Login
    console.log("1️⃣ Logging in...");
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

    // Step 2: Get all audits
    console.log("\n2️⃣ Getting all audits...");
    const getAllResponse = await fetch(`${API_BASE}/audits`, {
        headers: { "Authorization": `Bearer ${token}` }
    });

    if (getAllResponse.ok) {
        const audits = await getAllResponse.json();
        console.log(`✅ Retrieved ${audits.length} audit(s)`);
        if (audits.length > 0) {
            console.log(`   First audit: "${audits[0].title}" (${audits[0].status})`);
        }
    } else {
        console.log("❌ Failed to get audits");
    }

    // Step 3: Get audit statistics
    console.log("\n3️⃣ Getting audit statistics...");
    const statsResponse = await fetch(`${API_BASE}/audits/stats`, {
        headers: { "Authorization": `Bearer ${token}` }
    });

    if (statsResponse.ok) {
        const stats = await statsResponse.json();
        console.log(`✅ Statistics retrieved`);
        console.log(`   Total: ${stats.total}`);
        console.log(`   Planned: ${stats.by_status.planned}, In Progress: ${stats.by_status.in_progress}`);
        console.log(`   Completed: ${stats.by_status.completed}, Approved: ${stats.by_status.approved}`);
    } else {
        console.log("❌ Failed to get statistics");
    }

    // Step 4: Create new audit
    console.log("\n4️⃣ Creating new audit...");
    const createResponse = await fetch(`${API_BASE}/audits`, {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            title: "Q2 2026 SOC 2 Type II Audit",
            description: "Quarterly SOC 2 compliance audit for Q2 2026",
            audit_type: "CERTIFICATION",
            standard: "SOC_2",
            start_date: "2026-04-01",
            end_date: "2026-06-30",
            lead_auditor_id: userId
        })
    });

    let newAuditId;
    if (createResponse.ok) {
        const createData = await createResponse.json();
        newAuditId = createData.audit.id;
        console.log(`✅ Audit created successfully`);
        console.log(`   ID: ${newAuditId}`);
        console.log(`   Title: ${createData.audit.title}`);
        console.log(`   Status: ${createData.audit.status}`);
    } else {
        const error = await createResponse.json();
        console.log(`❌ Failed to create audit: ${error.message || JSON.stringify(error)}`);
        return;
    }

    // Step 5: Get single audit
    console.log("\n5️⃣ Getting audit by ID...");
    const getByIdResponse = await fetch(`${API_BASE}/audits/${newAuditId}`, {
        headers: { "Authorization": `Bearer ${token}` }
    });

    if (getByIdResponse.ok) {
        const audit = await getByIdResponse.json();
        console.log(`✅ Audit retrieved`);
        console.log(`   Title: ${audit.title}`);
        console.log(`   Lead Auditor: ${audit.lead_auditor.first_name} ${audit.lead_auditor.last_name}`);
        console.log(`   Checklists: ${audit.checklists_count}, Findings: ${audit.findings_count}`);
    } else {
        console.log("❌ Failed to get audit");
    }

    // Step 6: Update audit
    console.log("\n6️⃣ Updating audit...");
    const updateResponse = await fetch(`${API_BASE}/audits/${newAuditId}`, {
        method: "PUT",
        headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            status: "IN_PROGRESS",
            description: "Updated: Quarterly SOC 2 compliance audit - now in progress"
        })
    });

    if (updateResponse.ok) {
        const updateData = await updateResponse.json();
        console.log(`✅ Audit updated`);
        console.log(`   New status: ${updateData.audit.status}`);
        console.log(`   Updated description: ${updateData.audit.description.substring(0, 50)}...`);
    } else {
        console.log("❌ Failed to update audit");
    }

    // Step 7: Test authorization (try to access with wrong role)
    console.log("\n7️⃣ Testing RBAC (auditee trying to create audit)...");
    const auditeeLoginResponse = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            email: "auditee@demo.com",
            password: "password123"
        })
    });

    if (auditeeLoginResponse.ok) {
        const auditeeData = await auditeeLoginResponse.json();
        const auditeeToken = auditeeData.accessToken;

        const forbiddenResponse = await fetch(`${API_BASE}/audits`, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${auditeeToken}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title: "Should Fail",
                description: "This should be rejected"
            })
        });

        if (forbiddenResponse.status === 403) {
            console.log(`✅ RBAC working correctly (403 Forbidden)`);
        } else {
            console.log(`❌ RBAC not working (expected 403, got ${forbiddenResponse.status})`);
        }
    }

    // Step 8: Delete audit (Admin only - should fail for auditor)
    console.log("\n8️⃣ Testing delete (auditor trying to delete)...");
    const deleteResponse = await fetch(`${API_BASE}/audits/${newAuditId}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
    });

    if (deleteResponse.status === 403) {
        console.log(`✅ Delete protection working (403 Forbidden - Admin only)`);
    } else if (deleteResponse.ok) {
        console.log(`⚠️  Audit deleted (should be admin-only)`);
    } else {
        console.log(`❌ Unexpected response: ${deleteResponse.status}`);
    }

    console.log("\n✅ All audit API tests complete!");
}

testAuditAPI().catch(error => {
    console.error("\n❌ Test failed:", error.message);
    process.exit(1);
});
