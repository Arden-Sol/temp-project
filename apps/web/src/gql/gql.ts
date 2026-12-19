/* eslint-disable */
import * as types from './graphql';
import type { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';

/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 * Learn more about it here: https://the-guild.dev/graphql/codegen/plugins/presets/preset-client#reducing-bundle-size
 */
type Documents = {
    "\n  query ContentDetail($id: String!) {\n    content(id: $id) {\n      id\n      category\n      titleEn\n      titleKo\n      regionEn\n      overviewEn\n      overviewKo\n      usageHoursEn\n      usageHoursKo\n      feeEn\n      feeKo\n      closedDaysEn\n      closedDaysKo\n      homepageUrl\n      address\n      latitude\n      longitude\n      startDate\n      endDate\n      isOngoing\n      isEnded\n      isPrivate\n      viewCount\n      images {\n        id\n        imageUrl\n        thumbnailUrl\n        publicNuriType\n        sortOrder\n      }\n    }\n  }\n": typeof types.ContentDetailDocument,
    "\n  mutation RecordContentView($id: String!) {\n    recordContentView(id: $id)\n  }\n": typeof types.RecordContentViewDocument,
    "\n  query EventsList(\n    $search: String\n    $areaCode: String\n    $periodFrom: String\n    $periodTo: String\n    $limit: Int\n    $cursor: String\n  ) {\n    events(\n      search: $search\n      areaCode: $areaCode\n      periodFrom: $periodFrom\n      periodTo: $periodTo\n      limit: $limit\n      cursor: $cursor\n    ) {\n      items {\n        id\n        titleEn\n        regionEn\n        representativeImageUrl\n        startDate\n        endDate\n        isOngoing\n      }\n      nextCursor\n    }\n  }\n": typeof types.EventsListDocument,
    "\n  query Health {\n    health\n  }\n": typeof types.HealthDocument,
};
const documents: Documents = {
    "\n  query ContentDetail($id: String!) {\n    content(id: $id) {\n      id\n      category\n      titleEn\n      titleKo\n      regionEn\n      overviewEn\n      overviewKo\n      usageHoursEn\n      usageHoursKo\n      feeEn\n      feeKo\n      closedDaysEn\n      closedDaysKo\n      homepageUrl\n      address\n      latitude\n      longitude\n      startDate\n      endDate\n      isOngoing\n      isEnded\n      isPrivate\n      viewCount\n      images {\n        id\n        imageUrl\n        thumbnailUrl\n        publicNuriType\n        sortOrder\n      }\n    }\n  }\n": types.ContentDetailDocument,
    "\n  mutation RecordContentView($id: String!) {\n    recordContentView(id: $id)\n  }\n": types.RecordContentViewDocument,
    "\n  query EventsList(\n    $search: String\n    $areaCode: String\n    $periodFrom: String\n    $periodTo: String\n    $limit: Int\n    $cursor: String\n  ) {\n    events(\n      search: $search\n      areaCode: $areaCode\n      periodFrom: $periodFrom\n      periodTo: $periodTo\n      limit: $limit\n      cursor: $cursor\n    ) {\n      items {\n        id\n        titleEn\n        regionEn\n        representativeImageUrl\n        startDate\n        endDate\n        isOngoing\n      }\n      nextCursor\n    }\n  }\n": types.EventsListDocument,
    "\n  query Health {\n    health\n  }\n": types.HealthDocument,
};

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 *
 *
 * @example
 * ```ts
 * const query = graphql(`query GetUser($id: ID!) { user(id: $id) { name } }`);
 * ```
 *
 * The query argument is unknown!
 * Please regenerate the types.
 */
export function graphql(source: string): unknown;

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query ContentDetail($id: String!) {\n    content(id: $id) {\n      id\n      category\n      titleEn\n      titleKo\n      regionEn\n      overviewEn\n      overviewKo\n      usageHoursEn\n      usageHoursKo\n      feeEn\n      feeKo\n      closedDaysEn\n      closedDaysKo\n      homepageUrl\n      address\n      latitude\n      longitude\n      startDate\n      endDate\n      isOngoing\n      isEnded\n      isPrivate\n      viewCount\n      images {\n        id\n        imageUrl\n        thumbnailUrl\n        publicNuriType\n        sortOrder\n      }\n    }\n  }\n"): (typeof documents)["\n  query ContentDetail($id: String!) {\n    content(id: $id) {\n      id\n      category\n      titleEn\n      titleKo\n      regionEn\n      overviewEn\n      overviewKo\n      usageHoursEn\n      usageHoursKo\n      feeEn\n      feeKo\n      closedDaysEn\n      closedDaysKo\n      homepageUrl\n      address\n      latitude\n      longitude\n      startDate\n      endDate\n      isOngoing\n      isEnded\n      isPrivate\n      viewCount\n      images {\n        id\n        imageUrl\n        thumbnailUrl\n        publicNuriType\n        sortOrder\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RecordContentView($id: String!) {\n    recordContentView(id: $id)\n  }\n"): (typeof documents)["\n  mutation RecordContentView($id: String!) {\n    recordContentView(id: $id)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query EventsList(\n    $search: String\n    $areaCode: String\n    $periodFrom: String\n    $periodTo: String\n    $limit: Int\n    $cursor: String\n  ) {\n    events(\n      search: $search\n      areaCode: $areaCode\n      periodFrom: $periodFrom\n      periodTo: $periodTo\n      limit: $limit\n      cursor: $cursor\n    ) {\n      items {\n        id\n        titleEn\n        regionEn\n        representativeImageUrl\n        startDate\n        endDate\n        isOngoing\n      }\n      nextCursor\n    }\n  }\n"): (typeof documents)["\n  query EventsList(\n    $search: String\n    $areaCode: String\n    $periodFrom: String\n    $periodTo: String\n    $limit: Int\n    $cursor: String\n  ) {\n    events(\n      search: $search\n      areaCode: $areaCode\n      periodFrom: $periodFrom\n      periodTo: $periodTo\n      limit: $limit\n      cursor: $cursor\n    ) {\n      items {\n        id\n        titleEn\n        regionEn\n        representativeImageUrl\n        startDate\n        endDate\n        isOngoing\n      }\n      nextCursor\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Health {\n    health\n  }\n"): (typeof documents)["\n  query Health {\n    health\n  }\n"];

export function graphql(source: string) {
  return (documents as any)[source] ?? {};
}

export type DocumentType<TDocumentNode extends DocumentNode<any, any>> = TDocumentNode extends DocumentNode<  infer TType,  any>  ? TType  : never;