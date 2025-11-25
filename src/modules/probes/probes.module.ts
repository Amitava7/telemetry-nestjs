import { Module, forwardRef } from '@nestjs/common';
import { ProbesController } from './probes.controller';
import { ProbesService } from './probes.service';
import { InMemoryProbeRepository } from './repositories/in-memory-probe.repository';
import { PROBE_REPOSITORY } from './repositories/probe.repository';
import { MissionsModule } from '../missions/missions.module';

@Module({
    imports: [forwardRef(() => MissionsModule)], // Circular dep handling
    controllers: [ProbesController],
    providers: [
        ProbesService,
        {
            provide: PROBE_REPOSITORY,
            useClass: InMemoryProbeRepository,
        },
    ],
    exports: [PROBE_REPOSITORY],
})
export class ProbesModule { }
