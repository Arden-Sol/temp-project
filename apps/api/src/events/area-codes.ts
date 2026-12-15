/** TourAPI 시·도 코드 → 영문 표기. 번역 API 없이 고정 대응표로 관리한다. */
export const AREA_CODE_EN: Readonly<Record<string, string>> = {
  '1': 'Seoul',
  '2': 'Incheon',
  '3': 'Daejeon',
  '4': 'Daegu',
  '5': 'Gwangju',
  '6': 'Busan',
  '7': 'Ulsan',
  '8': 'Sejong',
  '31': 'Gyeonggi',
  '32': 'Gangwon',
  '33': 'Chungbuk',
  '34': 'Chungnam',
  '35': 'Gyeongbuk',
  '36': 'Gyeongnam',
  '37': 'Jeonbuk',
  '38': 'Jeonnam',
  '39': 'Jeju',
};

export function regionEnFromAreaCode(areaCode: string): string {
  return AREA_CODE_EN[areaCode] ?? areaCode;
}
