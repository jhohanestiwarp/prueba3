import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, OneToOne } from "typeorm";
import { ActivityMessages } from "./activity-messages.entity";
import { ProcessStages } from "./process-stages.entity";

@Entity()
export class ActivityStats {
    @PrimaryGeneratedColumn()
    idActivityStat: number;

    @ManyToOne(() => ProcessStages, stages => stages.activityStats)
    processStage: ProcessStages;

    @Column()
    idActivityBPM: number;

    @Column({ length: 250 })
    activityName: string;

    @Column({ length: 250, nullable: true })
    activityCatchMessageName: string;

    @Column({ length: 100, nullable: true })
    userExecution: string;

    @Column()
    isHumanTask: boolean;

    @Column()
    dateStart: Date;

    @Column({ nullable: true })
    dateEnd: Date;

    @Column()
    isActive: boolean;

    @Column()
    slaAccomplished: boolean;

    @OneToOne(() => ActivityMessages, activityMessage => activityMessage.activityStat)
    activityMessage: ActivityMessages;
}
