import { Probe } from '../domain/probe.entity';

export interface IProbeRepository {
    create(probe: Probe): Promise<Probe>;
    findById(id: string): Promise<Probe | null>;
    findAll(): Promise<Probe[]>;
    findByMissionId(missionId: string): Promise<Probe[]>;
    update(probe: Probe): Promise<Probe>;
}

export const PROBE_REPOSITORY = 'PROBE_REPOSITORY';
