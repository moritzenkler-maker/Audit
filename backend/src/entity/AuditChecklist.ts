import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne } from "typeorm";
import { Audit } from "./Audit";
import { Checklist } from "./Checklist";
import { User } from "./User";

export enum AuditChecklistStatus {
    NOT_STARTED = "NOT_STARTED",
    IN_PROGRESS = "IN_PROGRESS",
    COMPLETED = "COMPLETED"
}

@Entity()
export class AuditChecklist {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @ManyToOne(() => Audit, audit => audit.audit_checklists)
    audit!: Audit;

    @Column()
    audit_id!: string;

    @ManyToOne(() => Checklist, checklist => checklist.audit_checklists)
    checklist!: Checklist;

    @Column()
    checklist_id!: string;

    @ManyToOne(() => User)
    assigned_to_user!: User;

    @Column({ nullable: true })
    assigned_to!: string;

    @Column({
        type: "text",
        default: AuditChecklistStatus.NOT_STARTED
    })
    status!: AuditChecklistStatus;

    @CreateDateColumn()
    created_at!: Date;

    @UpdateDateColumn()
    updated_at!: Date;
}
