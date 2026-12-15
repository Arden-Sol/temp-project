import { graphql } from '../gql';

export const ContentDetailDocument = graphql(`
  query ContentDetail($id: String!) {
    content(id: $id) {
      id
      category
      titleEn
      titleKo
      regionEn
      overviewEn
      overviewKo
      usageHoursEn
      usageHoursKo
      feeEn
      feeKo
      closedDaysEn
      closedDaysKo
      homepageUrl
      address
      latitude
      longitude
      startDate
      endDate
      isOngoing
      isEnded
      isPrivate
      images {
        id
        imageUrl
        thumbnailUrl
        publicNuriType
        sortOrder
      }
    }
  }
`);
