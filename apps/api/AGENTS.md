# AGENTS.md (apps/api)

루트 `AGENTS.md`와 `docs/conventions.md`의 "API", "테스트" 항목을 먼저 따른다. 여기에는 이 앱에만 해당하는 내용을 둔다.

## NestJS

- 이 앱의 NestJS는 12 버전이다. 학습한 내용과 다를 수 있으니 https://docs.nestjs.com/llms.txt 의 공식 문서를 확인한다.
- 새 라이브러리를 추가하기 전에 Nest 공식 패키지가 있는지 확인하고, 추가가 필요하면 사용자에게 먼저 묻는다.
- Nest CLI(`nest build`, `nest start`)는 쓰지 않는다. TypeScript 7과 맞지 않아 `tsc`로 빌드하고 `node`로 실행한다. 이유는 루트 `README.md`에 있다.

## 실행

| 목적 | 명령 (apps/api에서) |
| --- | --- |
| 개발 서버 | `pnpm dev` (포트 4000, `env/.env.development` 사용) |
| 테스트 전체 | `pnpm test` |
| 단위 테스트 | `pnpm test:unit` |
| e2e | `pnpm test:e2e` |
| 타입 검사 | `pnpm typecheck` |
| Prisma 계약 생성 | `pnpm prisma:emit` |

환경 변수 예시는 `env/.env.example`에 있다. 실제 값이 든 `.env.*` 파일은 커밋하지 않는다.

## 구조

- 진입점: `src/main.ts`, 앱 생성과 전역 파이프·필터: `src/app.ts`, 루트 모듈: `src/app.module.ts`.
- 기능 폴더: `auth`, `users`, `comments`(REST), `events`(GraphQL), `tourapi`·`translation`(수집·번역), `scripts`(수집·번역 실행 스크립트).
- 테스트는 `test/unit/<기능>/*.test.ts`. 코드 옆에 `*.spec.ts`를 만들지 않는다.
