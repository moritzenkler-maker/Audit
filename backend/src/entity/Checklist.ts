import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany } from "typeorm";
import { Organization } from "./Organization";
import { User } from "./User";
import { ChecklistItem } from "./ChecklistItem";
import { AuditChecklist } from "./AuditChecklist";

@Entity()
export class Checklist {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column()
    name!: string;

    @Column({ type: "text", nullable: true })
    description!: string;

    @Column({ nullable: true })
    standard!: string; // ISO_27001, SOC_2, etc.

    @Column({ default: "1.0" })
    version!: string;

    @Column({ default: false })
    is_template!: boolean; // Global template vs. organization-specific

    @Column({ nullable: true })
    organization_id!: string;

    @ManyToOne(() => Organization)
    organization!: Organization;

    @ManyToOne(() => User)
    created_by_user!: User;

    @Column({ nullable: true })
    created_by!: string;

    @CreateDateColumn()
    created_at!: Date;

    @UpdateDateColumn()
    updated_at!: Date;

    // Relations
    @OneToMany(() => ChecklistItem, item => item.checklist)
    items!: ChecklistItem[];

    @OneToMany(() => AuditChecklist, auditChecklist => auditChecklist.checklist)
    audit_checklists!: AuditChecklist[];
}
