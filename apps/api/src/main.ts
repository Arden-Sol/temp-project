import { config } from '#config';
import { createApp } from './app.js';

async function bootstrap() {
  const app = await createApp();
  await app.listen(config.PORT);
  console.log(`서버가 ${config.PORT}번 포트에서 실행 중입니다.`);
}

bootstrap().catch((error: unknown) => {
  console.error('애플리케이션 시작 실패:', error);
  process.exitCode = 1;
});
