import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne } from "typeorm";
import { User } from "./User";

export enum EvidenceLinkedType {
    AUDIT = "AUDIT",
    RESPONSE = "RESPONSE",
    FINDING = "FINDING",
    ACTION = "ACTION"
}

@Entity()
export class Evidence {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column()
    file_name!: string;

    @Column()
    file_path!: string; // S3 URL or local path

    @Column()
    file_size!: number; // in bytes

    @Column()
    mime_type!: string;

    @ManyToOne(() => User)
    uploaded_by_user!: User;

    @Column()
    uploaded_by!: string;

    @Column({
        type: "text"
    })
    linked_to_type!: EvidenceLinkedType;

    @Column()
    linked_to_id!: string;

    @CreateDateColumn()
    created_at!: Date;
}
