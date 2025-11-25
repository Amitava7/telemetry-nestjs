import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../core/prisma/prisma.service';
import { Probe } from '../domain/probe.entity';
import { IProbeRepository } from './probe.repository';

@Injectable()
export class PrismaProbeRepository implements IProbeRepository {
    constructor(private readonly prisma: PrismaService) { }

    async create(probe: Probe): Promise<Probe> {
        const saved = await this.prisma.probe.create({
            data: {
                id: probe.id,
                name: probe.name,
                missionId: probe.missionId,
                createdAt: new Date(probe.createdAt),
            },
        });
        return this.mapToDomain(saved);
    }

    async findById(id: string): Promise<Probe | null> {
        const found = await this.prisma.probe.findUnique({ where: { id } });
        return found ? this.mapToDomain(found) : null;
    }

    async findAll(): Promise<Probe[]> {
        const found = await this.prisma.probe.findMany();
        return found.map(this.mapToDomain);
    }

    async findByMissionId(missionId: string): Promise<Probe[]> {
        const found = await this.prisma.probe.findMany({ where: { missionId } });
        return found.map(this.mapToDomain);
    }

    async update(probe: Probe): Promise<Probe> {
        const updated = await this.prisma.probe.update({
            where: { id: probe.id },
            data: {
                name: probe.name,
                missionId: probe.missionId,
            },
        });
        return this.mapToDomain(updated);
    }

    private mapToDomain(item: { id: string; name: string; missionId: string; createdAt: Date }): Probe {
        return new Probe(item.id, item.name, item.missionId, item.createdAt.toISOString());
    }
}
