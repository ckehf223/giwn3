# GIWN

[기존 아임웹 사이트](https://giwn3.imweb.me/)를 **React + Vite**로 옮긴 프런트엔드입니다. 페이지와 공통 컴포넌트로 구성하며 JavaScript/JSX를 사용합니다. 페이지 이동은 React Router가 처리합니다.

## 실행

Node.js 22.12 이상에서 실행합니다.

```sh
npm ci
npm run dev
```

`http://127.0.0.1:4173`에서 확인합니다. 수정 사항은 바로 반영됩니다.

```sh
npm run build
npm run preview
```

빌드 전 이미지와 글꼴을 자동 최적화합니다. 원본은 `public/assets/`에 보관하고 생성 파일은 Git에 넣지 않습니다. Cloudflare Pages와 Netlify에서도 같은 과정을 실행합니다.

## 코드 구조

```text
src/
  main.jsx                  React 시작점
  App.jsx                   페이지 경로, 장바구니와 모달 상태
  pages/
    HomePage.jsx            메인
    StorePage.jsx           Object
    ProductPage.jsx         상품 상세
    CartPage.jsx            장바구니
    ApplicationPage.jsx     신청서 기본 화면
    BoardPage.jsx           Notice / Q&A / Exhibition
    ArchivePage.jsx         작업 이미지
  components/
    Header.jsx              PC 메뉴, 모바일 상단 아이콘과 홈 이동
    Footer.jsx              공통 푸터
    Image.jsx               반응형 이미지와 지연 로딩
    Icon.jsx                SVG 아이콘
    HomeCopy.jsx            PC / 모바일 메인 문구
    Collection.jsx          Shop 컬렉션
    StoreCarousel.jsx       Shop 슬라이드
    ProductOptions.jsx      상품 옵션과 모바일 구매 패널
    GalleryDialog.jsx       작품 확대
    AuthDialog.jsx          회원 화면
    ShareDialog.jsx         상품 공유
    Dialog.jsx, Toast.jsx   공통 모달과 안내
    RichText.jsx            저장소의 정적인 소개·상품 설명 HTML
  styles/                   공통 및 페이지별 CSS
  data/policies.json        기존 회원 약관 문구
  site-data.json            상품·가격·이미지 경로·소개 문구
  cart.mjs                  장바구니 검증과 합계 계산
scripts/
  optimize-images.mjs       크기별 WebP와 이미지 목록 생성
  optimize-fonts.mjs        현재 문구에 쓰는 한글 글꼴 생성
  check.mjs                 빌드 결과와 원본 이미지 검사
public/assets/              원본 이미지·글꼴·크레딧
```

문구·상품·가격·이미지는 `src/site-data.json`, 페이지 구성은 `src/pages/`, 공통 화면은 `src/components/`에서 수정합니다. 페이지 추가 시 `App.jsx`에 경로를, `Header.jsx`에 메뉴를 추가합니다. `RichText`에는 저장소에서 관리하는 정적 문구만 넣습니다.

## 메뉴와 경로

- PC 내부 페이지의 GIWN 로고는 검정색이며 누르면 메인으로 돌아갑니다. 메인의 로고는 흰색입니다.
- PC 주 메뉴는 Object / Balance / Package / Review, 모바일은 Home을 포함한 다섯 개 아이콘으로 구성합니다. About과 Contact 탭은 표시하지 않습니다.
- 모바일 홈 사진은 상단 네비게이션 아래에서 시작하며, 화면 선택 링크로 이동한 사진도 네비게이션 아래에 맞춥니다.
- 상단 계정·장바구니 링크는 Instagram과 신청서 아이콘으로 변경했습니다. Instagram은 `@giwn.object`, 신청서는 `/apply/`로 연결합니다. 공통 Instagram 주소는 `src/links.mjs`에서 관리합니다.
- Balance의 작업 연도와 기존 Notice / Q&A / Exhibition은 해당 페이지의 상단 보조 메뉴로 이동합니다.
- 기존 `/store`, `/23`, `/27`, `/26`, `/notice`, `/qna`, `/exhibition`, `/work-201902`, `/work-201802`, `/shop/?idx=1`, `/shop_cart`를 유지합니다. 삭제한 About의 `/artist/`는 메인으로, `/contact/`는 `/apply/`로 연결합니다. 메인의 Balance 버튼은 `/23/`으로 이동합니다.
- `/21`은 `/notice/`, `/shop_view/`는 `/shop/`으로 연결됩니다. 직접 방문·새로 고침을 지원하는 Netlify React 경로 fallback을 포함합니다.

## 로딩과 캐시

- 페이지 전환 시 전체 HTML·공통 메뉴·글꼴을 다시 불러오지 않습니다.
- 첫 화면 외의 페이지와 회원 화면은 필요할 때 코드와 CSS를 불러옵니다.
- 이미지 68개로부터 480 / 960 / 1600px WebP를 만듭니다. 큰 PC 메인은 최대 1920px까지 제공하고 작은 원본을 확대하지 않습니다. 브라우저가 `srcSet`과 화면 너비에 맞춰 선택합니다.
- 첫 메인 이미지는 우선 로드하고 아래쪽 컬렉션·작품은 지연 로딩합니다. 슬라이드는 현재 화면 가까이 있는 이미지만 불러옵니다.
- 이미지 크기를 미리 지정하여 로딩 중 화면이 밀리지 않게 합니다.
- 원본 한글 글꼴의 모양을 유지하면서 현재 문구에 쓰는 글자와 굵기를 WOFF2로 생성합니다. 다른 입력 글자는 시스템 글꼴을 사용합니다. 문구 수정 시 빌드가 글꼴도 갱신합니다.
- `/media/`의 이미지·글꼴과 `/static/`의 JS·CSS는 내용 해시가 있는 파일명으로 1년 캐시합니다. 내용이 바뀌면 새 주소로 받습니다. HTML은 항상 재검증합니다. 별도 서비스 워커는 사용하지 않습니다.

2026-12-12 비교: 원본 이미지 합계 30.40MB → 960px 기본 변환본 합계 5.53MB(약 82% 감소). 전체 자산 용량 비교이며 페이지별 초기 다운로드와 로딩 시간은 기기·화면·통신 상태에 따라 달라집니다.

같은 날 Chromium 390×844, 다운로드 5Mbps·지연 80ms의 로컬 1회 비교에서 메인 초기 리소스 전송량은 16.68MB → 0.78MB, About에서 홈으로 돌아와 메인 이미지가 표시될 때까지는 25.7초 → 0.05초였습니다. 이는 로컬 측정이며 운영 서버·실제 기기의 속도를 보장하는 수치는 아닙니다.

## Cloudflare Pages

2026-12-16에 푸터의 약관 링크를 내부 경로 `/terms/`, `/privacy/`로 옮기고 호스팅 제공자 표기를 제거했습니다. 기존 `?mode=policy`, `?mode=privacy` 주소도 내부 문서로 이동합니다. 이용약관은 기존 `src/data/policies.json`의 첫 문서이며, 개인정보처리방침 전문은 `src/data/privacy-policy.html`입니다. 개인정보처리방침은 이전 사이트의 원문을 이관했으며, 예시 업체·연락처·시행일과 아임웹 위탁 문구를 현재 운영에 맞게 개정하는 작업은 별도로 남아 있습니다.

GIWN은 여백과 별도 프로젝트로 관리합니다. GitHub `ckehf223/giwn3`의 `main` 브랜치에 변경 사항을 푸시하면 Cloudflare Pages가 저장소 루트에서 Node.js 22.12 이상으로 `npm run build:pages`를 실행합니다. 배포 디렉터리는 `dist`입니다. 현재 신청서에는 API나 비밀 값이 필요하지 않습니다.

- 푸시 후 배포가 시작되지 않으면 [저장소의 GitHub Apps](https://github.com/ckehf223/giwn3/settings/installations)에 `Cloudflare Workers and Pages`가 있는지, Pages에서 `main` 자동 배포가 켜져 있는지 확인합니다.
- `scripts/prepare-pages.mjs`가 Pages 빌드에만 `cloudflare/_redirects`와 `cloudflare/_headers`를 복사합니다. 빌드 검사와 단위 테스트가 실패하면 배포를 중단합니다.
- React Router의 직접 방문과 새로고침에는 Pages의 기본 SPA 처리를 사용합니다. `dist/404.html`을 루트에 추가하면 이 처리가 꺼집니다.
- 대표 주소는 `https://giwn.co.kr/`입니다. 도메인 등록과 갱신은 호스팅케이알에서, DNS는 Cloudflare에서 관리합니다. 루트와 `www` 모두 Pages 프로젝트 `giwn`의 `giwn.pages.dev`를 가리킵니다. `pages.dev` 주소는 검색에서 제외합니다.
- Cloudflare의 단일 리디렉션 규칙 `GIWN - HTTPS and preferred domain`은 HTTP와 `www` 요청을 HTTPS 대표 주소로 301 이동합니다. 경로와 쿼리 문자열은 유지하고, 인증용 `/.well-known/`은 제외합니다.
- 배포 확인 시 PowerShell에서 `$env:GIWN_TEST_URL`에 확인할 사이트의 HTTPS 주소를 지정한 뒤 `npm run test:browser`를 실행합니다. 환경 변수를 생략하면 로컬 빌드를 검사합니다. 신청서 검사는 데이터를 전송하지 않습니다.

## Netlify

GitHub `ckehf223/giwn3`의 `main`을 연결합니다.

| 항목 | 설정 |
| --- | --- |
| Base directory | 저장소 루트, 비워 두기 |
| Build command | `npm run build` |
| Publish directory | `dist` |
| Node.js | `22` |
| 환경 변수 | 없음 |

`netlify.toml`에 경로 fallback과 캐시 정책을 포함합니다. GitHub 자동 배포가 연결되어 있으면 push 후 빌드하며, 수동 배포 시 위 명령으로 생성한 `dist`를 올립니다.

## 검증

```sh
npm run build
npm run check
npm test
npx playwright install chromium
npm run test:browser
```

빌드 검사는 원본 체크섬, 최적화 이미지·글꼴·번들과 캐시를 검사합니다. 단위 테스트는 장바구니 변조 방지·옵션 병합·수량 제한·합계를 확인합니다. 브라우저 테스트는 PC 1440px, 모바일 390px·320px에서 메뉴·홈 복귀·직접 URL·장바구니·갤러리·신청서·모바일 사진 위치·이미지와 가로 넘침을 확인합니다.

## 현재 범위와 이후 연동

기존 상품 상세 안의 옵션·장바구니·공유·갤러리와 회원 화면의 로컬 동작을 유지합니다. 상품 상세의 장바구니는 같은 브라우저의 저장소를 사용하며 상단에서는 노출하지 않습니다. 인증·회원가입·신청 저장·주문·결제 서버 처리는 아직 연결하지 않았습니다.

`/apply/`에 신청서의 대략적인 구조를 구성했습니다. 기본 정보(이름·연락처·이메일), 신청 정보(분야·내용·추가 요청사항)를 표시합니다. 세부 항목은 확정 전이며 제출 버튼은 준비 중 상태입니다. 입력은 서버나 브라우저 저장소에 저장하지 않습니다. 추후 여백 홈페이지처럼 **신청서를 SMOA 웹으로 보내는 용도**를 예정하고 있으며, 이번에는 SMOA API를 연결하지 않았습니다.

원본의 빈 Balance / Package / Review 본문, 도자기 샘플 상품과 컬렉션 링크, 템플릿 연락처, 사진 크레딧과 푸터 문구는 보존합니다. 푸터 약관 링크는 원본 사이트를 가리킵니다.
