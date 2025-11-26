import { PartialType } from '@nestjs/mapped-types';
import { CreateEventTestDto } from './create-event-test.dto';

export class UpdateEventTestDto extends PartialType(CreateEventTestDto) {
  id: number;
}
