import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { type ITelemetryRepository, TELEMETRY_REPOSITORY } from './repositories/telemetry.repository';
import { type IProbeRepository, PROBE_REPOSITORY } from '../probes/repositories/probe.repository';
import { CreateTelemetryDto } from './dto/create-telemetry.dto';
import { TelemetryEvent } from './domain/telemetry.entity';
import { EVENT_BUS, type IEventBus } from 'src/core/core.module';

export const TELEMETRY_RECEIVED_EVENT = 'TelemetryReceived';

@Injectable()
export class TelemetryService {
    constructor(
        @Inject(TELEMETRY_REPOSITORY)
        private readonly telemetryRepository: ITelemetryRepository,
        @Inject(PROBE_REPOSITORY)
        private readonly probeRepository: IProbeRepository,
        @Inject(EVENT_BUS)
        private readonly eventBus: IEventBus,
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
        this.eventBus.publish<TelemetryEvent>(TELEMETRY_RECEIVED_EVENT, event);
        return { eventId, status: 'accepted' };
    }
}
