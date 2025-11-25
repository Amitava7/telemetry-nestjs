import { describe, beforeEach, it, expect } from '@jest/globals';
import { InMemoryTelemetryRepository } from './in-memory-telemetry.repository';
import { TelemetryEvent } from '../domain/telemetry.entity';

describe('InMemoryTelemetryRepository', () => {
    let repository: InMemoryTelemetryRepository;

    beforeEach(() => {
        repository = new InMemoryTelemetryRepository();
    });

    const createEvent = (id: string) =>
        new TelemetryEvent(id, 'p1', 'm1', new Date().toISOString(), { battery: 100 });

    it('should create and retrieve telemetry event', async () => {
        const event = createEvent('e1');
        await repository.create(event);

        const found = await repository.findById('e1');
        expect(found).toEqual(event);
    });

    it('should return null for unknown event', async () => {
        expect(await repository.findById('unknown')).toBeNull();
    });

    it('should list all events', async () => {
        await repository.create(createEvent('e1'));
        await repository.create(createEvent('e2'));

        const all = await repository.findAll();
        expect(all).toHaveLength(2);
    });

    it('should update an event', async () => {
        const event = createEvent('e1');
        await repository.create(event);

        event.metrics.battery = 50;
        await repository.update(event);

        const found = await repository.findById('e1');
        expect(found?.metrics.battery).toBe(50);
    });
});
