import { Module } from '@nestjs/common';
import { EventsRepository } from './events.repository.js';
import { EventsResolver } from './events.resolver.js';
import { EventsService } from './events.service.js';
import { PrismaEventsRepository } from './prisma-events.repository.js';

@Module({
  providers: [
    EventsResolver,
    EventsService,
    { provide: EventsRepository, useClass: PrismaEventsRepository },
  ],
  exports: [EventsService],
})
export class EventsModule {}
