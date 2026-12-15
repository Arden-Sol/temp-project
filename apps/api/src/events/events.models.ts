import { ArgsType, Field, Int, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class EventListItemModel {
  @Field()
  id!: string;

  @Field()
  titleEn!: string;

  @Field()
  regionEn!: string;

  @Field(() => String, { nullable: true })
  representativeImageUrl!: string | null;

  @Field()
  startDate!: string;

  @Field(() => String, { nullable: true })
  endDate!: string | null;

  @Field()
  isOngoing!: boolean;
}

@ObjectType()
export class EventListModel {
  @Field(() => [EventListItemModel])
  items!: EventListItemModel[];

  @Field(() => String, { nullable: true })
  nextCursor!: string | null;
}

@ArgsType()
export class EventListArgs {
  @Field(() => String, {
    nullable: true,
    description: 'Search in English and Korean titles',
  })
  search?: string;

  @Field(() => String, {
    nullable: true,
    description: 'TourAPI area code filter (e.g. "1" for Seoul)',
  })
  areaCode?: string;

  @Field(() => String, {
    nullable: true,
    description: 'Period filter start (YYYY-MM-DD), inclusive overlap',
  })
  periodFrom?: string;

  @Field(() => String, {
    nullable: true,
    description: 'Period filter end (YYYY-MM-DD), inclusive overlap',
  })
  periodTo?: string;

  @Field(() => Int, { nullable: true })
  limit?: number;

  @Field(() => String, { nullable: true })
  cursor?: string;
}
