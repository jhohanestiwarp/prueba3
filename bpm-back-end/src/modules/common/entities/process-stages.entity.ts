import { Entity, Column, PrimaryGeneratedColumn, OneToMany, ManyToOne } from "typeorm";
import { ActivityStats } from "./activity-stats.entity";
import { ProcessInstance } from "./process-instance.entity";


@Entity()
export class ProcessStages {

    @PrimaryGeneratedColumn()
    idProcessStage: number;

    @ManyToOne(() => ProcessInstance, instance => instance.processStages)
    processInstance: ProcessInstance;

    @Column({ length: 250 })
    stageName: string;

    @Column({ nullable: true })
    stageSLA: number;

    @Column()
    dateStart: Date;

    @Column({ nullable: true })
    dateEnd: Date;

    @Column()
    isActive: boolean;

    @Column()
    slaAccomplished: boolean;

    @OneToMany(() => ActivityStats, activities => activities.processStage)
    activityStats: ActivityStats[];
}
