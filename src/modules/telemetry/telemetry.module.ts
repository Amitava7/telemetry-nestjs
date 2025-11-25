import { Module } from '@nestjs/common';
import { TelemetryController } from './telemetry.controller';
import { TelemetryService } from './telemetry.service';
import { InMemoryTelemetryRepository } from './repositories/in-memory-telemetry.repository';
import { TELEMETRY_REPOSITORY } from './repositories/telemetry.repository';
import { ProbesModule } from '../probes/probes.module';
import { MissionsModule } from '../missions/missions.module';
import { TelemetryConsumer } from './telemetry.consumer';

@Module({
    imports: [ProbesModule, MissionsModule],
    controllers: [TelemetryController],
    providers: [
        TelemetryService,
        TelemetryConsumer,
        {
            provide: TELEMETRY_REPOSITORY,
            useClass: InMemoryTelemetryRepository,
        },
    ],
})
export class TelemetryModule { }
