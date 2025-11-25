import { Controller, Get, Param } from '@nestjs/common';
import { MissionsService } from './missions.service';

@Controller('missions')
export class MissionsController {
    constructor(private readonly missionsService: MissionsService) { }

    @Get(':id/status')
    async getStatus(@Param('id') id: string) {
        return this.missionsService.getStatus(id);
    }
}
