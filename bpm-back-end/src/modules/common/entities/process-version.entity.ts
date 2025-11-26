import { Entity, Column, PrimaryGeneratedColumn, OneToMany, ManyToOne } from "typeorm";
import { ProcessInstance } from "./process-instance.entity";
import { Process } from "./process.entity";

@Entity()
export class ProcessVersions {
    @PrimaryGeneratedColumn()
    idProcessVersion: number;

    @ManyToOne(() => Process, process => process.processVersions)
    process: Process;

    @Column({length: 150})
    version: string;

    @Column()
    isActive: boolean;

    @OneToMany(() => ProcessInstance, instance => instance.processVersion)
    processInstances: ProcessInstance[];
}
