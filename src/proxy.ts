import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// 한국어 경로 -> 영문 내부 폴더 매핑.
// 자체 서버(next start)는 한글 폴더 라우트를 퍼센트 인코딩된 요청과 맞추지 못해
// 404가 되므로, 공개 주소는 한글로 두고 페이지 파일은 영문 폴더에 둔다.
const ROUTE_PREFIXES: Record<string, string> = {
  지역: "ko-jiyeok",
  테마: "ko-tema",
  시즌: "ko-sijeun",
  캠핑장: "ko-campsite-index",
  지도: "ko-jido",
};
const INTERNAL_PREFIXES = new Map(
  Object.entries(ROUTE_PREFIXES).map(([korean, internal]) => [internal, korean]),
);

// 봇이 검색·필터(쿼리파라미터) URL을 대량 크롤하면 SSR 및 Turso reads가
// 폭주하므로, 봇의 쿼리스트링 요청을 Edge에서 403 차단(DB 도달 전).
const BOT_UA =
  /bot|crawl|spider|slurp|Googlebot|bingbot|Bytespider|GPTBot|ClaudeBot|PerplexityBot|OAI-SearchBot|YandexBot|Baiduspider|DuckDuckBot|Yeti|Daumoa/i;

export function proxy(req: NextRequest) {
  const ua = req.headers.get("user-agent") || "";
  if (req.nextUrl.search && BOT_UA.test(ua)) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  // 첫 구간만 해석한다. 나머지 구간은 인코딩된 그대로 페이지에 넘긴다.
  const [, first = "", ...rest] = req.nextUrl.pathname.split("/");
  let prefix: string;
  try {
    prefix = decodeURIComponent(first);
  } catch {
    return NextResponse.next();
  }
  const withPrefix = (next: string) => `/${[next, ...rest].join("/")}`;

  if (Object.hasOwn(ROUTE_PREFIXES, prefix)) {
    const url = req.nextUrl.clone();
    url.pathname = withPrefix(ROUTE_PREFIXES[prefix]);
    return NextResponse.rewrite(url);
  }

  // 내부 영문 주소로 직접 들어오면 공개 한글 주소로 보낸다 (중복 색인 방지).
  const korean = INTERNAL_PREFIXES.get(prefix);
  if (korean) {
    const url = req.nextUrl.clone();
    url.pathname = withPrefix(encodeURIComponent(korean));
    return NextResponse.redirect(url, 308);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
