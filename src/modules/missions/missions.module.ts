import { forwardRef, Module } from '@nestjs/common';
import { MissionsController } from './missions.controller';
import { MissionsService } from './missions.service';
import { InMemoryMissionRepository } from './repositories/in-memory-mission.repository';
import { MISSION_REPOSITORY } from './repositories/mission.repository';
import { ProbesModule } from '../probes/probes.module';
import { MissionStatusService } from './mission-status.service';

@Module({
    imports: [forwardRef(() => ProbesModule)], // To access Probe Repository circular dependency
    controllers: [MissionsController],
    providers: [
        MissionsService,
        MissionStatusService,
        {
            provide: MISSION_REPOSITORY,
            useClass: InMemoryMissionRepository,
        },
    ],
    exports: [MISSION_REPOSITORY, MissionStatusService],
})
export class MissionsModule { }
