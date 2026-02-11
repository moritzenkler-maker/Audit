import "reflect-metadata";
import { AppDataSource } from "./data-source";
import { Organization } from "./entity/Organization";
import { User, UserRole } from "./entity/User";
import { Audit, AuditType, AuditStandard, AuditStatus } from "./entity/Audit";
import { Checklist } from "./entity/Checklist";
import { ChecklistItem } from "./entity/ChecklistItem";
import { AuditChecklist, AuditChecklistStatus } from "./entity/AuditChecklist";
import { Response, ResponseRating } from "./entity/Response";
import { Finding, FindingSeverity, FindingStatus } from "./entity/Finding";
import { Action, ActionStatus, ActionPriority } from "./entity/Action";
import * as bcrypt from "bcrypt";

async function seed() {
    await AppDataSource.initialize();
    console.log("🌱 Seeding database...\n");

    // 1. Create Organization
    const orgRepo = AppDataSource.getRepository(Organization);
    let org = await orgRepo.findOne({ where: { name: "Demo Company GmbH" } });

    if (!org) {
        org = orgRepo.create({
            name: "Demo Company GmbH",
            subscription_tier: "PROFESSIONAL",
            settings: JSON.stringify({ theme: "dark", language: "de" })
        });
        await orgRepo.save(org);
        console.log("✅ Created organization: Demo Company GmbH");
    }

    // 2. Create Users
    const userRepo = AppDataSource.getRepository(User);
    const password_hash = await bcrypt.hash("password123", 10);

    const users = [
        {
            email: "admin@demo.com",
            password_hash,
            first_name: "Max",
            last_name: "Mustermann",
            role: UserRole.ADMIN,
            organization_id: org.id
        },
        {
            email: "auditor@demo.com",
            password_hash,
            first_name: "Anna",
            last_name: "Schmidt",
            role: UserRole.AUDITOR,
            organization_id: org.id
        },
        {
            email: "auditee@demo.com",
            password_hash,
            first_name: "Thomas",
            last_name: "Müller",
            role: UserRole.AUDITEE,
            organization_id: org.id
        }
    ];

    const createdUsers: User[] = [];
    for (const userData of users) {
        let user = await userRepo.findOne({ where: { email: userData.email } });
        if (!user) {
            user = userRepo.create(userData);
            await userRepo.save(user);
            console.log(`✅ Created user: ${user.email} (${user.role})`);
        }
        createdUsers.push(user);
    }

    const [admin, auditor, auditee] = createdUsers;

    // 3. Create Checklists
    const checklistRepo = AppDataSource.getRepository(Checklist);
    let iso27001Checklist = await checklistRepo.findOne({ where: { name: "ISO 27001:2022 Checklist" } });

    if (!iso27001Checklist) {
        iso27001Checklist = checklistRepo.create({
            name: "ISO 27001:2022 Checklist",
            description: "Comprehensive ISO 27001 audit checklist covering all Annex A controls",
            standard: "ISO_27001",
            version: "2022",
            is_template: true,
            created_by: admin.id,
            organization_id: org.id
        });
        await checklistRepo.save(iso27001Checklist);
        console.log("✅ Created checklist: ISO 27001:2022");
    }

    // 4. Create Checklist Items
    const itemRepo = AppDataSource.getRepository(ChecklistItem);
    const items = [
        {
            checklist_id: iso27001Checklist.id,
            question_text: "Are information security policies documented and approved by management?",
            control_reference: "A.5.1",
            category: "Information Security Policies",
            order: 1,
            required: true
        },
        {
            checklist_id: iso27001Checklist.id,
            question_text: "Is there a formal user registration and de-registration process?",
            control_reference: "A.9.2.1",
            category: "Access Control",
            order: 2,
            required: true
        },
        {
            checklist_id: iso27001Checklist.id,
            question_text: "Are cryptographic controls used to protect sensitive information?",
            control_reference: "A.10.1.1",
            category: "Cryptography",
            order: 3,
            required: true
        },
        {
            checklist_id: iso27001Checklist.id,
            question_text: "Is there a documented incident management procedure?",
            control_reference: "A.16.1.1",
            category: "Incident Management",
            order: 4,
            required: true
        }
    ];

    const createdItems: ChecklistItem[] = [];
    for (const itemData of items) {
        let item = await itemRepo.findOne({
            where: {
                checklist_id: itemData.checklist_id,
                control_reference: itemData.control_reference
            }
        });
        if (!item) {
            item = itemRepo.create(itemData);
            await itemRepo.save(item);
            console.log(`✅ Created checklist item: ${item.control_reference}`);
        }
        createdItems.push(item);
    }

    // 5. Create Audit
    const auditRepo = AppDataSource.getRepository(Audit);
    let audit = await auditRepo.findOne({ where: { title: "Q1 2026 ISO 27001 Internal Audit" } });

    if (!audit) {
        audit = auditRepo.create({
            title: "Q1 2026 ISO 27001 Internal Audit",
            description: "Quarterly internal audit to verify ISO 27001 compliance",
            audit_type: AuditType.INTERNAL,
            standard: AuditStandard.ISO_27001,
            status: AuditStatus.IN_PROGRESS,
            start_date: new Date("2026-02-01"),
            end_date: new Date("2026-02-28"),
            lead_auditor_id: auditor.id,
            organization_id: org.id
        });
        await auditRepo.save(audit);
        console.log("✅ Created audit: Q1 2026 ISO 27001 Internal Audit");
    }

    // 6. Link Checklist to Audit
    const auditChecklistRepo = AppDataSource.getRepository(AuditChecklist);
    let auditChecklist = await auditChecklistRepo.findOne({
        where: {
            audit_id: audit.id,
            checklist_id: iso27001Checklist.id
        }
    });

    if (!auditChecklist) {
        auditChecklist = auditChecklistRepo.create({
            audit_id: audit.id,
            checklist_id: iso27001Checklist.id,
            assigned_to: auditor.id,
            status: AuditChecklistStatus.IN_PROGRESS
        });
        await auditChecklistRepo.save(auditChecklist);
        console.log("✅ Linked checklist to audit");
    }

    // 7. Create Responses
    const responseRepo = AppDataSource.getRepository(Response);
    const responses = [
        {
            audit_id: audit.id,
            checklist_item_id: createdItems[0].id,
            response_text: "Yes, information security policy v2.1 is documented and approved by CEO on 2025-12-15",
            rating: ResponseRating.COMPLIANT,
            auditor_id: auditor.id,
            auditee_id: auditee.id
        },
        {
            audit_id: audit.id,
            checklist_item_id: createdItems[1].id,
            response_text: "User registration process exists but de-registration is not consistently followed",
            rating: ResponseRating.PARTIAL,
            auditor_id: auditor.id,
            auditee_id: auditee.id
        },
        {
            audit_id: audit.id,
            checklist_item_id: createdItems[2].id,
            response_text: "No encryption is used for data at rest in the file server",
            rating: ResponseRating.NON_COMPLIANT,
            auditor_id: auditor.id,
            auditee_id: auditee.id
        }
    ];

    const createdResponses: Response[] = [];
    for (const responseData of responses) {
        let response = await responseRepo.findOne({
            where: {
                audit_id: responseData.audit_id,
                checklist_item_id: responseData.checklist_item_id
            }
        });
        if (!response) {
            response = responseRepo.create(responseData);
            await responseRepo.save(response);
            console.log(`✅ Created response: ${response.rating}`);
        }
        createdResponses.push(response);
    }

    // 8. Create Findings
    const findingRepo = AppDataSource.getRepository(Finding);
    const findings = [
        {
            audit_id: audit.id,
            response_id: createdResponses[2].id,
            title: "Missing Encryption for Data at Rest",
            description: "File server does not implement encryption for sensitive data at rest, violating A.10.1.1",
            severity: FindingSeverity.HIGH,
            category: "Cryptography",
            status: FindingStatus.OPEN,
            identified_by: auditor.id,
            assigned_to: auditee.id,
            due_date: new Date("2026-03-15")
        },
        {
            audit_id: audit.id,
            response_id: createdResponses[1].id,
            title: "Incomplete User De-registration Process",
            description: "User de-registration is not consistently followed, leading to orphaned accounts",
            severity: FindingSeverity.MEDIUM,
            category: "Access Control",
            status: FindingStatus.IN_PROGRESS,
            identified_by: auditor.id,
            assigned_to: auditee.id,
            due_date: new Date("2026-02-28")
        }
    ];

    const createdFindings: Finding[] = [];
    for (const findingData of findings) {
        let finding = await findingRepo.findOne({
            where: {
                audit_id: findingData.audit_id,
                title: findingData.title
            }
        });
        if (!finding) {
            finding = findingRepo.create(findingData);
            await findingRepo.save(finding);
            console.log(`✅ Created finding: ${finding.title}`);
        }
        createdFindings.push(finding);
    }

    // 9. Create Actions
    const actionRepo = AppDataSource.getRepository(Action);
    const actions = [
        {
            finding_id: createdFindings[0].id,
            title: "Implement BitLocker encryption on file server",
            description: "Enable BitLocker full-disk encryption on the file server to protect data at rest",
            responsible_user_id: auditee.id,
            status: ActionStatus.OPEN,
            priority: ActionPriority.HIGH,
            due_date: new Date("2026-03-10")
        },
        {
            finding_id: createdFindings[1].id,
            title: "Automate user de-registration workflow",
            description: "Implement automated workflow in HR system to trigger account deactivation",
            responsible_user_id: auditee.id,
            status: ActionStatus.IN_PROGRESS,
            priority: ActionPriority.MEDIUM,
            due_date: new Date("2026-02-25")
        }
    ];

    for (const actionData of actions) {
        let action = await actionRepo.findOne({
            where: {
                finding_id: actionData.finding_id,
                title: actionData.title
            }
        });
        if (!action) {
            action = actionRepo.create(actionData);
            await actionRepo.save(action);
            console.log(`✅ Created action: ${action.title}`);
        }
    }

    console.log("\n🎉 Seeding complete!");
    console.log("\n📊 Summary:");
    console.log(`   - 1 Organization`);
    console.log(`   - 3 Users (Admin, Auditor, Auditee)`);
    console.log(`   - 1 Audit (ISO 27001 Q1 2026)`);
    console.log(`   - 1 Checklist (4 items)`);
    console.log(`   - 3 Responses`);
    console.log(`   - 2 Findings`);
    console.log(`   - 2 Actions`);
    console.log("\n🔐 Login credentials:");
    console.log(`   admin@demo.com / password123`);
    console.log(`   auditor@demo.com / password123`);
    console.log(`   auditee@demo.com / password123`);

    await AppDataSource.destroy();
    process.exit(0);
}

seed().catch(error => {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
});
