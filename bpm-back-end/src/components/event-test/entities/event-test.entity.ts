import { Column, Entity } from 'typeorm'
import { BaseEnt } from '@apap/event-decorator-companion'

@Entity()
export class EventTest extends BaseEnt {
    @Column('varchar', { name: 'name', length: 80, nullable: false })
    public name: string;

    @Column('varchar', { name: 'message', length: 120, nullable: false })
    public message: string;
}