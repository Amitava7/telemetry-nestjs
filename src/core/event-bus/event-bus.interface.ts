export interface IEvent {
    type: string;
    payload: any;
}

export type EventHandler<T = any> = (payload: T) => void | Promise<void>;

export interface IEventBus {
    publish<T>(type: string, payload: T): void;
    subscribe<T>(type: string, handler: EventHandler<T>): void;
}
