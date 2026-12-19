import { Inject } from '@nestjs/common';
import { Args, Int, Mutation, Query, Resolver } from '@nestjs/graphql';
import {
  ContentCategoryModel,
  ContentDetailModel,
  EventListArgs,
  EventListModel,
} from './events.models.js';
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

  @Query(() => ContentDetailModel, {
    nullable: true,
    description:
      'Content detail for events and places. Returns ended and private items; null when the id does not exist (404). Empty optional fields stay null.',
  })
  async content(
    @Args('id') id: string,
  ): Promise<ContentDetailModel | null> {
    const detail = await this.eventsService.getContent(id);
    if (!detail) {
      return null;
    }

    return {
      ...detail,
      category: ContentCategoryModel[detail.category],
      images: [...detail.images],
    };
  }

  @Mutation(() => Int, {
    nullable: true,
    description:
      'Counts one detail view and returns the new view count. Private content is not counted. Null when the id does not exist.',
  })
  async recordContentView(@Args('id') id: string): Promise<number | null> {
    return this.eventsService.recordContentView(id);
  }
}
