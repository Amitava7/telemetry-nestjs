import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ProbesModule } from './modules/probes/probes.module';
import { MissionsModule } from './modules/missions/missions.module';
import { TelemetryModule } from './modules/telemetry/telemetry.module';
import { CoreModule } from './core/core.module';

@Module({
  imports: [CoreModule, ProbesModule, MissionsModule, TelemetryModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
