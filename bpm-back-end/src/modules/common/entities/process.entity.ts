import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from "typeorm";
import { ProcessVersions } from "./process-version.entity";

@Entity()
export class Process {
    @PrimaryGeneratedColumn()
    idProcess: number;

    @Column({ length: 100 })
    codProcess: string;

    @Column({ length: 255 })
    description: string;

    @Column({ length: 10 })
    processPrefix: string;

    @Column({ nullable: true })
    processSequence: number;

    @OneToMany(() => ProcessVersions, version=> version.process)
    processVersions: ProcessVersions[];
}
