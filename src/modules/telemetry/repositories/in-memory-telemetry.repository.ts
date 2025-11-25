import { Injectable } from '@nestjs/common';
import { TelemetryEvent } from '../domain/telemetry.entity';
import { ITelemetryRepository } from './telemetry.repository';

@Injectable()
export class InMemoryTelemetryRepository implements ITelemetryRepository {
    private readonly storage = new Map<string, TelemetryEvent>();

    async create(event: TelemetryEvent): Promise<TelemetryEvent> {
        this.storage.set(event.id, event);
        return event;
    }

    async findById(id: string): Promise<TelemetryEvent | null> {
        return this.storage.get(id) || null;
    }

    async findAll(): Promise<TelemetryEvent[]> {
        return Array.from(this.storage.values());
    }

    async update(event: TelemetryEvent): Promise<TelemetryEvent> {
        this.storage.set(event.id, event);
        return event;
    }
}
