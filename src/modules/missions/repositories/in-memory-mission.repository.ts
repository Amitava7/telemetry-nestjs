import { Injectable } from '@nestjs/common';
import { Mission } from '../domain/mission.entity';
import { IMissionRepository } from './mission.repository';

@Injectable()
export class InMemoryMissionRepository implements IMissionRepository {
    private readonly storage = new Map<string, Mission>();

    async create(mission: Mission): Promise<Mission> {
        this.storage.set(mission.id, mission);
        return mission;
    }

    async findById(id: string): Promise<Mission | null> {
        return this.storage.get(id) || null;
    }

    async findAll(): Promise<Mission[]> {
        return Array.from(this.storage.values());
    }

    async update(mission: Mission): Promise<Mission> {
        this.storage.set(mission.id, mission);
        return mission;
    }
}
