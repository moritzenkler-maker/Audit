import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn } from "typeorm";
import { Organization } from "./Organization";
import { User } from "./User";
import { AuditChecklist } from "./AuditChecklist";
import { Response } from "./Response";
import { Finding } from "./Finding";

export enum AuditType {
    INTERNAL = "INTERNAL",
    EXTERNAL = "EXTERNAL",
    CERTIFICATION = "CERTIFICATION",
    SURVEILLANCE = "SURVEILLANCE"
}

export enum AuditStandard {
    ISO_27001 = "ISO_27001",
    SOC_2 = "SOC_2",
    ISO_9001 = "ISO_9001",
    GDPR = "GDPR",
    CUSTOM = "CUSTOM"
}

export enum AuditStatus {
    PLANNED = "PLANNED",
    IN_PROGRESS = "IN_PROGRESS",
    COMPLETED = "COMPLETED",
    APPROVED = "APPROVED",
    CANCELLED = "CANCELLED"
}

@Entity()
export class Audit {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column()
    title!: string;

    @Column({ type: "text", nullable: true })
    description!: string;

    @Column({
        type: "text",
        default: AuditType.INTERNAL
    })
    audit_type!: AuditType;

    @Column({
        type: "text",
        default: AuditStandard.ISO_27001
    })
    standard!: AuditStandard;

    @Column({
        type: "text",
        default: AuditStatus.PLANNED
    })
    status!: AuditStatus;

    @Column({ type: "date", nullable: true })
    start_date?: Date;

    @Column({ type: "date", nullable: true })
    end_date?: Date;

    @ManyToOne(() => User, user => user.led_audits)
    @JoinColumn({ name: "lead_auditor_id" })
    lead_auditor!: User;

    @Column()
    lead_auditor_id!: string;

    @ManyToOne(() => Organization, organization => organization.audits)
    @JoinColumn({ name: "organization_id" })
    organization!: Organization;

    @Column()
    organization_id!: string;

    @CreateDateColumn()
    created_at!: Date;

    @UpdateDateColumn()
    updated_at!: Date;

    // Relations
    @OneToMany(() => AuditChecklist, auditChecklist => auditChecklist.audit)
    audit_checklists!: AuditChecklist[];

    @OneToMany(() => Response, response => response.audit)
    responses!: Response[];

    @OneToMany(() => Finding, finding => finding.audit)
    findings!: Finding[];
}
