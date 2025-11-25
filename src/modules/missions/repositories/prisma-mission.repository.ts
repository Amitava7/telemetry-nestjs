import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../core/prisma/prisma.service';
import { Mission } from '../domain/mission.entity';
import { IMissionRepository } from './mission.repository';

@Injectable()
export class PrismaMissionRepository implements IMissionRepository {
    constructor(private readonly prisma: PrismaService) { }

    async create(mission: Mission): Promise<Mission> {
        const saved = await this.prisma.mission.create({
            data: {
                id: mission.id,
                name: mission.name,
                createdAt: new Date(mission.createdAt),
            },
        });
        return this.mapToDomain(saved);
    }

    async findById(id: string): Promise<Mission | null> {
        const found = await this.prisma.mission.findUnique({ where: { id } });
        return found ? this.mapToDomain(found) : null;
    }

    async findAll(): Promise<Mission[]> {
        const found = await this.prisma.mission.findMany();
        return found.map(this.mapToDomain);
    }

    async update(mission: Mission): Promise<Mission> {
        const updated = await this.prisma.mission.update({
            where: { id: mission.id },
            data: {
                name: mission.name,
            },
        });
        return this.mapToDomain(updated);
    }

    private mapToDomain(item: { id: string; name: string; createdAt: Date }): Mission {
        return new Mission(item.id, item.name, item.createdAt.toISOString());
    }
}
