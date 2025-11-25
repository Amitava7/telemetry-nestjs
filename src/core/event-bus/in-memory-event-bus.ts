import { Injectable, Logger } from '@nestjs/common';
import { EventHandler, IEventBus } from './event-bus.interface';

@Injectable()
export class InMemoryEventBus implements IEventBus {
    private handlers = new Map<string, EventHandler[]>();
    private readonly logger = new Logger(InMemoryEventBus.name);

    subscribe<T>(type: string, handler: EventHandler<T>): void {
        const existing = this.handlers.get(type) || [];
        existing.push(handler);
        this.handlers.set(type, existing);
        this.logger.log(`Subscribed to event: ${type}`);
    }

    publish<T>(type: string, payload: T): void {
        const handlers = this.handlers.get(type);
        if (handlers) {
            handlers.forEach(async (handler) => {
                try {
                    await handler(payload);
                } catch (error) {
                    this.logger.error(
                        `Error handling event ${type}`,
                        error instanceof Error ? error.stack : String(error),
                    );
                }
            });
        }
    }
}
