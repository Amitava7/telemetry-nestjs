import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { EVENT_BUS, type IEventBus } from '../../core/core.module';
import { TELEMETRY_RECEIVED_EVENT } from './telemetry.service';
import { TelemetryEvent } from './domain/telemetry.entity';
import { MissionStatusService } from '../missions/mission-status.service';

@Injectable()
export class TelemetryConsumer implements OnModuleInit {
    constructor(
        @Inject(EVENT_BUS) private readonly eventBus: IEventBus,
        private readonly statusService: MissionStatusService,
    ) { }

    onModuleInit() {
        this.eventBus.subscribe<TelemetryEvent>(
            TELEMETRY_RECEIVED_EVENT,
            this.handleTelemetryReceived.bind(this),
        );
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

        this.statusService.updateProbeStatus(
            event.missionId,
            event.probeId,
            event.timestamp,
            metrics,
            isAnomaly,
        );
    }
}
