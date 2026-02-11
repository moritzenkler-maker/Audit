import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne } from "typeorm";
import { User } from "./User";

@Entity()
export class AuditLog {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @ManyToOne(() => User)
    user!: User;

    @Column({ nullable: true })
    user_id!: string;

    @Column()
    action!: string; // CREATE, UPDATE, DELETE, LOGIN, etc.

    @Column()
    entity_type!: string; // Audit, Finding, User, etc.

    @Column()
    entity_id!: string;

    @Column({ type: "text", nullable: true })
    changes!: string; // JSON string of changes

    @Column({ nullable: true })
    ip_address!: string;

    @CreateDateColumn()
    created_at!: Date;
}
