import {
  ArgsType,
  Field,
  Float,
  Int,
  ObjectType,
  registerEnumType,
} from '@nestjs/graphql';
import type { PublicNuriTypeValue } from './events.types.js';

export enum PublicNuriTypeModel {
  Type1 = 'Type1',
  Type2 = 'Type2',
  Type3 = 'Type3',
  Type4 = 'Type4',
  Unknown = 'Unknown',
}

registerEnumType(PublicNuriTypeModel, {
  name: 'PublicNuriType',
  description: 'Korea Open Government License type for an image',
});

export enum ContentCategoryModel {
  Event = 'Event',
  Place = 'Place',
}

registerEnumType(ContentCategoryModel, {
  name: 'ContentCategory',
});

@ObjectType()
export class ContentImageModel {
  @Field()
  id!: string;

  @Field()
  imageUrl!: string;

  @Field(() => String, { nullable: true })
  thumbnailUrl!: string | null;

  @Field(() => PublicNuriTypeModel)
  publicNuriType!: PublicNuriTypeValue;

  @Field(() => Int)
  sortOrder!: number;
}

@ObjectType()
export class ContentDetailModel {
  @Field()
  id!: string;

  @Field(() => ContentCategoryModel)
  category!: ContentCategoryModel;

  @Field(() => String, { nullable: true })
  titleEn!: string | null;

  @Field()
  titleKo!: string;

  @Field()
  regionEn!: string;

  @Field(() => String, { nullable: true })
  overviewEn!: string | null;

  @Field(() => String, { nullable: true })
  overviewKo!: string | null;

  @Field(() => String, { nullable: true })
  usageHoursEn!: string | null;

  @Field(() => String, { nullable: true })
  usageHoursKo!: string | null;

  @Field(() => String, { nullable: true })
  feeEn!: string | null;

  @Field(() => String, { nullable: true })
  feeKo!: string | null;

  @Field(() => String, { nullable: true })
  closedDaysEn!: string | null;

  @Field(() => String, { nullable: true })
  closedDaysKo!: string | null;

  @Field(() => String, { nullable: true })
  homepageUrl!: string | null;

  @Field(() => String, { nullable: true })
  address!: string | null;

  @Field(() => Float, { nullable: true })
  latitude!: number | null;

  @Field(() => Float, { nullable: true })
  longitude!: number | null;

  @Field(() => String, { nullable: true })
  startDate!: string | null;

  @Field(() => String, { nullable: true })
  endDate!: string | null;

  @Field()
  isOngoing!: boolean;

  @Field()
  isEnded!: boolean;

  @Field({
    description:
      'When true, the detail screen should show that the content is no longer available',
  })
  isPrivate!: boolean;

  @Field(() => Int)
  viewCount!: number;

  @Field(() => [ContentImageModel])
  images!: ContentImageModel[];
}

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
