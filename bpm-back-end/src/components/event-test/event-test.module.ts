import { Module } from '@nestjs/common';
import { EventTestService } from './event-test.service';
import { EventTestController } from './event-test.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventTest } from './entities/event-test.entity';
import { RabbitModule } from '../../modules/common/rabbit/rabbit.module';

@Module({
  imports: [TypeOrmModule.forFeature([EventTest]), RabbitModule],
  controllers: [EventTestController],
  providers: [EventTestService]
})
export class EventTestModule { }
