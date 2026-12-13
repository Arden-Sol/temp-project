# API 코드 작성

## 파일 역할

컨트롤러는 HTTP 진입점이다. 클래스에 `@Controller('경로')`를 붙이고, 모듈의 `controllers`에 등록한다. `@Injectable()`만 붙인 클래스를 `controllers`에 넣으면 컨트롤러로 인식하지 못한다.

서비스는 업무 로직이다. 클래스에 `@Injectable()`을 붙이고, 모듈의 `providers`에 등록한다.

라우트 메서드에는 `@Get()`, `@Post()` 같은 메서드 데코레이터를 붙인다.

## 의존성 주입

생성자로 받는 클래스는 `@Inject(클래스)`를 붙인다. 타입만 적는 방식은 쓰지 않는다.

```ts
constructor(
  @Inject(UsersService) private readonly usersService: UsersService,
) {}
```

주입에 쓰는 클래스는 값으로 import한다. `import type`은 실행 코드에서 지워져서 `@Inject`에 넘길 값이 없다.

```ts
import { UsersService } from './users.service.js';
```

이 프로젝트의 상대 경로는 `.js`로 끝낸다. TypeScript 소스 파일도 마찬가지다.

## 모듈

기능마다 모듈을 만든다. 컨트롤러는 `controllers`, 서비스는 `providers`에 넣는다. 다른 모듈에서 쓰려면 `exports`에 넣고, `AppModule`의 `imports`에 기능 모듈을 등록한다.

```ts
@Module({
  controllers: [UsersController],
  providers: [UsersService],
})
export class UsersModule {}
```

전역 prefix가 `api`이므로 `@Controller('users')`의 `@Get()`은 `GET /api/users`다.
