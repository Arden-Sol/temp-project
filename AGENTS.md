# AGENTS.md

놀이(Nori, 임시 이름): 한국을 여행하는 외국인에게 행사와 여행지 정보를 영어로 보여주는 웹 서비스. 팀 10X, 1차 MVP 시연일 2027-01-06.

## 작업 시작 순서

1. `docs/overview.md`를 읽는다. (모든 작업 공통: 용어, 범위 밖, 공통 결정)
2. `docs/README.md`의 표에서 현재 작업에 해당하는 문서만 골라 읽는다.
3. 코드를 쓰기 전에 `docs/conventions.md`를 따른다.
4. 일하는 순서와 PR 규칙은 `docs/workflow.md`를 따른다.

## 저장소 구조

```
apps/api/   NestJS API (GraphQL + 일부 REST, Prisma 8, Vitest)
apps/web/   Next.js App Router 웹 (vanilla-extract, GraphQL Code Generator)
infra/      Pulumi (AWS ECS Fargate, RDS, EventBridge Scheduler)
docs/       기획·규칙 문서
```

앱 폴더 안에서 작업할 때는 그 폴더의 `AGENTS.md`도 읽는다.

## 명령어 (루트에서 실행)

| 목적 | 명령 |
| --- | --- |
| 설치 | `pnpm install` |
| 전체 개발 서버 | `pnpm dev` |
| 전체 빌드 | `pnpm build` |
| 린트 | `pnpm lint` (oxlint) |
| 포맷 | `pnpm format` / 검사만 `pnpm format:check` |
| DB만 실행 | `docker compose up postgres` (호스트 포트 5433) |
| API 테스트 | `pnpm --filter api test` |
| 타입 검사 | `pnpm --filter api typecheck`, `pnpm --filter web typecheck` |
| GraphQL 타입 생성 | `pnpm --filter web graphql-codegen` |

## 항상 지킬 것

- `docs`에서 `[미정]` 또는 `[미정(제안)]`으로 표시된 항목은 임의로 정하지 말고 사용자에게 물어라.
- `docs`에 적히지 않은 내용을 기획으로 가정하지 마라. 범위 밖 기능을 추가하지 마라.
- 비밀 값(API 키, `JWT_SECRET`, Google 비밀 키, DB 비밀번호)을 코드·문서·커밋에 넣지 마라. 예시는 `.env.example`에 빈 값으로만 둔다.
- 자동 생성 파일은 직접 고치지 마라: `apps/web/src/gql/**`, `apps/api/src/prisma/contract.d.ts`, `apps/api/src/prisma/contract.json`.
- 다른 팀원이 맡은 작업의 파일이나 공통 계약(DB 스키마, GraphQL 스키마, API 경로, 공통 디자인)을 바꿔야 하면 바로 고치지 말고 사용자에게 먼저 알려라.
- 작업을 끝내기 전에 린트, 타입 검사, 관련 테스트를 실행하고 결과를 보고하라.
- 문서와 실제 코드가 다르면 임의로 맞추지 말고 불일치를 보고하라.
