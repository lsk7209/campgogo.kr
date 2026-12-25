// 데이터에는 "충청북"처럼 긴 이름이, 화면 링크에는 "충북"처럼 짧은 이름이 쓰인다.
const LONG_TO_SHORT: Record<string, string> = {
  충청북: "충북",
  충청남: "충남",
  전라북: "전북",
  전라남: "전남",
  경상북: "경북",
  경상남: "경남",
};

export function shortSido(sido: string): string {
  return Object.hasOwn(LONG_TO_SHORT, sido) ? LONG_TO_SHORT[sido] : sido;
}

/** DB 조회에 쓸 시도명 후보 (짧은 이름과 긴 이름 모두). */
export function sidoVariants(sido: string): string[] {
  const short = shortSido(sido);
  return [short, ...Object.keys(LONG_TO_SHORT).filter((long) => LONG_TO_SHORT[long] === short)];
}
