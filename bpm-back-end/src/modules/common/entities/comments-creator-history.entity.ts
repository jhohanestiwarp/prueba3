import { Entity, Column, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class CommentsCreatorHistory {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ nullable: true })
    userName: string;

    @Column({ nullable: true })
    first_name: string;

    @Column({ nullable: true })
    last_name: string;

    @Column()
    idBonitaComment: string;

    @Column()
    caseId: string;

}
