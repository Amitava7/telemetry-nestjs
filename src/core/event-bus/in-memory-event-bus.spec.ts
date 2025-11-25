import { describe, beforeEach, it, expect, jest } from '@jest/globals';
import { InMemoryEventBus } from './in-memory-event-bus';

describe('InMemoryEventBus', () => {
    let eventBus!: InMemoryEventBus;

    beforeEach(() => {
        eventBus = new InMemoryEventBus();
    });

    it('should call subscriber when event is published', () => {
        const handler = jest.fn((_payload: unknown) => { });
        eventBus.subscribe('TEST_EVENT', handler);
        eventBus.publish('TEST_EVENT', { data: 123 });
        expect(handler).toHaveBeenCalledWith({ data: 123 });
    });

    it('should handle multiple subscribers', () => {
        const handler1 = jest.fn(() => { });
        const handler2 = jest.fn(() => { });
        eventBus.subscribe('TEST_EVENT', handler1);
        eventBus.subscribe('TEST_EVENT', handler2);
        eventBus.publish('TEST_EVENT', {});
        expect(handler1).toHaveBeenCalled();
        expect(handler2).toHaveBeenCalled();
    });

    it('should not break if a handler throws', async () => {
        const faultyHandler = jest.fn(() => {
            throw new Error('Oops');
        });
        const goodHandler = jest.fn(() => { });

        // Console error suppression for clean test output
        const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => { }); // Nest logger uses console

        eventBus.subscribe('TEST_EVENT', faultyHandler);
        eventBus.subscribe('TEST_EVENT', goodHandler);

        eventBus.publish('TEST_EVENT', {});

        // Allow promise microtasks to process
        await new Promise((resolve) => setTimeout(resolve, 0));

        expect(faultyHandler).toHaveBeenCalled();
        expect(goodHandler).toHaveBeenCalled(); // Should still run

        consoleSpy.mockRestore();
    });
});
