import { describe, beforeEach, it, expect } from '@jest/globals';
import { InMemoryProbeRepository } from './in-memory-probe.repository';
import { Probe } from '../domain/probe.entity';

describe('InMemoryProbeRepository', () => {
    let repository: InMemoryProbeRepository;

    beforeEach(() => {
        repository = new InMemoryProbeRepository();
    });

    it('should create and retrieve a probe', async () => {
        const probe = new Probe('p1', 'Voyager', 'm1', new Date().toISOString());
        await repository.create(probe);

        const found = await repository.findById('p1');
        expect(found).toEqual(probe);
    });

    it('should return null for non-existent probe', async () => {
        expect(await repository.findById('ghost')).toBeNull();
    });

    it('should find probes by mission id', async () => {
        const p1 = new Probe('p1', 'A', 'm1', '2023-01-01');
        const p2 = new Probe('p2', 'B', 'm1', '2023-01-01');
        const p3 = new Probe('p3', 'C', 'm2', '2023-01-01');

        await repository.create(p1);
        await repository.create(p2);
        await repository.create(p3);

        const m1Probes = await repository.findByMissionId('m1');
        expect(m1Probes).toHaveLength(2);
        expect(m1Probes).toContain(p1);
        expect(m1Probes).toContain(p2);
        expect(m1Probes).not.toContain(p3);
    });

    it('should update a probe', async () => {
        const probe = new Probe('p1', 'OldName', 'm1', '2023-01-01');
        await repository.create(probe);

        probe.name = 'NewName';
        await repository.update(probe);

        const found = await repository.findById('p1');
        expect(found?.name).toBe('NewName');
    });
});
