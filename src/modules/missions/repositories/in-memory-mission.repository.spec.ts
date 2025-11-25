import { describe, beforeEach, it, expect } from '@jest/globals';
import { InMemoryMissionRepository } from './in-memory-mission.repository';
import { Mission } from '../domain/mission.entity';

describe('InMemoryMissionRepository', () => {
    let repository: InMemoryMissionRepository;

    beforeEach(() => {
        repository = new InMemoryMissionRepository();
    });

    it('should create and retrieve a mission', async () => {
        const mission = new Mission('1', 'Test Mission', new Date().toISOString());
        const created = await repository.create(mission);
        expect(created).toBe(mission);

        const found = await repository.findById('1');
        expect(found).toEqual(mission);
    });

    it('should return null if mission not found', async () => {
        const found = await repository.findById('non-existent');
        expect(found).toBeNull();
    });

    it('should return all missions', async () => {
        const mission1 = new Mission('1', 'M1', new Date().toISOString());
        const mission2 = new Mission('2', 'M2', new Date().toISOString());

        await repository.create(mission1);
        await repository.create(mission2);

        const all = await repository.findAll();
        expect(all).toHaveLength(2);
        expect(all).toContain(mission1);
        expect(all).toContain(mission2);
    });

    it('should update a mission', async () => {
        const mission = new Mission('1', 'Original Name', new Date().toISOString());
        await repository.create(mission);

        mission.name = 'Updated Name';
        const updated = await repository.update(mission);

        expect(updated.name).toBe('Updated Name');

        const found = await repository.findById('1');
        expect(found?.name).toBe('Updated Name');
    });
});
