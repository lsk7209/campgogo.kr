// Exact-facility corrections. These published ranges are not a live booking quote.
const reviewed: Record<string, { min: number; max: number; source: string; publisher: string; carCampingUnknown?: boolean }> = {
  "gc-101520": { min: 17000, max: 25000, publisher: "숲나들e", source: "https://www.foresttrip.go.kr/pot/rm/ug/selectFcltUseGdncView.do?hmpgId=0304&menuId=004002005&ruleId=205" },
  "gc-420": { min: 90000, max: 150000, publisher: "한국관광공사 고캠핑", source: "https://www.gocamping.or.kr/bsite/camp/info/read.do?c_no=420" },
  "gc-550": { min: 80000, max: 140000, publisher: "한국관광공사 고캠핑", source: "https://www.gocamping.or.kr/bsite/camp/info/read.do?c_no=550&viewType=read03", carCampingUnknown: true },
};
export function getFeeEvidence(id: string) { return Object.hasOwn(reviewed, id) ? reviewed[id] : undefined; }

type Claims = { id: string; price1Night?: number | null; isFree?: boolean | null; isCheap?: boolean | null; isChabak?: boolean | null };
export function publicCampsiteClaims(row: Claims) {
  const evidence = getFeeEvidence(row.id);
  if (evidence) return { price1Night: evidence.min, isFree: false, isCheap: false, isChabak: evidence.carCampingUnknown ? false : row.isChabak ?? false };
  const isFree = row.price1Night === 0 && row.isFree === true;
  return {
    price1Night: row.price1Night === 0 && !isFree ? null : row.price1Night ?? null,
    isFree, isCheap: row.isCheap ?? false, isChabak: row.isChabak ?? false,
  };
}

export function publicMatchClaims<T extends { id: string; price1Night: number | null; themes: string[]; chabakTrustLevel: string | null }>(row: T) {
  const fee = getFeeEvidence(row.id);
  const price1Night = fee?.min ?? (row.price1Night === 0 && !row.themes.includes("무료") ? null : row.price1Night);
  const themes = row.themes.filter(theme => (
    (theme !== "무료" || price1Night === 0) &&
    (!fee || theme !== "가성비") &&
    (!fee?.carCampingUnknown || theme !== "차박")
  ));
  return { ...row, price1Night, themes, chabakTrustLevel: fee?.carCampingUnknown ? null : row.chabakTrustLevel };
}
