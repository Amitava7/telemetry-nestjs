import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../core/prisma/prisma.service';
import { TelemetryEvent, TelemetryMetrics } from '../domain/telemetry.entity';
import { ITelemetryRepository } from './telemetry.repository';

@Injectable()
export class PrismaTelemetryRepository implements ITelemetryRepository {
    constructor(private readonly prisma: PrismaService) { }

    async create(event: TelemetryEvent): Promise<TelemetryEvent> {
        const saved = await this.prisma.telemetryEvent.create({
            data: {
                id: event.id,
                probeId: event.probeId,
                missionId: event.missionId,
                timestamp: new Date(event.timestamp),
                metrics: JSON.stringify(event.metrics),
            },
        });
        return this.mapToDomain(saved);
    }

    async findById(id: string): Promise<TelemetryEvent | null> {
        const found = await this.prisma.telemetryEvent.findUnique({ where: { id } });
        return found ? this.mapToDomain(found) : null;
    }

    async findAll(): Promise<TelemetryEvent[]> {
        const found = await this.prisma.telemetryEvent.findMany();
        return found.map(this.mapToDomain);
    }

    async update(event: TelemetryEvent): Promise<TelemetryEvent> {
        const updated = await this.prisma.telemetryEvent.update({
            where: { id: event.id },
            data: {
                metrics: JSON.stringify(event.metrics),
            },
        });
        return this.mapToDomain(updated);
    }

    private mapToDomain(item: { id: string; probeId: string; missionId: string; timestamp: Date; metrics: string }): TelemetryEvent {
        let metricsObj: TelemetryMetrics = {};
        try {
            metricsObj = JSON.parse(item.metrics);
        } catch (e) {
            // fallback if parse fails
        }
        return new TelemetryEvent(
            item.id,
            item.probeId,
            item.missionId,
            item.timestamp.toISOString(),
            metricsObj,
        );
    }
}
