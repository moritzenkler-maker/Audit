import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany } from "typeorm";
import { Organization } from "./Organization";
import { Audit } from "./Audit";
import { Response } from "./Response";
import { Finding } from "./Finding";
import { Action } from "./Action";

export enum UserRole {
    ADMIN = "ADMIN",
    AUDITOR = "AUDITOR",
    AUDITEE = "AUDITEE",
    VIEWER = "VIEWER"
}

@Entity()
export class User {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column({ unique: true })
    email!: string;

    @Column()
    password_hash!: string;

    @Column()
    first_name!: string;

    @Column()
    last_name!: string;

    @Column({
        type: "text",
        default: UserRole.AUDITEE
    })
    role!: UserRole;

    @Column({ default: true })
    is_active!: boolean;

    @ManyToOne(() => Organization, organization => organization.users)
    organization!: Organization;

    @Column()
    organization_id!: string;

    @CreateDateColumn()
    created_at!: Date;

    @UpdateDateColumn()
    updated_at!: Date;

    // Relations
    @OneToMany(() => Audit, audit => audit.lead_auditor)
    led_audits!: Audit[];

    @OneToMany(() => Response, response => response.auditor)
    responses_as_auditor!: Response[];

    @OneToMany(() => Response, response => response.auditee)
    responses_as_auditee!: Response[];

    @OneToMany(() => Finding, finding => finding.identified_by_user)
    identified_findings!: Finding[];

    @OneToMany(() => Finding, finding => finding.assigned_to_user)
    assigned_findings!: Finding[];

    @OneToMany(() => Action, action => action.assigned_to_user)
    assigned_actions!: Action[];
}
