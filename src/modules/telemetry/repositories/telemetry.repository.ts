import { TelemetryEvent } from '../domain/telemetry.entity';

export interface ITelemetryRepository {
    create(event: TelemetryEvent): Promise<TelemetryEvent>;
    findById(id: string): Promise<TelemetryEvent | null>;
    findAll(): Promise<TelemetryEvent[]>;
    update(event: TelemetryEvent): Promise<TelemetryEvent>;
}

export const TELEMETRY_REPOSITORY = 'TELEMETRY_REPOSITORY';
