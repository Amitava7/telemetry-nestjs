export class Probe {
  id: string;
  name: string;
  missionId: string;
  createdAt: string;

  constructor(id: string, name: string, missionId: string, createdAt: string) {
    this.id = id;
    this.name = name;
    this.missionId = missionId;
    this.createdAt = createdAt;
  }
}
