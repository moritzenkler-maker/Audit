import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn } from "typeorm";
import { Audit } from "./Audit";
import { Response } from "./Response";
import { User } from "./User";
import { Action } from "./Action";

export enum FindingSeverity {
    CRITICAL = "CRITICAL",
    HIGH = "HIGH",
    MEDIUM = "MEDIUM",
    LOW = "LOW"
}

export enum FindingStatus {
    OPEN = "OPEN",
    IN_PROGRESS = "IN_PROGRESS",
    RESOLVED = "RESOLVED",
    ACCEPTED = "ACCEPTED"
}

@Entity()
export class Finding {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @ManyToOne(() => Audit, audit => audit.findings)
    @JoinColumn({ name: "audit_id" })
    audit!: Audit;

    @Column()
    audit_id!: string;

    @ManyToOne(() => Response, response => response.findings, { nullable: true })
    @JoinColumn({ name: "response_id" })
    response?: Response;

    @Column({ nullable: true })
    response_id?: string;

    @Column()
    title!: string;

    @Column({ type: "text" })
    description!: string;

    @Column({
        type: "text",
        default: FindingSeverity.MEDIUM
    })
    severity!: FindingSeverity;

    @Column({ nullable: true })
    category!: string;

    @Column({
        type: "text",
        default: FindingStatus.OPEN
    })
    status!: FindingStatus;

    @ManyToOne(() => User, user => user.identified_findings)
    @JoinColumn({ name: "identified_by" })
    identified_by_user!: User;

    @Column()
    identified_by!: string;

    @ManyToOne(() => User, user => user.assigned_findings, { nullable: true })
    @JoinColumn({ name: "assigned_to" })
    assigned_to_user?: User;

    @Column({ nullable: true })
    assigned_to?: string;

    @Column({ type: "date", nullable: true })
    due_date?: Date;

    @CreateDateColumn()
    created_at!: Date;

    @UpdateDateColumn()
    updated_at!: Date;

    // Relations
    @OneToMany(() => Action, action => action.finding)
    actions!: Action[];
}
