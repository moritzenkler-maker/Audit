import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, OneToMany } from "typeorm";
import { Checklist } from "./Checklist";
import { Response } from "./Response";

@Entity()
export class ChecklistItem {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @ManyToOne(() => Checklist, checklist => checklist.items)
    checklist!: Checklist;

    @Column()
    checklist_id!: string;

    @Column({ type: "text" })
    question_text!: string;

    @Column({ nullable: true })
    control_reference!: string; // e.g., "A.5.1", "CC1.1"

    @Column({ nullable: true })
    category!: string; // e.g., "Access Control", "Risk Management"

    @Column({ default: 0 })
    order!: number; // For sorting questions

    @Column({ default: true })
    required!: boolean;

    @CreateDateColumn()
    created_at!: Date;

    // Relations
    @OneToMany(() => Response, response => response.checklist_item)
    responses!: Response[];
}
