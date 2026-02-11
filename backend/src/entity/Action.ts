import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from "typeorm";
import { Finding } from "./Finding";
import { User } from "./User";

export enum ActionStatus {
    OPEN = "OPEN",
    IN_PROGRESS = "IN_PROGRESS",
    COMPLETED = "COMPLETED",
    CANCELLED = "CANCELLED",
    OVERDUE = "OVERDUE"
}

export enum ActionPriority {
    HIGH = "HIGH",
    MEDIUM = "MEDIUM",
    LOW = "LOW"
}

@Entity()
export class Action {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @ManyToOne(() => Finding, finding => finding.actions)
    @JoinColumn({ name: "finding_id" })
    finding!: Finding;

    @Column()
    finding_id!: string;

    @Column()
    title!: string;

    @Column({ type: "text" })
    description!: string;

    @ManyToOne(() => User, user => user.assigned_actions, { nullable: true })
    @JoinColumn({ name: "assigned_to" })
    assigned_to_user?: User;

    @Column({ nullable: true })
    assigned_to?: string;

    @Column({
        type: "text",
        default: ActionStatus.OPEN
    })
    status!: ActionStatus;

    @Column({
        type: "text",
        default: ActionPriority.MEDIUM
    })
    priority!: ActionPriority;

    @Column({ type: "date" })
    due_date!: Date;

    @Column({ type: "datetime", nullable: true })
    completed_at?: Date;

    @CreateDateColumn()
    created_at!: Date;

    @UpdateDateColumn()
    updated_at!: Date;
}
