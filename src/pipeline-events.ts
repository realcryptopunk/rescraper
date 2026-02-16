import { EventEmitter } from 'events';

export interface PipelineEvent {
  type: string;
  timestamp: string;
  data?: Record<string, unknown>;
}

class PipelineEventBus extends EventEmitter {
  emit(event: 'pipeline', payload: PipelineEvent): boolean;
  emit(event: string, ...args: unknown[]): boolean {
    return super.emit(event, ...args);
  }
}

export const pipelineEvents = new PipelineEventBus();

export function emitPipelineEvent(type: string, data?: Record<string, unknown>): void {
  const event: PipelineEvent = {
    type,
    timestamp: new Date().toISOString(),
    data,
  };
  pipelineEvents.emit('pipeline', event);
}
