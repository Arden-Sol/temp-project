# architecture — 시스템 구조

> 표기 규칙은 [overview.md](overview.md)를 따른다. 결정의 날짜와 이유는 overview.md의 "공통 결정" 표가 기준이다. 이 문서는 그 결정들이 합쳐진 모습만 보여준다.

## 전체 구조

```
브라우저
 ├─ 웹 화면 ──────────▶ Vercel (Next.js, apps/web)
 │                        └─ 로그인·댓글 요청은 Next.js rewrite로 API에 프록시
 └─ 공개 목록·상세 조회 ─▶ CloudFront 기본 주소(HTTPS) ─▶ ECS Fargate API 2대 (apps/api)
                                                         └─ PostgreSQL (RDS)
EventBridge Scheduler ─▶ 수집 작업(ECS) ─▶ TourAPI ─▶ Google Cloud Translation NMT ─▶ DB
```

## 구성 요소

| 구성 | 기술 | 결정 상태 |
| --- | --- | --- |
| 웹 | Next.js App Router, Vercel 기본 주소(HTTPS) | `[확정]` (사용자 결정 2026-12-17) |
| API | NestJS, 서울 리전 ECS Fargate 2대, 가용 영역 2곳 | `[확정]` (사용자 결정 2026-12-17) |
| API 공개 주소 | CloudFront 기본 주소 HTTPS | `[확정]` (사용자 결정 2026-12-17) |
| DB | PostgreSQL 17, Prisma 8 RC | `[확정]` (Notion 기술 스택) |
| 인프라 | Pulumi (`infra/`) | `[확정]` (사용자 결정 2026-12-17) |
| 수집 예약 | EventBridge Scheduler가 수집 작업을 호출. API 서버는 시각을 세지 않는다 | `[확정]` (사용자 결정 2026-12-17) |
| 수집 중복 방지 | 같은 DB의 락 테이블 | `[확정]` (사용자 결정 2026-12-17) |
| 번역 | Google Cloud Translation NMT, 수집 작업과 같은 실행 | `[확정]` (사용자 결정 2026-12-18) |
| 도메인 | 구입하지 않고 기본 URL 사용 | `[확정]` (사용자 결정) |

## 로그인 흐름 요약

자세한 규칙은 [tasks/1-로그인-기능.md](tasks/1-로그인-기능.md)와 overview.md의 "로그인 유지 방식"을 따른다.

- 액세스·리프레시 JWT를 HttpOnly 쿠키로 둔다. 서버 세션과 DB 리프레시 토큰 저장은 쓰지 않는다.
- 토큰 발급·검증은 API에서 한다. 로그아웃·탈퇴는 회원 테이블의 토큰 버전으로 모든 기기 토큰을 무효로 한다.
- 웹은 로그인이 필요한 요청과 Google 콜백을 같은 주소(`/api/auth/*`, 댓글 경로)로 받아 rewrite로 API에 넘긴다. 그래서 쿠키가 웹 주소에 붙는다. (`apps/web/next.config.ts`)

## 로컬 실행 구조

| 서비스 | 포트 |
| --- | --- |
| 웹 | 3000 |
| API | 4000 (`/api/graphql`) |
| PostgreSQL | 호스트 5433 (`compose.yaml`) |

## 이 문서에 넣지 않은 것

인스턴스 크기, 월 비용 금액, 디자인 값은 overview.md 방침대로 다루지 않는다.
