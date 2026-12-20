# conventions — 코드 작성 규칙

> 표기 규칙(`[확정]` 등)은 [overview.md](overview.md)를 따른다. "(현재 코드)"는 팀 합의 문서가 아니라 저장소 코드에서 확인한 방식이다. 새 코드는 이 방식을 따른다.

## 네이밍

`[확정]` (Notion 컨벤션)

| 구분 | 규칙 | 예시 |
| --- | --- | --- |
| 변수, 함수 | camelCase | `userName`, `getUserInfo()` |
| 상수 | UPPER_SNAKE_CASE | `MAX_COUNT` |
| 클래스, 컴포넌트, 타입, 인터페이스, Enum | PascalCase | `UserService`, `UserProfile`, `UserResponse` |
| Enum 멤버 | PascalCase | `Admin` |
| 파일, 폴더 | kebab-case | `user-profile.tsx`, `user-profile/` |
| CSS 클래스(vanilla-extract 스타일 이름) | camelCase | `userProfile` |
| 커스텀 Hook | `use` 접두사 | `useUserInfo` |
| 이벤트 핸들러 | `handle` 접두사 | `handleClick` |
| Boolean | `is`, `has`, `can` 접두사 | `isLoading` |

## 포맷과 린트

- `[확정]` 린터는 oxlint, 포매터는 Prettier다. ESLint는 쓰지 않는다. (Notion 기술 스택)
- `[확정]` Prettier: 80자, 작은따옴표, 세미콜론, trailing comma `all`. 설정은 루트 `.prettierrc`가 기준이다. (Notion 컨벤션)
- (현재 코드) `==` 대신 `===`를 쓴다. `any`와 `console`은 경고 대상이다. (`.oxlintrc.json`)

## 커밋 메시지

`[확정]` 유형 목록 (Notion 컨벤션)

| 유형 | 언제 |
| --- | --- |
| Feat | 새 기능 |
| Fix | 버그 수정 |
| Docs | 문서 수정 |
| Style | 포맷만 변경 (동작 변화 없음) |
| Refactor | 리팩터링 |
| Test | 테스트 추가·수정 |
| Chore | 패키지, 설정 등 기타 |
| Design | CSS 등 UI 디자인 변경 |
| Comment | 주석 추가·변경 |
| Rename | 파일·폴더 이름 변경이나 이동만 |
| Remove | 파일 삭제만 |
| !BREAKING CHANGE | 큰 API 변경 |
| !HOTFIX | 급한 치명적 버그 수정 |

- `[확정]` 형식은 `유형: 설명`이다. 유형은 소문자, 설명은 한국어로 쓴다. 예: `feat: 댓글 작성 API 추가`, `docs: 로그인 task 문서 수정`. (사용자 결정 2026-12-18)

## API (apps/api)

- (현재 코드) ESM 프로젝트다. 상대 경로 import는 `.js`로 끝낸다. `__dirname` 대신 `import.meta.dirname`을 쓴다.
- (현재 코드) 경로 별칭을 쓴다: `#src/*`, `#config`, `#prisma/*`, `#constants`, `#filters`. (`apps/api/package.json`의 `imports`)
- (현재 코드) 기능은 `src/<기능>/` 폴더에 `*.module.ts`, `*.service.ts`, `*.resolver.ts`(GraphQL) 또는 `*.controller.ts`(REST)로 둔다.
- (현재 코드) 행사·여행지 조회는 GraphQL(`/api/graphql`), 인증과 댓글은 REST(`/api/auth/*`, `/api/contents/:contentId/comments`, `/api/comments/:id`)다.
- (현재 코드) 입력 검증은 Zod 스키마와 `StandardSchemaValidationPipe`로 한다. 검증 실패 응답 형식은 `src/app.ts`의 전역 파이프를 따른다.
- (현재 코드) 에러 문구는 `src/common/constants/error-message.ts`에 모으고, 전역 예외 필터(`src/common/filters/all-exceptions.filter.ts`)를 거친다.
- (현재 코드) 환경 변수는 `src/config/`에서 읽는다. 코드에서 `process.env`를 직접 읽지 않는다.
- (현재 코드) DB 스키마는 `src/prisma/contract.prisma`를 고친 뒤 `pnpm --filter api prisma:emit`으로 생성한다.

## 테스트 (apps/api)

- (현재 코드) Vitest를 쓴다. 목은 `vi.fn()`이다.
- (현재 코드) 단위 테스트는 `test/unit/<기능>/<파일>.test.ts`, 통합 테스트는 `test/integration/`, e2e는 `test/e2e/`에 둔다. 코드 옆에 두지 않는다.
- (현재 코드) 바꾼 동작은 그 동작에 맞는 단위 테스트로 확인한다. 작업 문서에 테스트 방법이 있으면 그것을 따른다.

## 웹 (apps/web)

- (현재 코드) 페이지는 `src/app/` (App Router), 화면 컴포넌트는 `src/components/<이름>/`에 둔다.
- (현재 코드) 컴포넌트 폴더 구성: `<이름>.tsx`, `<이름>.css.ts`(vanilla-extract), `index.ts`(내보내기).
- (현재 코드) 공통 색상·폰트 값은 `src/styles/theme.css.ts`에서 가져온다. 색상 값을 컴포넌트에 직접 쓰지 않는다.
- (현재 코드) API 호출 함수는 `src/lib/*-api.ts`, GraphQL 문서는 `src/graphql/*.graphql.ts`에 둔다. 타입은 codegen으로 만든 `src/gql/`을 쓴다.
- (현재 코드) Tailwind는 쓰지 않는다. (Notion 기술 스택)
- `[확정]` UI 문구는 영어다. (overview.md 범위, 카드 9)
