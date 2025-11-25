import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { type ITelemetryRepository, TELEMETRY_REPOSITORY } from './repositories/telemetry.repository';
import { type IProbeRepository, PROBE_REPOSITORY } from '../probes/repositories/probe.repository';
import { CreateTelemetryDto } from './dto/create-telemetry.dto';
import { TelemetryEvent } from './domain/telemetry.entity';
import { MissionStatusService } from '../missions/mission-status.service';

@Injectable()
export class TelemetryService {
    constructor(
        @Inject(TELEMETRY_REPOSITORY)
        private readonly telemetryRepository: ITelemetryRepository,
        @Inject(PROBE_REPOSITORY)
        private readonly probeRepository: IProbeRepository,
        private readonly statusService: MissionStatusService,
    ) { }

    async processTelemetry(dto: CreateTelemetryDto) {
        const probe = await this.probeRepository.findById(dto.probeId);
        if (!probe) {
            throw new NotFoundException(`Probe ${dto.probeId} not found`);
        }

        const eventId = uuidv4();
        const event = new TelemetryEvent(
            eventId,
            dto.probeId,
            probe.missionId,
            dto.timestamp || new Date().toISOString(),
            dto.metrics,
        );

        await this.telemetryRepository.create(event);
        this.handleTelemetryReceived(event);
        return { eventId, status: 'accepted' };
    }

    handleTelemetryReceived(event: TelemetryEvent) {
        const { metrics } = event;
        let isAnomaly = false;

        if (metrics.battery !== undefined && metrics.battery < 20) {
            isAnomaly = true;
        }
        if (
            metrics.temperature !== undefined &&
            (metrics.temperature < -40 || metrics.temperature > 85)
        ) {
            isAnomaly = true;
        }

        // Update Status State
        this.statusService.updateProbeStatus(
            event.missionId,
            event.probeId,
            event.timestamp,
            metrics,
            isAnomaly,
        );
    }
}
