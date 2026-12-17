import { describe, expect, it } from 'vitest';
import {
  safeReturnPath,
  withLoginError,
} from '../../../src/auth/return-path.js';

const ORIGIN = 'http://localhost:3000';

describe('safeReturnPath', () => {
  it('같은 사이트 경로만 허용한다', () => {
    expect(safeReturnPath('/places', ORIGIN)).toBe('/places');
    expect(safeReturnPath('/content/1?x=1', ORIGIN)).toBe('/content/1?x=1');
  });

  it('바깥 주소는 첫 화면으로 보낸다', () => {
    expect(safeReturnPath('https://evil.example/phish', ORIGIN)).toBe('/');
    expect(safeReturnPath('//evil.example', ORIGIN)).toBe('/');
    expect(safeReturnPath(undefined, ORIGIN)).toBe('/');
  });
});

describe('withLoginError', () => {
  it('기존 쿼리를 유지한 채 로그인 오류를 붙인다', () => {
    expect(withLoginError('/content/1?tab=info')).toBe(
      '/content/1?tab=info&loginError=1',
    );
  });
});
