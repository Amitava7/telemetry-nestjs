import { IsISO8601, IsNotEmpty, IsNumber, IsOptional, IsUUID, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class MetricsDto {
    @IsOptional()
    @IsNumber()
    temperature?: number;

    @IsOptional()
    @IsNumber()
    battery?: number;

    @IsOptional()
    @IsNumber()
    signal?: number;
}

export class CreateTelemetryDto {
    @IsUUID('4')
    @IsNotEmpty()
    probeId!: string;

    @IsOptional()
    @IsISO8601()
    timestamp?: string;

    @IsNotEmpty()
    @ValidateNested()
    @Type(() => MetricsDto)
    metrics!: MetricsDto;
}
