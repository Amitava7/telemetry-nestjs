import { Body, Controller, Get, Post } from '@nestjs/common';
import { ProbesService } from './probes.service';
import { CreateProbeDto } from './dto/create-probe.dto';

@Controller('probes')
export class ProbesController {
    constructor(private readonly probesService: ProbesService) { }

    @Post()
    async create(@Body() createProbeDto: CreateProbeDto) {
        return this.probesService.create(createProbeDto);
    }

    @Get()
    async findAll() {
        return this.probesService.findAll();
    }
}
