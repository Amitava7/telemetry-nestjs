import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { type IProbeRepository, PROBE_REPOSITORY } from './repositories/probe.repository';
import { type IMissionRepository, MISSION_REPOSITORY } from '../missions/repositories/mission.repository';
import { CreateProbeDto } from './dto/create-probe.dto';
import { Probe } from './domain/probe.entity';
import { Mission } from '../missions/domain/mission.entity';

@Injectable()
export class ProbesService {
    constructor(
        @Inject(PROBE_REPOSITORY)
        private readonly probeRepository: IProbeRepository,
        @Inject(MISSION_REPOSITORY)
        private readonly missionRepository: IMissionRepository,
    ) { }

    async create(dto: CreateProbeDto): Promise<Probe> {
        let missionId = dto.missionId;

        if (missionId) {
            const mission = await this.missionRepository.findById(missionId);
            if (!mission) {
                throw new NotFoundException(`Mission with ID ${missionId} not found`);
            }
        } else {
            // Create new mission if not provided
            const newMissionId = uuidv4();
            const newMission = new Mission(
                newMissionId,
                `Mission ${newMissionId.substring(0, 8)}`,
                new Date().toISOString(),
            );
            await this.missionRepository.create(newMission);
            missionId = newMissionId;
        }

        const probe = new Probe(
            uuidv4(),
            dto.name,
            missionId,
            new Date().toISOString(),
        );

        return this.probeRepository.create(probe);
    }

    async findAll(): Promise<Probe[]> {
        return this.probeRepository.findAll();
    }
}
