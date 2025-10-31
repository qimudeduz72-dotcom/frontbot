import { Injectable, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

@Injectable()
export class LogsService {
  constructor(
    @Inject('LOGS_SERVICE') private readonly client: ClientProxy,
  ) {}

async logAction(action: string, linkId: string, details?: any) {
  const event = { 
    action, 
    linkId, 
    details, 
    timestamp: new Date().toISOString(),
  };
  return this.client.emit('log_event', event);
}
}
