import { GraphQLClient } from 'graphql-request';

const endpoint =
  process.env.NEXT_PUBLIC_GRAPHQL_URL ?? 'http://localhost:4000/api/graphql';

export const graphqlClient = new GraphQLClient(endpoint);
