import { Type } from 'class-transformer';
import { IsNumber, IsString, ValidateNested } from 'class-validator';

export class BaseWfMetaDTO {
    @IsString()
    applicationNumber: string;

    @IsString()
    applicationType: string;

    @IsNumber()
    personId: number;

    @IsString()
    document: string;

    @IsString()
    documentType: string;

    @IsNumber()
    branchId: number;
}

export class BaseHeadersDTO {
    @IsString()
    responseAction: string;

    @IsString()
    socketId: string;

    @IsString()
    source: string;
    
    @ValidateNested()
    @Type(() => BaseWfMetaDTO)
    wf_meta: BaseWfMetaDTO;
}

export class BaseEventDTO {
    @ValidateNested()
    data: any;

    @ValidateNested()
    @Type(() => BaseHeadersDTO)
    headers: BaseHeadersDTO;
}
