import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateEventTestDto } from './dto/create-event-test.dto';
import { UpdateEventTestDto } from './dto/update-event-test.dto';
import { EventTest } from './entities/event-test.entity';

@Injectable()
export class EventTestService {
  constructor(@InjectRepository(EventTest) public readonly repo: Repository<EventTest>) { }

  async create(createEventTestDto: CreateEventTestDto) {
    return this.repo.create(createEventTestDto).save()
  }

  async findAll() {
    return this.repo.find()
  }

  async findOne(id: any) {
    return this.repo.findOne({ where: { id } })
  }

  async update(id: number, updateEventTestDto: any) {
    return this.repo.update(id, updateEventTestDto)
  }

  async remove(id: number) {
    return this.repo.delete(id)
  }
}
