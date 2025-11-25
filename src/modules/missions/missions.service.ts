import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { type IMissionRepository, MISSION_REPOSITORY } from './repositories/mission.repository';
import { MissionStatusService } from './mission-status.service';

@Injectable()
export class MissionsService {
    constructor(
        @Inject(MISSION_REPOSITORY)
        private readonly missionRepository: IMissionRepository,
        private readonly statusService: MissionStatusService,
    ) { }

    async getStatus(missionId: string) {
        const mission = await this.missionRepository.findById(missionId);
        if (!mission) {
            throw new NotFoundException(`Mission ${missionId} not found`);
        }
        return this.statusService.getMissionStatus(missionId);
    }
}
