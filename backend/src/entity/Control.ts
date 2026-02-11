import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from "typeorm";

@Entity()
export class Control {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column()
    title!: string;

    @Column({ type: "text", nullable: true })
    description!: string;

    @Column()
    standard!: string; // e.g., "SOC 2", "ISO 27001"

    @Column()
    control_id!: string; // e.g., "CC1.1", "A.5.1"

    @Column({ default: "Not Started" })
    status!: string; // "Not Started", "Passing", "Failing", "At Risk"

    @Column({ nullable: true })
    owner_id!: string; // User ID responsible for this control

    @CreateDateColumn()
    created_at!: Date;

    @UpdateDateColumn()
    updated_at!: Date;
}
