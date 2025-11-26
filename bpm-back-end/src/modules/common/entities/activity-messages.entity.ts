import { Column, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn } from "typeorm";
import { ActivityStats } from "./activity-stats.entity";


@Entity()
export class ActivityMessages {

    @PrimaryGeneratedColumn()
    idActivityMessage: number;

    @Column({ type: "json" })
    header: JSON;

    @Column({ type: "json" })
    data: JSON;

    @Column()
    messageName: string;

    @OneToOne(() => ActivityStats)
    @JoinColumn()
    activityStat: ActivityStats;
}
