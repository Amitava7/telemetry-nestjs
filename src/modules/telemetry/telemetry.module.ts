import { Module } from '@nestjs/common';
import { TelemetryController } from './telemetry.controller';
import { TelemetryService } from './telemetry.service';
import { InMemoryTelemetryRepository } from './repositories/in-memory-telemetry.repository';
import { TELEMETRY_REPOSITORY } from './repositories/telemetry.repository';
import { ProbesModule } from '../probes/probes.module';
import { MissionsModule } from '../missions/missions.module';

@Module({
    imports: [ProbesModule, MissionsModule],
    controllers: [TelemetryController],
    providers: [
        TelemetryService,
        {
            provide: TELEMETRY_REPOSITORY,
            useClass: InMemoryTelemetryRepository,
        },
    ],
})
export class TelemetryModule { }
