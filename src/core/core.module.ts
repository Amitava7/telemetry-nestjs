import { Global, Module } from '@nestjs/common';
import { InMemoryEventBus } from './event-bus/in-memory-event-bus';

// Define token for injection
export const EVENT_BUS = 'EVENT_BUS';

@Global()
@Module({
    providers: [
        {
            provide: EVENT_BUS,
            useClass: InMemoryEventBus,
        },
    ],
    exports: [EVENT_BUS],
})
export class CoreModule { }

export * from './event-bus/event-bus.interface';
