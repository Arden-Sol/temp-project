import { Inject } from '@nestjs/common';
import { Args, Query, Resolver } from '@nestjs/graphql';
import { EventListArgs, EventListModel } from './events.models.js';
import { EventsService } from './events.service.js';

@Resolver()
export class EventsResolver {
  constructor(
    @Inject(EventsService) private readonly eventsService: EventsService,
  ) {}

  @Query(() => EventListModel, {
    description:
      'Event list: ongoing first, then nearest start date. Supports title search and area/period filters. Excludes ended, private, and untranslated items.',
  })
  async events(@Args() args: EventListArgs): Promise<EventListModel> {
    const result = await this.eventsService.listEvents({
      search: args.search,
      areaCode: args.areaCode,
      periodFrom: args.periodFrom,
      periodTo: args.periodTo,
      limit: args.limit,
      cursor: args.cursor,
    });

    return {
      items: [...result.items],
      nextCursor: result.nextCursor,
    };
  }
}
