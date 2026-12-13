요약
배경: Nest CLI가 TS 7과 아직 안 맞아 개발은 tsx로 실행합니다. tsx는 DI 메타데이터가 없어 @Inject()가 필요합니다.

쓰는 법

컨트롤러 → @Controller()
서비스 → @Injectable()
주입 → @Inject(Class) + 값 import (import type 금지)

배경: Nest CLI는 TypeScript 7의 프로그램용 Compiler API를 아직 쓰지 못해, 로컬 개발은 타입검사 없이 소스를 바로 실행하는 tsx로 돌립니다. 타입검사는 pnpm typecheck(TypeScript 7)로 분리합니다. tsx는 데코레이터 메타데이터를 만들지 않으므로 생성자 주입 시 @Inject(Class)가 필요합니다.

Nest 데코레이터 사용 안내
우리 API는 NestJS를 쓰고, 로컬 개발은 tsx로 실행합니다. Nest는 클래스에 붙인 데코레이터로 “이 파일이 컨트롤러인지, 서비스인지, 무엇을 주입할지”를 판단합니다. 데코레이터를 잘못 붙이면 앱이 시작되지 않거나, 의존성 주입이 실패합니다.

역할별로 쓰는 데코레이터
컨트롤러에는 @Controller()를 붙입니다. HTTP 진입점이고, 모듈의 controllers 배열에 등록합니다. @Injectable()만 붙인 채 controllers에 넣으면 Nest가 컨트롤러로 인식하지 못해 시작 오류가 납니다.

서비스·리포지토리에는 @Injectable()을 붙입니다. 비즈니스 로직/데이터 접근용이고, 모듈의 providers에 등록합니다.

라우트 메서드에는 @Get(), @Post() 같은 메서드 데코레이터를 붙입니다.

의존성 주입과 @Inject()
개발 실행에 tsx를 쓰기 때문에, TypeScript의 emitDecoratorMetadata에만 의존한 생성자 주입이 동작하지 않을 수 있습니다. 그래서 생성자로 주입하는 클래스는 반드시 @Inject(클래스)를 명시합니다.

```
constructor(
  @Inject(UsersService) private readonly usersService: UsersService,
) {}
```

@Inject 없이 타입만 적어 두는 방식은 tsx 환경에서 주입이 undefined가 될 수 있으므로 사용하지 않습니다.

import type을 쓰면 안 되는 경우
주입 대상 클래스는 import type으로 가져오면 안 됩니다. import type은 타입 검사 때만 쓰이고 실행 코드에서는 삭제되어, 런타임에 클래스 값이 없습니다. Nest의 @Inject(UsersService)는 실제 클래스가 필요하므로 항상 값 import를 사용합니다.

```
// O
import { UsersService } from './users.service.js';

// X (주입에 사용 금지)
import type { UsersService } from './users.service.js';
```

타입이 필요해도, 주입에 쓰는 클래스는 값으로 import하면 타입으로도 함께 사용할 수 있습니다.

모듈 등록
기능 단위로 XxxModule을 만들고, 컨트롤러는 controllers, 서비스는 providers에 넣습니다. 다른 모듈에서 쓰려면 exports에 넣고, 루트 AppModule의 imports에 기능 모듈을 등록합니다.

최소 예시
UsersController → @Controller('users') + @Inject(UsersService) + @Get() 등

UsersService → @Injectable()

UsersModule → controllers: [UsersController], providers: [UsersService]

AppModule → imports: [UsersModule]

전역 prefix가 api이면 예: GET /api/users
