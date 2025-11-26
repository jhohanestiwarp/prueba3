import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, OneToMany } from "typeorm";
import { ProcessInstance } from "./process-instance.entity";
import { RegionRep } from "./region-rep.entity";

@Entity()
export class AgenciesRep {
    @PrimaryGeneratedColumn()
    idAgency: number;

    @ManyToOne(() => RegionRep, region => region.agenciesRep, { nullable: true })
    regionRep: RegionRep;

    @Column({ length: 255, nullable: true })
    agencyCode: string;

    @Column({ length: 255 })
    description: string;

    @OneToMany(() => ProcessInstance, instance => instance.agencyRep)
    processInstances: ProcessInstance[];
}
