import { Mission } from '../domain/mission.entity';

export interface IMissionRepository {
    create(mission: Mission): Promise<Mission>;
    findById(id: string): Promise<Mission | null>;
    findAll(): Promise<Mission[]>;
    update(mission: Mission): Promise<Mission>;
}

export const MISSION_REPOSITORY = 'MISSION_REPOSITORY';
