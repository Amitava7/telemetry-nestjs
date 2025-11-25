import { BadRequestException, Body, Controller, HttpCode, Post } from '@nestjs/common';
import { CreateTelemetryDto } from './dto/create-telemetry.dto';
import { TelemetryService } from './telemetry.service';

@Controller('telemetry')
export class TelemetryController {
    constructor(private readonly telemetryService: TelemetryService) { }

    @Post()
    @HttpCode(202)
    async ingest(@Body() dto: CreateTelemetryDto) {
        if (
            dto.metrics.battery === undefined &&
            dto.metrics.temperature === undefined &&
            dto.metrics.signal === undefined
        ) {
            throw new BadRequestException('At least one metric must be provided');
        }

        return this.telemetryService.processTelemetry(dto);
    }
}
