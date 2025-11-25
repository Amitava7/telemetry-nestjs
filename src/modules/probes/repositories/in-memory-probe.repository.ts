import { Injectable } from '@nestjs/common';
import { Probe } from '../domain/probe.entity';
import { IProbeRepository } from './probe.repository';

@Injectable()
export class InMemoryProbeRepository implements IProbeRepository {
    private readonly storage = new Map<string, Probe>();

    async create(probe: Probe): Promise<Probe> {
        this.storage.set(probe.id, probe);
        return probe;
    }

    async findById(id: string): Promise<Probe | null> {
        return this.storage.get(id) || null;
    }

    async findAll(): Promise<Probe[]> {
        return Array.from(this.storage.values());
    }

    async findByMissionId(missionId: string): Promise<Probe[]> {
        return Array.from(this.storage.values()).filter(
            (p) => p.missionId === missionId,
        );
    }

    async update(probe: Probe): Promise<Probe> {
        this.storage.set(probe.id, probe);
        return probe;
    }
}
