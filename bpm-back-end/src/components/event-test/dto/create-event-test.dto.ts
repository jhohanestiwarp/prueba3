import { IsNotEmpty, IsString, MaxLength } from "class-validator";

export class CreateEventTestDto {
    @IsString()
    @MaxLength(80)
    @IsNotEmpty()
    name: string;

    @IsString()
    @MaxLength(120)
    @IsNotEmpty()
    message: string;
}