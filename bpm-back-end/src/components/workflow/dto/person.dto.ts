import { IsBoolean, IsDate, IsEmail, IsIn, IsNumber, IsOptional, IsString } from 'class-validator';
import { Transform } from 'class-transformer';

export class PersonDto {
  @IsNumber()
  id: number;

  @IsString()
  @IsIn(['CLIENTE', 'PROSPECTO'])
  customerType: string;

  @IsOptional()
  @IsString()
  businessActivity?: string;

  @IsString()
  documentType: string;

  @IsString()
  document: string;

  @IsString()
  names: string;

  @IsString()
  lastNames: string;

  @IsDate()
  @Transform(({ value }) => new Date(value))
  birthDate: Date;

  @IsString()
  @IsIn(['M', 'F'])
  gender: string;

  @IsString()
  nationality: string;

  @IsEmail()
  email: string;

  @IsString()
  countryOfResidence: string;

  @IsBoolean()
  isPep: boolean;

  @IsBoolean()
  hasRelatedPep: boolean;
}
