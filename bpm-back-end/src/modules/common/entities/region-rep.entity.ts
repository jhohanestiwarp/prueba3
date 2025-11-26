import {Entity, Column, PrimaryGeneratedColumn, OneToMany} from "typeorm";
import { AgenciesRep } from "./agencies-rep.entity";

@Entity()
export class RegionRep {
    @PrimaryGeneratedColumn()
    idRegion: number;

    @Column({length: 255})
    description: string;

    @OneToMany(() => AgenciesRep, agency => agency.regionRep)
    agenciesRep: AgenciesRep[]
}
