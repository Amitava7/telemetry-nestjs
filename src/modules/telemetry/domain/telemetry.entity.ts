export interface TelemetryMetrics {
  temperature?: number;
  battery?: number;
  signal?: number;
}

export class TelemetryEvent {
  id: string;
  probeId: string;
  missionId: string;
  timestamp: string;
  metrics: TelemetryMetrics;

  constructor(
    id: string,
    probeId: string,
    missionId: string,
    timestamp: string,
    metrics: TelemetryMetrics,
  ) {
    this.id = id;
    this.probeId = probeId;
    this.missionId = missionId;
    this.timestamp = timestamp;
    this.metrics = metrics;
  }
}
