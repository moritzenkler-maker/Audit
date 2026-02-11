import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from "typeorm";
import { User } from "./User";
import { Audit } from "./Audit";

@Entity()
export class Organization {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column()
    name!: string;

    @Column({ type: "text", nullable: true })
    settings!: string; // JSON string for configuration

    @Column({ default: "STARTER" })
    subscription_tier!: string; // STARTER, PROFESSIONAL, ENTERPRISE

    @Column({ default: true })
    is_active!: boolean;

    @CreateDateColumn()
    created_at!: Date;

    @UpdateDateColumn()
    updated_at!: Date;

    // Relations
    @OneToMany(() => User, user => user.organization)
    users!: User[];

    @OneToMany(() => Audit, audit => audit.organization)
    audits!: Audit[];
}
