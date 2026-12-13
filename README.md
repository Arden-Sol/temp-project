# Nori

pnpm 워크스페이스와 Turborepo로 API와 웹을 한 저장소에서 실행한다.

## 기술 스택

- 저장소: pnpm 12 워크스페이스, Turborepo 2
- 언어: TypeScript 7
- API: NestJS 12, GraphQL(`/api/graphql`), Apollo Server 6, Zod 4, Vitest. 빌드는 `tsc`, 실행은 `node`
- 웹: Next.js 16 App Router, React 19, vanilla-extract, GraphQL Code Generator, graphql-request
- 데이터베이스: PostgreSQL 17, Prisma 8 RC
- 실행: Docker Compose. API 4000, 웹 3000, Postgres는 호스트 5433
- 품질: oxlint, Prettier

## 백엔드 TypeScript

API의 TypeScript는 `^7.0.2`다. TypeScript 7은 아직 NestJS 빌드와 맞지 않아서, 타입 검사와 실행을 나눠 두었다.

| 조건      | 보는 파일      | 역할        |
| --------- | -------------- | ----------- |
| `types`   | `src`의 `.ts`  | 타입 검사   |
| `default` | `dist`의 `.js` | `node` 실행 |

Nest CLI가 TypeScript 7의 컴파일러 API를 호출하지 못하는 부분이 맞지 않았습니다. nest build와 nest start는 그 API로 소스를 컴파일하는데, TypeScript 7은 이 호출 방식을 제공하지 않습니다. 그래서 API는 Nest CLI 대신 tsc로 dist를 만들고 node로 실행합니다. NestJS 런타임 자체는 만들어진 JavaScript에서 동작합니다.

NestJS가 TypeScript 7과 맞으면, 이 구분을 포함해 전부 7 방식으로 마이그레이션할 예정이다.
