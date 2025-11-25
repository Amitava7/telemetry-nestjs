import { Inject, Injectable } from '@nestjs/common';
import { type IProbeRepository, PROBE_REPOSITORY } from '../probes/repositories/probe.repository';
import { TelemetryMetrics } from '../telemetry/domain/telemetry.entity';

export interface ProbeStatus {
    probeId: string;
    lastSeen: string | null;
    battery: number | null;
    temperature: number | null;
    signal: number | null;
    anomaly: boolean;
}

export interface MissionStatus {
    missionId: string;
    probes: ProbeStatus[];
    aggregated: {
        probeCount: number;
        probesWithAnomaly: number;
        averageBattery: number | null;
    };
}

@Injectable()
export class MissionStatusService {
    // In-memory store for the read model: MissionId -> Map<ProbeId, ProbeStatus>
    private statusStore = new Map<string, Map<string, ProbeStatus>>();

    constructor(
        @Inject(PROBE_REPOSITORY)
        private readonly probeRepository: IProbeRepository,
    ) { }

    async getMissionStatus(missionId: string): Promise<MissionStatus> {
        const probes = await this.probeRepository.findByMissionId(missionId);

        if (!this.statusStore.has(missionId)) {
            this.statusStore.set(missionId, new Map());
        }
        const missionMap = this.statusStore.get(missionId)!;

        const probeStatuses: ProbeStatus[] = [];

        for (const probe of probes) {
            if (!missionMap.has(probe.id)) {
                missionMap.set(probe.id, {
                    probeId: probe.id,
                    lastSeen: null,
                    battery: null,
                    temperature: null,
                    signal: null,
                    anomaly: false,
                });
            }
            probeStatuses.push(missionMap.get(probe.id)!);
        }

        // Calculate aggregations
        const probeCount = probeStatuses.length;
        const probesWithAnomaly = probeStatuses.filter((p) => p.anomaly).length;

        const batteryValues = probeStatuses
            .map((p) => p.battery)
            .filter((b): b is number => b !== null);

        const averageBattery =
            batteryValues.length > 0
                ? batteryValues.reduce((a, b) => a + b, 0) / batteryValues.length
                : null;

        return {
            missionId,
            probes: probeStatuses,
            aggregated: {
                probeCount,
                probesWithAnomaly,
                averageBattery: averageBattery ? parseFloat(averageBattery.toFixed(2)) : null,
            },
        };
    }

    // Called by TelemetryService when new telemetry is processed
    updateProbeStatus(
        missionId: string,
        probeId: string,
        timestamp: string,
        metrics: TelemetryMetrics,
        isAnomaly: boolean,
    ) {
        if (!this.statusStore.has(missionId)) {
            this.statusStore.set(missionId, new Map());
        }
        const missionMap = this.statusStore.get(missionId)!;

        const current = missionMap.get(probeId) || {
            probeId,
            lastSeen: null,
            battery: null,
            temperature: null,
            signal: null,
            anomaly: false,
        };

        missionMap.set(probeId, {
            ...current,
            lastSeen: timestamp,
            battery: metrics.battery !== undefined ? metrics.battery : current.battery,
            temperature: metrics.temperature !== undefined ? metrics.temperature : current.temperature,
            signal: metrics.signal !== undefined ? metrics.signal : current.signal,
            anomaly: isAnomaly,
        });
    }
}
