import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, OneToMany} from 'typeorm';
import { AgenciesRep } from "./agencies-rep.entity";
import { ProcessStages } from "./process-stages.entity";
import { ProcessVersions } from "./process-version.entity";

@Entity()
export class ProcessInstance {
    @PrimaryGeneratedColumn()
    idProcessInstance: number;

    @ManyToOne(() => ProcessVersions, version => version.processInstances)
    processVersion: ProcessVersions;

    @ManyToOne(() => AgenciesRep, agencyRep => agencyRep.processInstances)
    agencyRep: AgenciesRep;

    @Column()
    idCustomer: number;

    @Column({ length: 255, nullable: true })
    idProcessReference: string;

    @Column()
    idProcessInstanceBPM: number;

    @Column({ length: 255 })
    reference: string;

    @Column({ length: 255 })
    userStart: string;

    @Column()
    isActive: boolean;

    @Column()
    dateStart: Date;

    @Column({ nullable: true })
    dateEnd: Date;

    @Column({ nullable: true })
    processCompleted: boolean;

    @Column({ length: 255, nullable: true })
    processResult: string;

    @OneToMany(() => ProcessStages, stage => stage.processInstance)
    processStages: ProcessStages[];

}
