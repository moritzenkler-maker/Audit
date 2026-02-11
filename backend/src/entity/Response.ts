import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn } from "typeorm";
import { Audit } from "./Audit";
import { ChecklistItem } from "./ChecklistItem";
import { User } from "./User";
import { Finding } from "./Finding";

export enum ResponseRating {
    COMPLIANT = "COMPLIANT",
    PARTIAL = "PARTIAL",
    NON_COMPLIANT = "NON_COMPLIANT",
    NOT_APPLICABLE = "NOT_APPLICABLE"
}

@Entity()
export class Response {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @ManyToOne(() => Audit, audit => audit.responses)
    @JoinColumn({ name: "audit_id" })
    audit!: Audit;

    @Column()
    audit_id!: string;

    @ManyToOne(() => ChecklistItem, item => item.responses)
    @JoinColumn({ name: "checklist_item_id" })
    checklist_item!: ChecklistItem;

    @Column()
    checklist_item_id!: string;

    @Column({ type: "text", nullable: true })
    response_text?: string;

    @Column({
        type: "text",
        nullable: true
    })
    rating?: ResponseRating;

    @ManyToOne(() => User, user => user.responses_as_auditor, { nullable: true })
    @JoinColumn({ name: "auditor_id" })
    auditor?: User;

    @Column({ nullable: true })
    auditor_id?: string;

    @ManyToOne(() => User, user => user.responses_as_auditee, { nullable: true })
    @JoinColumn({ name: "auditee_id" })
    auditee?: User;

    @Column({ nullable: true })
    auditee_id?: string;

    @CreateDateColumn()
    created_at!: Date;

    @UpdateDateColumn()
    updated_at!: Date;

    // Relations
    @OneToMany(() => Finding, finding => finding.response)
    findings!: Finding[];
}
