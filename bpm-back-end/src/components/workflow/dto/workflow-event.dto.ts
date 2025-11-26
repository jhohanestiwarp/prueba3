import { Type } from 'class-transformer';
import { ValidateNested } from 'class-validator';
import { PersonDto } from './person.dto';
import { ApplicationDto } from './application.dto';

export class WorkflowEventDataDto {
  @ValidateNested()
  @Type(() => PersonDto)
  person: PersonDto;

  @ValidateNested()
  @Type(() => ApplicationDto)
  application: ApplicationDto;

  userSocketId: string;
  userIdSucursal: number;

}

export class WorkflowEventDto extends WorkflowEventDataDto{
  @ValidateNested()
  headers: {
    wf_meta: {
      applicationNumber: string;
      applicationType: string;
      personId: number;
      document: string;
      documentType: string;
      branchId: number;
    };
    source: string;
  };

}
