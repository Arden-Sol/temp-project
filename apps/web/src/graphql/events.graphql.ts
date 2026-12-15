import { graphql } from '../gql';

export const EventsListDocument = graphql(`
  query EventsList(
    $search: String
    $areaCode: String
    $periodFrom: String
    $periodTo: String
    $limit: Int
    $cursor: String
  ) {
    events(
      search: $search
      areaCode: $areaCode
      periodFrom: $periodFrom
      periodTo: $periodTo
      limit: $limit
      cursor: $cursor
    ) {
      items {
        id
        titleEn
        regionEn
        representativeImageUrl
        startDate
        endDate
        isOngoing
      }
      nextCursor
    }
  }
`);
