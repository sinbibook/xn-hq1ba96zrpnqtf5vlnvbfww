# Data Mapping 정의서 — t-template-KIDS2

`standard-template-data.json` 기준 HTML의 `data-*` 속성 매핑 정의.

원본 디자인: [리우네.kr](https://xn--950bu5nv9k.kr/) (정본) / 동일 계열 대조: [pinetreekids.co.kr](https://pinetreekids.co.kr/)

두 사이트는 같은 트립일레븐 원본의 **완전히 동일한 스킨**이다.
`custom.js` · `reset.css` · `board_black.css` · `popup_black.css` 는 **바이트 단위로 같고**,
장식 에셋 20종도 파일명까지 완전히 일치한다. `style.css` 차이는 diff 73줄뿐이다.

## CSS 정본 = 리우네

| 갈리는 것 | 리우네 | pine | 판정 |
| --- | --- | --- | --- |
| `.sub_title` / `.sub_title2` / `.sub_title3` | 21줄 있음 | **통째로 없음** | 리우네가 상위집합 (단 **죽은 규칙**, 아래 참고) |
| 헤더 패딩 | `.hd_inner{padding:10px 0}` | `.header{padding:10px}` + `.hd_inner{padding:0}` | 리우네 — pine 은 `.header.on .hd_inner{padding:0}` 리셋 규칙을 **삭제**했다 |
| `.main_room h4` (1024 / 640) | `30px` / `20px` | `15px` / `15px` | 리우네 — pine 은 객실명이 길어 줄인 **업체별 땜질** |
| `.title_box .sub_txt` | `line-height:1.4` | `line-height:1` | 리우네 — 여러 줄일 때 1 은 붙어버린다 |
| `.location_info dt` | `padding:84px 0 54px` | `…0 20px` | 리우네 |
| `.depth1:nth-child(2) .depth_box` | `min-width:200px` | `210px` | 무시 (매퍼가 폭을 결정하지 않는다) |

⚠️ **브랜드 색 차이는 없다.** 두 원본 모두 `#e59872`(코랄/피치) 단일 계열이다.
PET 때처럼 "색이 갈린다"고 오판하지 말 것 — 색 집합을 비교하면 완전히 같다.

장식은 키즈 펜션답게 풍선·아이·토끼 일러스트(`ico_kids01~05` · `ico_rabbit`)가 스킨 전반에 깔려 있고,
전부 **CSS 가 아니라 HTML 인라인 `style` 에 박혀 있다**(`.ico_wrap .ico0N` 은 위치/애니메이션만 준다).

## 베이스 선정

원본 `style.css` 의 셀렉터 451개를 기존 템플릿 `styles/style.css` 와 교집합으로 비교했다.

| 템플릿 | 공통 셀렉터 | 비고 |
| --- | --- | --- |
| **PET** | **112** | `.main_fixed` / `.footer_wrap` / `.travel_list` / `.table_wrap` / `.sub_wide_visual` / `.about_bnr` / `.sub_room .main_room` 골격 일치 |
| J | 82 | |
| KIDS1 | 80 | 이름만 KIDS 일 뿐 **다른 스킨이다** |
| F | 78 | |

- **베이스는 t-template-PET** — index 섹션 구성(`main_visual` / `main_room` / `main_special` /
  `main_fixed` / `visual_box`)이 같은 계열이고, 객실 상세의 `.table_default` ·
  `.price_table.for_pc/.for_m` · `.table_text` 구조가 원본과 **그대로 맞는다.**
  매퍼 코어 / `preview-handler` / `image-helpers` / `popup` / `kakao-maps-sdk` /
  `header-footer-loader` / 린트 설정 / `404.html` / 스모크 11종을 그대로 가져왔다.
- **디자인(CSS·마크업·UI 스크립트)은 한 줄도 가져오지 않는다.** 전부 원본 이식이다.
- PET 전용 에셋은 **제거했다** — `fonts/`(GmarketSans), 펫 장식 PNG.
- ⚠️ **KIDS1 은 베이스가 아니다.** 원본이 다른 스킨이라 CSS·마크업이 맞지 않는다.
  다만 `renderRoomTabs` 한 줄은 KIDS1 쪽이 맞다(아래).

### PET 인프라에서 고친 것

- **`renderRoomTabs` 에서 `li.className = 'swiper-slide'` 를 뺐다.**
  원본 객실 탭 `.sub_cate_wrap` 은 Swiper 가 아니라 `display:inline-block` **평면 목록**이다.
  `custom.js` 는 `.visual` / `.main_special` / `.main_room` 세 곳에만 Swiper 를 건다.
  (PET 원본 luxjay 는 탭이 Swiper 였다 — 그 한 줄만 KIDS1 방식과 같아진다.)

### 원본과 다르게 갈 것

- **`view.html`(외경보기) 전용 페이지를 만들지 않는다.** 템플릿 페이지 파일명이 고정이라
  외경 전용 슬롯이 없다. `main.html` 에 흡수하고 ABOUT 서브메뉴에서 「외경보기」를 뺀다.
  원본 `about.html` 과 `view.html` 은 **골격이 완전히 같다**(`.about_bnr` + `.main_bnr` 4장 +
  `.bg_wrap`) — 문구와 사진만 다르다. 그래서 골격 한 벌에 본문을 이어붙인다.
  `.sub_cate_wrap`(펜션소개 | 외경보기) 탭도 뺀다 — 합치면 자기 자신 둘로 갈리는 꼴이 된다.
- **`LOCATION` 대메뉴를 살린다.** 원본에 `traffic.html` 이 실제로 있어 `directions.html` 과 1:1 이다.
- **다음 「지도 퍼가기」 위젯 → Kakao SDK.** 원본은 `root_daum_roughmap` 이라
  사이트별 `key`(`"2grw7"`)와 `timestamp` 가 마크업에 박혀 있다.
  템플릿은 `property.latitude/longitude` 로 그린다.
- **로고가 원본은 2장이다** — 겹쳐 두고 `.header.on` 여부로 바꿔 낀다.
  ⚠️ CSS 는 `.header .logo a{display:none}` + `.header .logo .on{display:block}` 이라
  **기본 상태에서 보이는 것은 `.on` 이 붙은 둘째 장뿐**이다. 한 장만 실으면 그 한 장이
  `display:none` 에 걸려 **로고가 아예 사라진다** — 두 상태 모두 보이게 고정해야 한다.

  두 장은 **밝기 변형**이다. 대조 원본 pine 이 실제로 그렇게 쓴다:

  | | 흰 배경 헤더 | 투명 헤더(최상단) |
  | --- | --- | --- |
  | 파일 | `logo_on.png` | `logo.png` |
  | pine 평균 RGB | (66,107,23) 진한 녹색 | (130,192,130) 밝은 녹색 |

  (**정본 리우네는 두 장이 픽셀 단위로 같다** — 불투명 2162px / 평균 RGB / 상위색이
  전부 일치하고 바이트 차이는 PNG 메타데이터뿐이다. 기능은 스킨에 있는데 이 업체가 안 쓴 것이다.)

  백오피스 로고 슬롯은 **하나뿐**이라 한 장으로 두 상태를 쓴다.
  ⚠️ **밝기 반전을 걸지 않는다.** 투명 헤더에서 `filter: brightness(0) invert(1)` 로
  순백 실루엣을 만드는 방법을 검토했다가 뺐다 — 업주 로고의 브랜드 색이 최상단
  (가장 눈에 띄는 자리)에서 통째로 죽는다. 원본도 반전을 쓰지 않는다.
  밝기가 다른 **두 장을 따로 준비**하는 방식이다.
  로고는 두 상태 모두 업주가 올린 색 그대로 나간다. (사용자 판단 2026-09-15)

  ⚠️ 그래서 투명 헤더에서 밝은 사진 위에 옅은 색 로고가 올라가면 읽기 어려울 수 있다.
  원본이 두 장으로 풀던 문제를 템플릿은 슬롯이 하나라 풀 수 없다 —
  백오피스에 로고 슬롯이 2개가 되면 그때 원본 방식으로 되돌린다.

  텍스트 폴백은 이미지 → 숙소 영문명 → placeholder **3단**이다.
  로고 슬롯이 비면 **영문명 글자**(Pacifico 24px, 2줄까지 접힘)를 헤더 `.logo_text` · 푸터 `.ft_logo .en` 에 세운다.
  원본에 로고 이미지 없이 영문명 글자만 쓰는 업체가 있다(cnblueyeosu.kr). 예전엔 '로고' placeholder 를 먼저
  세웠는데, 임포트 후 원본에 없던 빈 로고 블록이 보여 텍스트를 우선한다 (2026-12-07). placeholder 는 숙소명까지 비었을 때만.
- **푸터 로고를 우측 끝에 고정했다.** 원본은 `.tel` / `.info_box` / `.ft_logo` 셋을
  **폭 없는 `inline-block`** 으로 흘려보낸다. `.ft_logo` 는 `text-align:center` 뿐이라
  가장 넓은 자식(숙소명 `<p>`)만큼 폭이 벌어지고, 이름이 길면 로고가 복사권 줄 옆까지
  밀려 올라가 붙는다. **레이아웃이 콘텐츠 길이에 종속되는 구조**다 —
  리우네는 이름이 짧아 우연히 괜찮았을 뿐이고, 템플릿은 숙소명을 백오피스에서 받으므로
  길이를 통제할 수 없다. `.inner`(이미 `position:relative`) 우측 끝에
  `position:absolute; right:0; top:50%` 로 앵커하고 세로 가운데로 맞췄다.
  흐름에서 빠지므로 `.info_box` 가 남은 폭을 온전히 쓴다.
  (사용자 판단 2026-09-15 — 「원본보다 나은 것 같다」)

  ⚠️ 남은 한계 두 가지 — `.info_box` 가 지금보다 크게 길어지면 로고와 **겹칠 수 있다**
  (그때는 `.info_box` 에 `padding-right` 를 준다). `max-width:260px` 는 로고 이미지 119px +
  한글 숙소명 2줄 기준으로 정한 값이라, 3줄로 넘어가는 이름이 오면 조정이 필요하다.
  ⚠️ `display` 는 건드리지 않았다 — 1280px 이하 `display:none` 은 원본 그대로 유지된다.

- **`#talk_custom_button` 의 인라인 `style` 을 걷어낸다.** 원본은 마크업에
  `position:fixed;right:7px;bottom:6px;z-index:999` 를 박아 두고 CSS 에 규칙이 없다.
  `styles/style.css` 에서 규격으로 잡는다 — **규칙이 없으면 버튼이 문서 흐름에 남아
  푸터 아래 흰 띠가 된다.**

### 원본의 깨진 것 / 죽은 것

| 무엇 | 원본 상태 | 템플릿 처리 |
| --- | --- | --- |
| `Noto Sans KR` 웹폰트 | `fonts.gstatic.com/ea/notosanskr/v2/` **6종 전부 404**(서비스 종료). 확인함 | 현행 CSS2 가변축 엔드포인트로 교체 |
| `Cafe24Oneprettynight` | `.visual .visual_txt strong` 이 쓰는데 **`@font-face` 선언이 어디에도 없다** | 쓰지 않음 — 폴백 `Pretendard` 가 이미 실제 렌더 결과다 |
| `.sub_title` / `.sub_title2` / `.sub_title3` | 리우네에만 21줄 있는데 **어느 페이지도 쓰지 않는다** | 싣지 않음 (pine 이 이미 지운 블록) |
| 빈 CSS 규칙 **63개** | `.ico_wrap {}` 처럼 선언이 없다 (빈 `@media` 2개 포함) | 제거 (stylelint `block-no-empty`) |
| `.header .logo a` | 한 규칙 안에 `color` · `display` 가 **각각 두 번** (뒤엣것이 이긴다) | 죽은 앞 선언 제거 — 렌더 결과 동일 |
| `.header .btn_menu` | `display` 가 두 번 (`inline-block` → `none`) | 뒤엣것만 남김 |
| `@-webkit-keyframes` 4종 | 무접두 `@keyframes` 와 **완전히 중복**. 안에 `rotate(2eg)` 오타까지 있다 | 제거 (+ `-webkit-animation` 4줄도 함께) |
| `FONT-WEIGHT:500` | `.sub_wide_visual .visual_txt h2` 에 대문자 | 소문자화 (CSS 속성명은 대소문자 무시라 렌더 동일) |
| `.depth1:nth-child(2) .depth_box` | `{min-width: 200px}` — 세미콜론 누락 | 보정 |
| `.main_special` 초기 `h4` | 마크업에 `프라이빗풀` 이 박혀 있는데 **어느 슬라이드의 `data-name` 과도 맞지 않는다** | 첫 슬라이드의 시설명으로 초기화 |
| `.main_special` `slideChange` | `eq(this.realIndex + 1)` — `loop:true` + `initialSlide:1` 의 DOM 복제 슬라이드에 기댄 **+1 보정** | 아래 「main_special」 참고 |
| `Pretendard`(noonfonts jsdelivr) | **200 정상** | 그대로 유지 |

## 진행 현황

| 구분 | 파일 | 상태 |
| --- | --- | --- |
| 공통 | PET 인프라 복제 + `package.json` 이름 + `npm install` | 완료 |
| 공통 | `images/common/` 장식 18종 (로고 2종 제외) | 완료 |
| 공통 | `renderRoomTabs` 평면 목록 보정 | 완료 |
| 공통 | `styles/reset.css` (원본 reset + 폰트 교체) | 완료 |
| 공통 | `styles/style.css` (원본 이식 + 린트 정리) | 완료 |
| 공통 | `styles/theme.css` 토큰화 + `style.css` 변수 치환 | 완료 |
| 공통 | `standard-template-data.json` 검수용 시딩 | 완료 |
| 공통 | `images/` placeholder 스킨 색 적용 | 완료 |
| 공통 | `common/header.html` + `common/footer.html` + 매퍼 | 완료 |
| 공통 | `js/common.js` (원본 `custom.js` UI 동작) | 완료 |
| 페이지 | `index.html` — 원본 `index.html` | 완료 |
| 페이지 | `main.html` — 원본 `about.html` + `view.html` **합본** | 완료 |
| 페이지 | `layout-map.html` — 원본 `room.html` 목록 | 완료 |
| 페이지 | `room.html` — 원본 `room.html?room_id=` | 완료 |
| 페이지 | `facility.html` — 원본 `special1~9.html` | 완료 |
| 페이지 | `reservation.html` — 원본 `reservation.html` | 완료 |
| 페이지 | `nearby-attractions.html` — 원본 `travel.html` | 완료 |
| 페이지 | `directions.html` — 원본 `traffic.html` | 완료 |
| 페이지 | `404.html` — 원본에 없음, 스킨 맞춤 제작 | 완료 |

### 남은 공정 (순서 고정)

1. ~~**매핑 완료** — 전 페이지 `data-*` 배선 + 스모크 통과~~ **완료**
2. ~~**`styles/theme.css` 지정 → CSS 변수 치환**~~ **완료** (아래 「theme.css 토큰화」 참고) — 색·폰트·간격 토큰을 확정하고
   `style.css` 의 리터럴을 `var(--…)` 로 바꾼다. **매핑이 다 끝난 뒤에 한다** —
   먼저 하면 이식 중 원본과 대조가 안 된다.
3. ~~**콘솔 정리 확인**~~ **완료** — 아래 「콘솔 정리」 참고.

(사용자 요청 2026-09-15)

### 확인용 시드 데이터

`standard-template-data.json` 에 **원본 리우네의 실제 값**을 채워 넣어
`localhost:8000` 에서 바로 눈으로 보고 검수한다. 규칙:

- ⚠️ **JSON 구조는 절대 바꾸지 않는다.** 키를 늘리거나 줄이거나 중첩을 바꾸지 않는다.
  값만 채운다 — 백오피스가 내려주는 형태를 그대로 유지해야 한다.
- ⚠️ **원본에 없는 값을 임의로 채우지 않는다.** 검수용 시드는 「원본이 실제로 보여주는 값」이라야
  의미가 있다. 그럴듯한 값을 지어 넣으면 원본과 대조가 불가능해지고, 나중에 어디가 진짜이고
  어디가 추측인지 구분할 수 없게 된다. 원본에 근거가 없으면 **스키마 기본값(빈 값 / 0)으로 둔다** —
  그러면 placeholder 나 미노출 처리가 뜨므로 「데이터가 없는 상태」가 화면에 정직하게 드러난다.

  실제로 걸렸던 것들 (2026-09-15 전수 감사):

  | 값 | 잘못 | 바로잡음 |
  | --- | --- | --- |
  | `latitude` / `longitude` | 임의 좌표를 넣었다 | **원본에 좌표가 없다** — 다음 지도 위젯 `key` 만 있다. `0` 으로 되돌렸고 지도는 placeholder 로 뜬다 |
  | `checkInOutInfo` | 문장을 새로 썼다 | 원본 이용안내 문구 그대로 |
  | `province` | `경상북도` | 원본 표기는 137회 전부 `경북` |
  | `services` | 항목을 요약·추가했다 | 원문 그대로, 없는 항목 제거 |
  | 히어로 배경 4개 | 보기 좋은 사진을 골랐다 | 원본이 실제로 쓰는 파일로 교체 |

  ⚠️ 이미지는 **원본에 실재하는 파일 경로만** 쓴다(전수 대조로 확인). 비슷한 사진으로 바꾸지 않는다.
- ⚠️ **`customFields` 가 최상위 `property` 보다 1순위다.** 실수하기 쉽다 —
  `getPropertyName()` 은 `customFields.property.name` 을 먼저 보고 **거기에 값이 있으면
  최상위 `property.name` 을 아예 읽지 않는다.** 최상위만 채우면 화면에는
  플레이스홀더(`숙소명`)가 그대로 남는다. 두 곳을 같이 채워야 한다.
  (`getPropertyNameEn()` 도 `customFields.property` 의 `propertyNameEn` 계열을 먼저 본다.)
- ⚠️ **`roomtypes[].images[]` 에는 `category` 가 필요하다.** `getRoomtypeImages()` 가
  `img.category` 로 거르기 때문에, 없으면 **한 장도 통과하지 못해 객실 사진이 전부 빈다.**
  값은 `roomtype_thumbnail` / `roomtype_interior` / `roomtype_exterior` 다.
  (반대로 `property.images[0].*` 와 `facilities[].images[]` 는 `isSelected` 만 본다 —
  거기에는 `category` 를 넣지 않는다.)
- ⚠️ **`customFields.pages.<page>` 의 값이 1순위다.** 각 페이지 블록
  (`hero` / `essence` / `gallery` / `signature` / `closing` / `about` / `notice` …)의
  영역에 맞게 넣는다. `property` 쪽은 그 다음이다.
- **동영상 — 있으면 노출, 없으면 미노출.** 리우네 · pine 에는 영상이 없지만 같은 스킨의
  vicenahouse.com 이 히어로 **위**에 `.vimeoWrap > <video autoplay muted>` 밴드를 둔다(KIDS1 · F 와 같은 구조).
  `index.signature.videos[0]` + `mediaType === 'video'` 일 때만 `.vimeoWrap` 을 연다 — 아래 index 절 참고.
  시드 데이터는 영상 없음(`mediaType: "image"` / `videos: []`) 그대로 둔다.
  (2026-09-15 「일단 빼고 진행」 → 2026-10-12 vicenahouse 에서 발견되어 추가)

(사용자 요청 2026-09-15)

---

## 원본 페이지 → 템플릿 파일명

| 원본 (리우네.kr) | 템플릿 | 데이터 소스 |
| --- | --- | --- |
| `index.html` | `index.html` | `pages.index.sections[0]` |
| `about.html` | `main.html` | `pages.main.sections[0]` |
| `view.html` (외경보기) | `main.html` **에 흡수** | `property.images[0].exterior` |
| `room.html` 목록 | `layout-map.html` | `pages.layoutMap.sections[0]` |
| `room.html?room_id=` | `room.html?room_id=` | `pages.room[]` + `roomtypes[]` + `rooms[]` |
| `special1~9.html` | `facility.html?id=` | `property.facilities[]` |
| `reservation.html` | `reservation.html` | `pages.reservation.sections[0]` + `property` |
| `travel.html` | `nearby-attractions.html` | `pages.nearbyAttractions.sections[0]` |
| `traffic.html` | `directions.html` | `pages.directions.sections[0]` + `property` |
| — | `404.html` | 공통본 |

원본 메뉴는 `ABOUT / ROOMS / SPECIAL / RESERVE / TRAVEL / LOCATION` 6개다.
원본 객실 id 참고 — 리우네 `31782~31787`(6실) / pine 은 별도. 원본 시설 — 리우네 9개 / pine 8개.

⚠️ **원본 `special*.html` 은 시설마다 한 장씩 있는 상세 페이지다.**
그래서 `facility.html?id=` 상세 구조가 원본과 그대로 맞는다.

⚠️ **서브 히어로가 두 종류다.**
`.sub_wide_visual`(배경 한 장 + `.visual_txt h2` 영문 페이지명) — about / room 목록 / travel /
traffic / reservation / special. `.sub_visual.visual`(Swiper 슬라이더) — view / room 상세.

---

## 공통 — 헤더 / 푸터

`common/header.html` · `common/footer.html` 을 `js/header-footer-loader.js` 가 `#header-wrap` /
`#footer-wrap` 에 주입하고, 주입이 끝나면 `headerFooterLoaded` 이벤트로 `header-footer-mapper.js` 가 돈다.

### ⚠️ 헤더가 스크롤 반전형이다 — KIDS1 과 정반대

`custom.js` 기준:

```
최상단      #header.on   → background:transparent, 로고 logo_on, 메뉴 글씨 #fff
스크롤 후   #header      → background:#fff,        로고 logo,    메뉴 글씨 기본색
1024px 미만 → 항상 on 제거 (resize / load 시 header_on() 이 강제)
```

KIDS1 정의서의 "헤더는 반투명 고정이다 — scroll 핸들러를 만들지 말 것" 은 **이 스킨에 해당하지 않는다.**
`$(window).scroll` 에서 `scrollTop() > 0` 으로 `.on` 을 토글해야 한다.

⚠️ **PC 대메뉴가 두 벌로 갈린다 — 로고가 그 사이 가운데에 뜬다.**

```
.hd_inner
  .logo                      left:50% + translate(-50%,-50%) 절대배치 (가운데)
  .hd_lnb
    ul.hd_lnb01  float:left   → ABOUT   ROOMS   SPECIAL
    ul.hd_lnb02  float:right  → RESERVE TRAVEL  LOCATION
  .hd_gnb                     예약 버튼 2장 + 햄버거 (우측 절대배치)
```

한 벌(`ul` 하나)로 합치면 가운데 절대배치된 로고가 메뉴를 덮어 레이아웃이 깨진다.
`.hd_lnb:after {clear:both}` 가 두 float 를 받친다.
⚠️ 동적 슬롯(`data-rooms-submenu` / `data-special-submenu`)은 **전부 `hd_lnb01` 쪽**에 있다.

⚠️ **`.depth_box` 는 항목별로 열린다.** `#header .depth1` 에 `mouseover` → 그 항목만 `.on`,
`#header` 에서 `mouseout` → 전부 해제. `.on .depth_box{visibility:visible;opacity:1}` 로
**클래스 방식**이다. (KIDS1 은 전체를 한꺼번에 `fadeIn` 하는 방식이라 서로 다르다.)

⚠️ **`.header.on` 일 때 `.depth_box` 의 `top` 이 `116px` 로 고정이다** — 투명 헤더가 더 높기 때문이다.

| `data-*` | 소스 | 대상 |
| --- | --- | --- |
| `data-logo-image` | `homepage.images[0].logo[isSelected].url` | `.header .logo img` (원본 2장 → 1장) |
| `data-property-name-en` | `customFields.property.nameEn` | 로고 텍스트 폴백 |
| `data-property-name` | `property.name` | 로고 부제 폴백 |
| `data-booking-link` | `property.realtimeBookingId` | RESERVE 대메뉴 / `.hd_gnb .btn_reserve` ×2 |
| `data-rooms-submenu` | `customFields.roomtypes[]` | ROOMS 서브 (PC `.depth_box` + aside `.depth_list` 동시) |
| `data-special-submenu` | `property.facilities[].name` | SPECIAL 서브 |
| `data-special-menu` | `property.facilities[].length` | 시설 0개면 SPECIAL 대메뉴째 숨김 |
| `data-travel-menu` | `pages.nearbyAttractions.sections[0].enabled` | TRAVEL 대메뉴 표시/숨김 |
| `data-menu-id="layout-map"` | `pages.layoutMap.sections[0].enabled` | ROOMS 「미리보기」 항목 표시/숨김 |
| `data-rooms-link` | `pages.layoutMap.sections[0].enabled` | 대메뉴 ROOMS 이동처 — 켜짐 → `layout-map.html` / 꺼짐 → 첫 객실 상세(헤더 객실 메뉴 첫 항목) |
| `data-homepage-socialLinks-blog` | `homepage.socialLinks.blog` | `.hd_gnb` 네이버 버튼 (없으면 숨김) |
| `data-homepage-socialLinks-instagram` | `homepage.socialLinks.instagram` | `.hd_gnb` 인스타그램 버튼 (없으면 숨김) |

⚠️ **PC 와 모바일이 같은 `data-*` 를 쓴다.** 매퍼가 `querySelectorAll` 로 돌므로 접미 변형이 필요 없다.
⚠️ **`.hd_gnb` 예약 버튼도 2장 겹침이다**(`reserve.png` / `reserve_on.png`) — 로고와 같은 반전 방식.
링크는 둘 다 `realtimeBookingId` 하나다.

**네이버·인스타그램 버튼 (`homepage.socialLinks`)** — 원본(리우네/pinetreekids) 헤더에는 없어서 템플릿 구조 기준으로 뒀다.

- 네이버 N 로고 ↔ `socialLinks.blog`(어드민 blog 칸에 네이버 플레이스 주소), 인스타 ↔ `socialLinks.instagram`.
  값이 있을 때만 `href`(+`target=_blank rel=noopener`)를 넣고 노출, `null`·빈 문자열·공백·키 없음 → 숨김.
  마크업은 `style="display: none"` 으로 시작한다(깜빡임 방지).
- `mapSocialLinks()` 는 `facebook / instagram / blog / youtube` 4종을 처리한다(KIDS2 마크업은 blog·instagram 둘).
  헤더 버튼이 하나라도 보이면 루트에 `data-social="on"`, 아니면 `"off"` — 아래 메뉴 보정 CSS 의 기준이다
  (`:has()` 는 쓰지 않는다).
- 위치·크기: PC·모바일 공통 `.hd_gnb` 맨 앞, 예약 아이콘(≤640 은 햄버거) 왼쪽에 [N][인스타].
  >1200 28px(사이 10px) / ≤1200·모바일 26px(사이 8px). 인스타 로고(122×126)는 높이만 고정하고 폭은 비율대로.
  aside 에는 두지 않는다(320px 에서도 헤더에 자리가 남는다).
- ⚠️ `.header .hd_gnb a{display:none}` 이 모든 a 를 숨기므로 `a.btn_sns` 셀렉터로 더 세게 연다.
- ⚠️ **PC 메뉴 보정 필수** — `.hd_gnb` 가 absolute(`right:-25px`)라 버튼만큼 왼쪽으로 자라 LOCATION 위에 겹친다.
  `data-social="on"` 일 때 `.hd_lnb02`(RESERVE·TRAVEL·LOCATION)에 `margin-right` 82px(>1200) / 72px(≤1200) 를 주고,
  1200px 이하는 메뉴 좌우 여백을 `1.94em → 1.4em` 로 줄여 가운데 로고 자리를 되돌린다(220px 넓은 로고도 1024px 에서 겹치지 않음).
  두 보정 모두 `.header *` 의 `transition: all` 이 여백을 움직이지 않게 `transition-property` 를 색(+line-height) 으로 한정했다.
- 스크롤 반전(투명 ↔ 흰 바탕)과 무관하게 같은 이미지다 — 두 로고 모두 불투명 색 사각형이라 양쪽에서 보인다.
- 어드민 프리뷰 `section_update` 의 `section === 'socialLinks'` 는 `pages[page].sections[0]` 이 아니라
  `homepage.socialLinks` 에 반영하고 헤더 버튼만 다시 매핑한다.

### 푸터

| `data-*` | 소스 | 대상 |
| --- | --- | --- |
| `data-footer-phone-link` / `data-footer-phone` | `property.contactPhone[]` | `.tel p` (`T.` 접두) |
| `data-footer-representative` | `businessInfo.representativeName` | `.info p` 1행 |
| `data-footer-business-number` | `businessInfo.businessNumber` | `.info p` 2행 |
| `data-footer-address` | `property.address` → `businessInfo.businessAddress` | `.info p` 3행 |
| `data-logo-image` | `homepage.images[0].logo` | `.ft_logo img` |
| `data-footer-property-name` | `property.name` | `.ft_logo p` |
| `data-ybs-button` / `data-ybs-wrap` | `property.ybsId` | 야놀자 YBS (없으면 `<p>` 째 숨김) |
| `data-consult-button` / `data-consult-wrap` | `property.tripPropertyId` + `partnerType` | `#talk_custom_button` |
| `data-booking-link` | `property.realtimeBookingId` | `.ft_btn_reserve`(모바일 전용 알약) |

⚠️ **원본 푸터는 전부 평문이다** — `<p>T.070-…</p>` · `<p>대표자 : 이미영</p>`.
매퍼가 값을 꽂으려면 `<a>` / `<span>` 슬롯이 필요한데, `reset.css` 의 전역 리셋이
`a` 와 `span` 에 `color:#333` + `font-size:16px` 를 **명시적으로** 박아 상속이 끊긴다.
슬롯만 검게 나오거나(전화번호) 크기가 갈린다(`T.` 는 `<a>` 35px / 번호는 `<span>` 16px).
`.footer_wrap` 슬롯 전체에 `font: inherit; color: inherit` 를 준다.
`.info p` 는 데스크톱이 16px 라 안 드러나지만 1280px 이하에서 14px 로 줄면 같은 증상이 난다.
⚠️ `T.` 접두는 원본 마크업에 박혀 있다. prettier 가 `T.` 와 `<span>` 사이에 줄바꿈을 넣으면
공백으로 렌더되므로 `<!-- prettier-ignore -->` 를 붙인다.

⚠️ `ybsId` / `tripPropertyId` 는 **URL 쿼리에 그대로 붙는 값**이라 `^[A-Za-z0-9_-]+$` 토큰 형태만
통과시킨다. `if (!ybsId)` 만으로는 막히지 않는다 — `"YBS ID"` 같은 안내 문구도 truthy 라
`?ypIdx=YBS ID` 가 만들어진다. 빈 문자열 / 플레이스홀더 / `null` 셋 다 `<p>` 째 숨긴다.

⚠️ **예약하기와 상담하기의 아이콘이 다르다 — 원본은 파일명이 둘 다 `talk.png` 다.**
출처가 갈린다:

| 버튼 | 원본 출처 | 색 |
| --- | --- | --- |
| 예약하기 `.ft_btn_reserve` | 사이트 로컬 `/assets/images/common/talk.png` | 빨강 (232,92,92) |
| 상담하기 `#talk_custom_button` | 외부 `bookingplay.co.kr/static/.../talk.png` | 파랑 (120,192,247) |

같은 이미지를 쓰면 총판A 업체의 모바일에서 **예약 버튼이 두 개 뜬 것처럼 보인다.**
템플릿은 상담 아이콘을 `images/common/consult.png` 로 따로 저장했다(PET 과 같은 이름).

**상담하기 노출 조건** — `partnerType === 'distributor_a'`(총판A) **이고** `tripPropertyId` 가 있을 때.
`.ft_btn_reserve` 는 파트너 타입과 무관하고 `.for_m` 이라 **모바일에서만** 뜬다.
상담하기 노출이 런타임에 갈리므로 `mapConsult` 가 `<html data-consult="on|off">` 를 찍고
CSS 가 그 값으로 `.ft_btn_reserve` 의 `bottom` 두 수치를 재현한다.

⚠️ **푸터 「실시간 달력」 알약은 싣지 않는다.** 두 원본 모두 달지 않는다.

---

## index.html

원본 섹션은 **5개**이고 `pages.index` 블록도 **5개**다. 1:1 로 떨어진다.

| 원본 섹션 | 블록 | `data-*` |
| --- | --- | --- |
| `.vimeoWrap` 인트로 영상 (있는 숙소만) | `signature.videos[0]` (`mediaType==='video'`) | `data-index-hero-video-wrap` / `-video` |
| `.main_visual` 히어로 슬라이더 | `hero` | `data-index-hero-slides` |
| `.main_room` 객실 미리보기 | `signature` (문구) + `customFields.roomtypes[]` (카드) | `data-index-room-title` / `-description` / `-list` |
| `.main_special` 시설 슬라이더 | `closing` (문구) + `property.facilities[]` (카드) | `data-index-special-section` / `-title` / `-description` / `-list` |
| `.main_bnr` 4타일 내비 | `essence` | `data-index-bnr-title` / `-description` / `-list` |
| `.main_fixed` 패럴랙스 밴드 | `gallery` | `data-index-fixed-section` / `-caption` / `-bg` |

⚠️ **index 히어로에는 문구 자리가 없다.** `.main_visual` 은 슬라이드 + 화살표 + `fraction` 페이징뿐이고
`.visual_txt` 가 없다(그건 서브 히어로 전용이다). `hero.title` / `hero.description` 은
**index 에서 쓰이지 않는다** — 원본 그대로다.

### `.vimeoWrap` — 인트로 영상 밴드

vicenahouse 만 있다(163MB mp4 를 `autoplay muted playsinline` 으로 건다). `.vimeoWrap` 에는 CSS 규칙이 없어
`<video width="100%">` 가 그대로 흐르는 밴드다.

⚠️ **히어로가 아니라 `signature` 블록이다.** signature 의 문구는 `.main_room` 이 쓰고(사진은 없다)
영상만 여기로 온다 — KIDS1 · F 와 같은 규약이다.
⚠️ `mediaType` 이 `'video'` 가 아니면 `videos[]` 에 값이 남아 있어도 숨긴다(image/video 택일).
⚠️ 마크업은 `style="display: none"` 으로 시작한다 — 영상 없는 숙소에서 빈 플레이어가 깜빡이지 않게.

### `.main_visual`

`Swiper` — `autoplay 1500ms` / `speed 1500` / `loop` / `pagination type:"fraction"` /
좌우 화살표는 `ico_visual_prev.png` · `ico_visual_next.png` 인라인 배경.
슬라이드는 `<div class="swiper-slide" style="background:url(…)">` — **`<img>` 가 아니다.**

### `.main_room`

`Swiper` — `slidesPerView 3` / `breakpoints 280:1, 640:2, 861:3` / `loop` / `initialSlide:1`.

```
.swiper-slide > .box > a.link          (카드 전체 덮개)
                     + .img_box         (배경 그 자체 — 안쪽 div 가 없다)
                     + .txt_box > h4 + p
                     + .ico > img       (ico_room_hover.png — hover 시 위로 뜬다)
```

⚠️ `h4` = 객실명 / `p` = 구조(`roomtype.description`). `.img_box` 는 `padding-bottom:74%`
비율 박스다 — 높이를 주면 안 된다.

⚠️ **장식은 `.main_room` 안쪽의 `.bg_wrap > .ico_wrap` 이다.** 풍선 2개(`ico01`/`ico02`)가
여기 붙는다. `.bg_wrap` 은 `position:absolute; width/height:100%; z-index:-1` 로
`.main_room`(`position:relative`)을 꽉 채우는 **기준 박스**다.
이걸 빼거나 `.ico_wrap` 을 `.main_room` 밖에 두면 `.ico`(`position:absolute`)가
엉뚱한 조상을 기준으로 잡아 **히어로 영역으로 올라간다.**
(`.main_room` 의 `.bg_wrap` 에는 `.bg` 배경이 없다 — 풍선만 띄운다.
 `.main_bnr` 쪽 `.bg_wrap` 에는 `.bg` + `.for_m` 배경이 함께 들어간다.)

### `.main_special`

`Swiper` — `slidesPerView 1` / `loop` / `initialSlide:1`.
슬라이드는 **이미지와 링크뿐**이고, 시설명은 `data-name` 속성으로 들고 있다가
`slideChange` 가 `.title_box h4` 에 써넣는다.

```
.swiper-slide[data-name="시설명"] > .img_box > a.link
```

⚠️ **매퍼가 `data-name` 을 반드시 채워야 한다.** 비우면 슬라이드를 넘길 때 제목이 빈칸이 된다.
⚠️ 원본 핸들러는 `$('.main_special .swiper-slide').eq(this.realIndex + 1)` 이다 —
`loop:true` 가 만든 **DOM 복제 슬라이드**(앞에 1장)를 건너뛰려는 +1 보정이다.
템플릿은 Swiper 8 의 `slides[activeIndex].dataset.name` 으로 읽어 이 보정을 없앤다.
(원본 방식은 슬라이드 수가 바뀌면 어긋난다 — 백오피스 시설 개수가 가변이므로 그대로 둘 수 없다.)
⚠️ 초기 `h4` 는 첫 슬라이드의 `data-name` 으로 채운다. 원본의 하드코딩 `프라이빗풀` 은 버린다.

⚠️ **슬라이드 사진은 원본이 고른 컷이다**(리우네 야외수영장 = 3번째 사진 등, 시설 사진 첫 장이 아니다).
크롤러가 시설 사진 **사본**에 `special_card:N`(N = 슬라이드 칸) 마커를 남긴다 →
마커가 있는 시설만 N 순으로 깔고 사진은 그 마커 사본을 쓴다. 마커가 하나도 없으면(업주 직접 입력)
종전대로 전 시설 + 첫 장. (vicenahouse 는 메뉴에서 뺀 「카페」가 원본 슬라이드에만 남아 있다 —
크롤러가 메뉴 기준으로 시설을 모으므로 그 칸은 빠진다.)

### `.main_bnr` — 4타일 내비

고정 4칸이고 **링크 대상이 전부 고정 페이지**다. 타일 사진에 백오피스 슬롯이 없다.

| 칸 | 문구 | 링크 | 사진 |
| --- | --- | --- | --- |
| 1 | `About` / 펜션소개 | `main.html` | `essence.images[0]` |
| 2 | `Reservation` / 이용안내 | `reservation.html` | `essence.images[1]` |
| 3 | `Location` / 오시는길 | `directions.html` | `essence.images[2]` |
| 4 | `Landscape` / 외경보기 | `main.html` (view 합본) | `essence.images[3]` |

⚠️ **CSS 는 6칸까지 받는다** — `nth-of-type` 으로 `58.5%` / `39.8%` 를 번갈아 주는
비대칭 모자이크다. 4칸이면 2×2 로 떨어진다. 칸 수를 늘리면 폭 규칙이 깨지므로 **4 고정**이다.
⚠️ 타일은 hover 해야 `:before`(막) · `:after`(점선) · `.txt_box` 가 뜬다. 평소엔 사진만 보인다.
⚠️ **서브 페이지의 `.main_bnr` 은 링크도 `.txt_box` 도 없는 사진 모자이크다** — 아래 각 페이지 참고.

### `.main_fixed` — 패럴랙스 밴드

`background-attachment:fixed` 배경 1장 + `strong` 1줄 + 예약 버튼.
원본 문구가 `Happy Family Vacation in {영문 숙소명}` 이라 `property.nameEn` 에서 유도한다.
배경은 `gallery.images[0]` → `property.images[0].exterior` → `thumbnail` 순으로 채운다.

---

## main.html (원본 `about.html` + `view.html`)

원본 두 페이지는 **골격이 한 글자도 다르지 않다** — `.about_bnr` + `.main_bnr` + `.bg_wrap`.
문구와 사진만 다르다. 그래서 골격 한 벌에 본문을 이어붙인다.

```
템플릿 main.html
.sub_visual.visual          슬라이더 (원본 view.html 과 같은 클래스)
  .visual_txt > h2 "About"  문구는 원본 about.html 것 (정적)
.sub_cont
  [data-main-about-blocks]  about[] 길이만큼 .about_bnr 복제
  .main_bnr                 제목 + 부제 + 사진 그리드 (1~4칸)
  .bg_wrap                  장식
```

- **서브 탭(`펜션소개 | 외경보기`)을 삭제했다.** 한 장으로 합치면 자기 자신 둘로 갈린다.
  헤더 ABOUT 서브메뉴에서도 「외경보기」를 뺐다.

### 매핑

| 구간 | 소스 | `data-*` |
| --- | --- | --- |
| 히어로 슬라이더 | `hero.images` **전부** | `data-main-hero-slides` |
| 히어로 문구 | 원본 about.html 의 `About` (정적) | — |
| 소개 블록 ×N | `about[]` **길이만큼 복제** | `data-main-about-blocks` |
| 사진 그리드 | `hero.title` / `hero.description` / `main_bnr:N` 마커 → `hero.images` **앞 4장** | `data-main-bnr-section` / `-title` / `-description` / `-list` |

⚠️ **`hero` 블록 하나를 슬라이더와 사진 그리드가 같이 쓴다.** 원본도 그렇다 —
view.html 히어로가 외경 전체를 돌고 아래 `.main_bnr` 이 그중 일부를 다시 쓴다.
같은 사진이 두 번 보이는 것은 **의도된 동작**이다. (사용자 판단 2026-09-15)

⚠️ **그리드 4칸은 원본 view.html 이 고른 컷이다**(리우네 view 1·4·3·7 — 슬라이더 앞 4장이 아니다).
크롤러가 `property_exterior` **사본**에 `main_bnr:N` 마커를 남긴다 → 1순위. 마커 사본은 외경 목록에서 빠진다.
⚠️ 원본 about.html 의 `.main_bnr`(객실·시설 사진이 섞인 4칸)은 합본에 자리가 없어 싣지 않는다.

⚠️ 슬라이더 이미지 폴백 순서는 `hero.images` → `property.images[0].exterior` → `thumbnail` 이다.
업주가 백오피스 hero 슬롯으로 히어로 사진을 직접 고를 수 있어야 하므로 **hero 가 1순위**다.

⚠️ **히어로 높이는 `.visual` 체인을 탄다** — 100vh → 800 → 750 → 700 → 500 → 280px.
`.sub_wide_visual`(배경 한 장짜리 500px 고정, 다른 서브 페이지용)을 같이 걸면 그 체인이
덮여 히어로가 낮아진다. LANDSCAPE 슬라이더는 원본대로 풀높이다.
⚠️ `.visual_txt` 규격은 원본이 `.sub_wide_visual` 에만 걸어 놨다. 합본은 슬라이더 위에
문구가 올라가야 하므로 `styles/style.css` 의 해당 셀렉터 **10개에 `.sub_visual` 을 함께
매칭**시켰다(값은 원본 그대로 — 반응형 60→60→50→40→30px 유지).
⚠️ 원본 view.html 은 prev 화살표 배경이 `url()` 로 **비어 있다**(깨진 것).
템플릿은 `ico_visual_prev.png` 를 채운다.

### `.about_bnr` 반복 블록

블록 하나 = 큰 사진 1장(우측) + 영문 숙소명 + 제목 + 본문 + 예약 버튼(좌측).

| 자리 | 소스 |
| --- | --- |
| `.img_box` | `about[i].images[0]` |
| 블록 아래 사진 4칸 `.main_bnr.main_bnr_about` | `about[i].images[1~4]` — 원본 about.html `.main_bnr`. 2장째가 없으면 칸을 만들지 않는다 |
| `.txt_box h4` | `property.nameEn` (Dancing Script) |
| `.txt_box h3` | `about[i].title` |
| `.txt_box p` | `about[i].description` (`\n` → `<br>`) |
| `.btn_wrap .btn_reserve` | `property.realtimeBookingId` |

⚠️ **`.about_bnr` 은 `display:flex; flex-direction:row-reverse` 다.** DOM 에서 `.img_box` 가
먼저 와도 화면에서는 **오른쪽**에 놓인다. 순서를 바꾸면 좌우가 뒤집힌다.

⚠️ **제목이 두 톤이다.** 원본은 `우리 가족만을 위한 <br><strong>특별한 여행</strong>` 처럼
앞줄이 흐린 `#bd9c8c`, `<strong>` 이 브랜드색 `#e59872` + 굵게다.
백오피스는 줄바꿈이 섞인 한 덩어리 문자열로 내려주므로 **첫 줄은 평문, 나머지 줄은
`<strong>`** 으로 나눠 두 톤을 재현한다. 한 줄뿐이면 `<strong>` 을 만들지 않는다.

⚠️ 제목·본문·사진이 **전부 빈 블록은 건너뛴다** — `padding-top:100px` 짜리 빈 띠가 남는다.
⚠️ `getBookingUrl()` 은 값이 없을 때 빈 문자열이 아니라 **`'#!'`** 를 돌려준다. truthy 라
`if (url)` 만으로는 걸러지지 않아 테두리만 남은 빈 버튼이 생긴다.

### 사진 그리드 칸 수

원본 `.main_bnr ul li` 는 `nth-of-type` 으로 폭을 번갈아 준다 —
1·4·5번째 58.5% / 2·3·6번째 39.8% / 짝수번째 `margin-left:1.667%` / 3번째부터 `margin-top`.

| 장수 | 줄 계산 | |
| --- | --- | --- |
| 1장 | 58.5% | ✗ 오른쪽 40% 가 빈다 |
| 2장 | 58.5 + 39.8 + 1.667 = 100% | ✓ |
| 3장 | 1행 100% / 2행 39.8% | ✗ 2행 오른쪽 60% 가 빈다 |
| 4장 | 1행 100% / 2행 39.8 + 58.5 + 1.667 = 100% | ✓ |

원본은 항상 4장이라 드러나지 않던 자리다. 백오피스는 장수가 가변이므로 매퍼가
`ul[data-cols]` 를 찍고 **1장·3장만** 템플릿 추가분 CSS 가 보정한다.
2장·4장은 원본 규칙 그대로 둔다 — 건드리면 비대칭 모자이크가 깨진다.
5장 이상은 **앞 4장에서 끊는다**(5번째가 58.5% 라 3행에 혼자 남는다).

⚠️ **서브 페이지의 `.main_bnr` 은 index 와 다르다** — 링크도 `.txt_box` 도 `.bnr_bg` 도 없는
사진 모자이크다.
⚠️ 사진이 한 장도 없으면 섹션째 숨긴다 — 위아래 여백이 240px/340px 이라 빈 채로 두면
제목만 뜬 거대한 빈 띠가 된다.

---

## layout-map.html (원본 `room.html` 목록)

```
.sub_wide_visual          배경 한 장(500px) + `.visual_txt h2 "rooms"` (정적)
.sub_cont
  .sub_cate_wrap          객실 탭 — 첫 칸 「미리보기」 활성
  .main_room              제목 + 카드 슬라이더
    .bg_wrap > .ico_wrap  풍선 장식 ico01·ico02
  .wide_img               배치도 — "Layout" + "{숙소명} 배치도" + <img>
  .bg_wrap                장식 ico03~06
```

| 구간 | 소스 | `data-*` |
| --- | --- | --- |
| 히어로 배경 | `layoutMap.hero.images[0]` → 첫 객실 썸네일 → `property` 대표 | `data-layout-hero` |
| 객실 탭 | `customFields.roomtypes[]` | `data-room-tabs` |
| 카드 문구 | `layoutMap.about.title` / `.description` | `data-layout-room-title` / `-description` |
| 카드 | `customFields.roomtypes[]` (공용 렌더러) | `data-layout-room-list` |
| 배치도 | `layoutMap.about.images[0]` | `data-layout-map-image` |

⚠️ 카드 마크업은 index `.main_room` 과 **완전히 같다** — `renderRoomSlides` 공용 렌더러 하나를 쓴다.
⚠️ **장식은 `.main_room` 안쪽의 `.bg_wrap > .ico_wrap`** 이다(index 와 같은 함정).
밖에 두면 `.ico`(`position:absolute`)가 엉뚱한 조상에 붙는다. 객실 **상세**에는 이 풍선이 없다.

### 배치도 (`.wide_img`)

⚠️ **여기 `.wide_img` 는 객실 상세의 것과 다르다.** 상세는 `.main_bnr` 안이라
`padding-bottom:35.157%` 비율 박스 + 배경 이미지지만, 여기는 `.inner > <img>` 를
그대로 흘려보낸다. 배치도는 세로로 긴 도면일 수 있어 비율을 고정하면 잘린다.

⚠️ **그림이 없어도 구간을 숨기지 않는다.** 템플릿 규약대로 매핑 위치 안내용
placeholder 를 세운다 — 업주가 백오피스에서 넣을 자리를 알아야 한다.
`ImageHelpers.setImage` 를 쓰므로 URL 이 있는데 404/차단인 경우도 placeholder 로 떨어진다.
(객실 상세의 **평면도**는 반대로 없으면 구간째 숨긴다. 사용자 판단 2026-09-15)

⚠️ 배치도 이미지는 `layoutMap.about.images[0]` 이다 — 같은 블록의 `title`/`description` 은
위 `.main_room` 제목이 이미 쓰고 있어 이미지 슬롯만 비어 있었다.

---

## room.html (원본 `room.html?room_id=`)

```
.sub_visual.visual        슬라이더 (목록의 .sub_wide_visual 과 다르다)
.sub_cont
  .sub_cate_wrap          객실 탭 — 현재 객실 활성
  .table_wrap.inner       제목 + PC표 + 모바일표 + 집기품목 + 예약 버튼
  .main_bnr.inner
    .wide_img             가로 배너 1장
    .title_box            영문 숙소명 + "{숙소명}과 함께 하세요."
    ul.bnr_wrap           사진 그리드 (최대 6칸)
    .title_box            "Floor Plan" + "{숙소명}의 평면도 입니다." + .wide_img
  .bg_wrap                장식 ico03~06
```

**원본 11개 객실(리우네 6 + pine 5)을 전수 대조했다 — 구성이 한 곳도 예외 없이 같다.**
`.wide_img` 2개(가로 배너 + 평면도) / 그리드 6칸 / 평면도 전부 있음.

| 구간 | 소스 | `data-*` |
| --- | --- | --- |
| 히어로 슬라이더 | `roomtypes[].images` (평면도 · 마커 사본 제외, interior → thumbnail 순. 조각컷으로 쓰인 exterior 도 제외) | `data-room-hero-slides` |
| 객실 탭 | `customFields.roomtypes[]` | `data-room-tabs` |
| 제목 / 설명 | `roomtype.name` / `pages.room[].hero.description` | `data-room-title` / `-description` |
| PC 표 | `rooms[]` + `roomtype` | `data-room-table-pc` |
| 모바일 표 | 같은 값, **열 구성이 다르다** | `data-room-table-m` |
| 집기품목 | `roomtype.amenities` → `rooms[].amenities` | `data-room-amenities-pc` / `-m` |
| 가로 배너 | `roomtype_exterior` 첫 장 → (exterior 2장 미만이면) `room_wide` 마커 → 사진 첫 장 | `data-room-wide-image` |
| 사진 그리드 | `roomtype_exterior` 2~7번째 → `room_bnr:0~5` 마커 → 사진 2번째부터 최대 6장 | `data-room-bnr-list` |
| 평면도 | `roomtypes[].images[category='floorplan']` | `data-room-floorplan-section` / `-image` |

⚠️ **PC 표와 모바일 표는 열 구성이 다르다.**
PC 는 `객실명 / 기준 / 최대 / 유형 / 평형` 5열, 모바일은
`객실명(colspan 2) / 기준 / 최대 / 유형(colspan 2)` 으로 **평형이 빠진다.**
한 벌만 만들면 한쪽 표의 열이 어긋난다. 모바일 객실명은 원본이 `<span>` 으로 한 번 감싼다.

⚠️ **`toPyeong()` 은 m² → 평 변환이다**(`n / 3.305785`). `sizePyeong` 은 이미 평 단위라
그대로 넘기면 3.3 으로 또 나눠진다(45평 → 13.6평). 평 값이 있으면 변환 없이 쓰고,
없을 때만 `size`(m²)를 변환한다.

⚠️ **유형 문자열은 `roomStructures[0]` + `totalRoomCount` 에서 만들어진다**
(`formatRoomStructure`). 둘을 시딩하지 않으면 표에 `객실구조1/…` 플레이스홀더가 그대로 뜬다.
개수가 2 이상이면 라벨 뒤에 숫자를 붙인다 — `분리형/ 침대룸 거실 주방 화장실`.

⚠️ **가로 배너 + 그리드 6칸은 원본이 고른 컷이다**(객실 사진 순서와 무관 — 리우네 101호 그리드 4·5·15·6·16·12).
`pages.room[]` 사진은 어드민이 미러링하지 않으므로 크롤러가 조각컷을 **`roomtype_exterior`(백오피스 "컨셉 및 외경")**
에 [가로, 그리드 6] 순서로 담는다 → 1순위. exterior 가 2장 이상이면 조각컷으로 보고 히어로에서 뺀다.
그 전 임포트분(exterior 없음)은 `roomtype_interior` 사본의 `room_wide` / `room_bnr:N` 마커로 폴백한다
(마커 사본은 히어로 · 폴백 pool 에서 빠진다).

⚠️ **히어로는 interior 가 먼저다.** 원본 히어로는 객실 사진을 처음부터 돈다 —
목록 카드 컷(thumbnail)을 맨 앞에 세우면 첫 장이 달라진다(PET · KIDS1 과 같다).

⚠️ **평면도는 히어로·그리드에서 빼야 한다** — 도면이 객실 사진 사이에 섞이면 안 된다.
`getPhotoImages()` 가 `getRoomFloorplanImages()` 의 URL 을 걸러낸다.

⚠️ **`?room_id=` 가 없거나 못 찾으면 첫 객실로 떨어진다.** 원본은 그 경우 목록이 뜨지만
템플릿은 목록이 `layout-map.html` 로 분리돼 있어 빈 페이지가 되지 않게 한다.

⚠️ 원본 문구 `{숙소명}과 함께 하세요.` 는 **조사가 고정 「과」** 다. pine 은 받침 없는
「파인트리 키즈 풀빌라」에도 붙여 **「풀빌라과 함께」** 가 된다(오타).
템플릿은 `withJosa(name, '과/와')` 로 받침을 보고 고른다.

### 사진 그리드 칸 수 (최대 6)

`.main_bnr ul li` 의 `nth-of-type` 폭 규칙은 **6번째까지만** 정의돼 있다.
7번째부터는 폭 규칙이 없어 레이아웃이 무너지므로 `BNR_MAX = 6` 으로 끊는다.

| 장수 | 줄 계산 | |
| --- | --- | --- |
| 1장 | 100 | 보정 |
| 2장 | 58.5 + 39.8 | 원본 그대로 |
| 3장 | 58.5+39.8 / 100 | 3번째 보정 |
| 4장 | 58.5+39.8 / 39.8+58.5 | 원본 그대로 |
| 5장 | 58.5+39.8 / 39.8+58.5 / 100 | 5번째 보정 |
| 6장 | 58.5+39.8 / 39.8+58.5 / 58.5+39.8 | 원본 그대로 (원본 상태) |

보정은 **홀수 장수(1·3·5)에서 마지막 줄에 혼자 남는 칸**에만 건다.
짝수 장수는 원본의 비대칭 모자이크를 그대로 둔다 — 건드리면 원본 리듬이 깨진다.

---

## 객실 그룹 (`roomtypes[].groupName`)

⚠️ **백오피스가 아직 안 내려준다.** `groupName` 과 이미지 `category: 'floorplan'` 은
**앞으로 내려줄 예정**이라 미리 대응해 둔 것이다. (사용자 확인 2026-09-15)

`groupName` 이 하나라도 있으면 **그룹 모드**로 바뀐다(`hasRoomGroups`).

| 위치 | 그룹 없을 때 | 그룹 있을 때 |
| --- | --- | --- |
| 헤더 ROOMS 서브 | 객실 전체 | **그룹명** |
| 미리보기 카드 (index / layout-map) | 객실 전체 | **객실 전체** (그룹과 무관) |
| 헤더 링크 | 각 객실 상세 | **그룹의 첫 객실 상세** |
| 카드 링크 | 각 객실 상세 | **각 객실 상세** (자기 객실) |
| 상세 탭 | 객실 전체 | **그 그룹의 멤버만 전개** |

**그룹으로 접히는 곳은 헤더 ROOMS 메뉴와 객실 상세 탭뿐이다.**
Room Preview(미리보기) 카드는 그룹과 무관하게 **항상 전체 객실**을 깔고,
카드마다 자기 객실 상세로 연결한다 — 원본이 그렇다.

```
헤더 ROOMS 서브 →  스파동 | 프리미엄동 | 단독동                 (그룹 단위)
프리미엄동 클릭 →  미리보기 | *201호 | 202호 | 301호            (그룹 멤버 전개)
미리보기 카드   →  201호 | 202호 | 301호 | …                    (전체 객실, 그룹과 무관)
```

멤버가 1실인 그룹은 펼치지 않는다 — 항목이 하나뿐이라 그룹명 그대로가 낫다.
`groupName` 이 없는 객실은 그 객실 하나가 항목 하나다.

---

## facility.html (원본 `special1~9.html`)

원본은 시설마다 한 장씩 있는 상세 페이지다. 그래서 `facility.html?id=` 구조가 그대로 맞는다.
**리우네 9개 + pine 8개 = 17개 페이지를 전수 대조했고 구성이 한 곳도 다르지 않다.**

```
.sub_visual.visual        슬라이더 (객실 목록의 .sub_wide_visual 과 다르다)
.sub_cont
  .sub_cate_wrap          시설 탭 — 고정 첫 칸이 없다
  .table_wrap.inner
    .title_box            h4 "Special Point" + h3 한글명 + p 설명
    .special_cont         이용안내 (없으면 블록째 숨김)
    .btn_wrap             예약 버튼
  .main_bnr.inner
    .wide_img             가로 배너 1장
    .title_box            영문 숙소명 + "{숙소명}과 함께 하세요."
    ul.bnr_wrap           사진 2칸 고정
  .bg_wrap                장식 ico03~06
```

| 구간 | 소스 | `data-*` |
| --- | --- | --- |
| 히어로 슬라이더 | `facility.images` 전부 | `data-facility-hero-slides` |
| 시설 탭 | `property.facilities[]` | `data-facility-tabs` |
| 한글명 / 설명 | `facility.name` / `.description` | `data-facility-name` / `-description` |
| 이용안내 | `facility.usageGuide` | `data-facility-guide-wrap` / `-guide` |
| 가로 배너 | `special_wide` 마커 → `facility.images[0]` | `data-facility-wide-image` |
| 사진 그리드 | `special_gallery:0~1` 마커 → `facility.images[1..2]` | `data-facility-bnr-list` |

⚠️ **`h4` 는 고정 문구 `Special Point` 다.** 원본은 시설 영문명(`Swimming Pool`·`Lobby` 등)을
넣지만 **백오피스가 시설 영문명을 내려주지 않는다.** 시설마다 다른 값을 만들 수 없으므로
마크업에 정적으로 둔다(index `.main_special` 제목과 같은 문구다).
`facilities[].nameEn` 슬롯은 스키마에 있어도 빈 값으로 온다 — 시드에서도 비워 뒀다.
(사용자 판단 2026-09-15)

⚠️ **`h4` = 영문 라벨 / `h3` = 한글명 순서다.** index `.main_room` 카드(h4=객실명 / p=구조)와
순서가 **반대**다.

⚠️ **시설 탭은 「미리보기」 같은 고정 첫 칸이 없다.** 첫 시설이 곧 첫 칸이다.
그래서 `base-mapper.renderRoomTabs` 를 쓰지 않고 `facility-mapper` 가 직접 만든다.
객실 탭과 마찬가지로 Swiper 가 아닌 `display:inline-block` 평면 목록이다.

⚠️ **이용안내가 없으면 `.special_cont` 를 블록째 숨긴다.** 원본 `special9`(로비)도 값이 없어
이 블록을 **주석 처리**해 뒀다 — 빈 `<p>` 를 남기면 여백만 뜬다.

⚠️ **설명문은 `<br>` 로 줄이 나뉜다.** 백오피스는 `\n` 으로 내려주므로 `textContent` 로 넣으면
**줄바꿈이 통째로 사라진다**(한 줄로 눌린다). `setCopySlot(selector, value, true)` 로
`nl2br` 를 태운다(이스케이프까지 하므로 `innerHTML` 에 넣어도 안전).
⚠️ 원본 HTML 은 **소스 개행과 `<br>` 을 같이** 쓴다. 크롤링할 때 `<br>` → `\n` 으로 바꾼 뒤
`\s+` 로 공백을 정리하면 그 `\n` 까지 지워진다 — 가로 공백(`[ \t]+`)만 정리하고
연속 개행(`\n{2,}`)을 한 줄로 접어야 한다.

⚠️ **`?id=` 가 없거나 못 찾으면 첫 시설로 떨어진다.** 헤더 SPECIAL 대메뉴가
쿼리 없이 `facility.html` 로 가므로 필수다.

### 사진 칸 수 — **2칸 고정**

⚠️ **원본은 「배너 1장 + 그리드 2칸」 고정이다.** 시설마다 사진이 3~5장씩 있는데도 3장만 쓴다.
⚠️ **그 3장은 원본이 고른 컷이다**(리우네 야외수영장 배너 = 4번째, 그리드 = 1·3번째 — 앞 3장이 아니다).
크롤러가 시설 사진 **사본**에 `special_wide` / `special_gallery:N` 마커를 남긴다 → 1순위.
마커 사본(`special_wide` · `special_gallery` · `special_card`)은 히어로 슬라이드에서 빠진다.
⚠️ **크롤 결과에는 이용안내(`usageGuide`)가 없다.** 어드민 시설 모양(`{ name, description, images }`)에
자리가 없어 원본 `.special_cont` 를 설명 뒤에 빈 줄로 잇는다 — `.special_cont` 블록은 업주가
이용안내를 넣을 때만 선다.
2칸이면 `58.5% + 39.8% + margin 1.667% = 100%` 로 한 줄에 딱 떨어진다.
`BNR_MAX = 2` 로 원본 구성을 따른다. (사용자 판단 2026-09-15)

⚠️ **객실 상세는 6칸이다 — 규격이 다르다.** 같은 `.main_bnr` 클래스를 쓰지만 최대 칸 수가
갈린다. 헷갈리기 쉬운 자리다.
⚠️ 사진이 2장뿐이면 그리드가 1칸이 되어 오른쪽 40% 가 빈다. 원본에는 없던 상황이지만
백오피스 사진 수는 통제할 수 없으므로 `ul[data-cols]` 보정을 남겨 둔다.

---

## reservation.html (원본 `reservation.html`)

```
.sub_wide_visual          배경 한 장 + `.visual_txt h2 "reserve"` (정적)
.sub_cont
  .sub_cate_wrap          [예약하기(외부)] | [이용안내].on
  .info_box.inner         dt.title_box(Information / 예약정보) + dd(본문)
  .bg_wrap                장식 ico03~06
```

| 구간 | 소스 | `data-*` |
| --- | --- | --- |
| 히어로 배경 | `reservation.hero.images[0]` → `property` 대표 | `data-reservation-hero` |
| 제목 / 부제 | `reservation.about.title` / `.description` | `data-reservation-title` / `-subtitle` |
| 본문 | `property.usageGuide` → `reservationGuide` → `checkInOutInfo` | `data-reservation-guide` |
| 서브 탭 첫 칸 | `property.realtimeBookingId` | `data-booking-wrap` / `data-booking-link` |

⚠️ **서브 탭 첫 칸이 외부 예약 링크다**(`target="_blank"`). 현재 페이지 탭은 **둘째 칸**이다.
예약 URL 이 없으면 그 `<li>` 째 숨긴다 — 링크만 죽이면 눌리지 않는 탭이 남는다.

⚠️ **`<dl>` 이 아니라 `<div class="info_box">` 안에 `<dt>` / `<dd>` 가 바로 들어간다.**
원본 그대로다. 문법상 어긋나지만 CSS 가 그 구조를 잡고 있어 고치면 레이아웃이 깨진다.

⚠️ 본문은 `<br>` 로 줄이 나뉜 **긴 한 덩어리 텍스트**다(리우네는 112줄). 백오피스 값도 그
형태이므로 `nl2br` 로 태워 그대로 싣는다. `textContent` 로 넣으면 한 줄로 눌린다.

⚠️ `data-booking-wrap` 은 **푸터의 모바일 예약 알약도 쓰는 속성**이다.
매퍼가 `closest('.sub_cate_wrap')` 로 서브 탭 안쪽만 건드려야 푸터 버튼이 함께 사라지지 않는다.

---

## nearby-attractions.html (원본 `travel.html`)

```
.sub_wide_visual          배경 한 장 + `.visual_txt h2 "travel"` (정적)
.sub_cont
  .sub_cate_wrap          [주변여행지].on
  .title_box              h3.ff_notokr + p.sub_txt
  ul.travel_list          항목 반복
  .bg_wrap                장식 ico03~06
```

| 구간 | 소스 | `data-*` |
| --- | --- | --- |
| 히어로 배경 | `nearbyAttractions.hero.images[0]` → `property.images[0].surrounding` | `data-nearby-hero` |
| 제목 / 설명 | 원본 고정 문구 (`주변여행지` / `펜션 근처의 관광지 정보를 확인해보세요.`) | `data-nearby-title` / `-description` |
| 목록 | `nearbyAttractions.about[]` | `data-nearby-list` |

항목 마크업:

```
li > div > .img_box > img
         + .txt_box > h4 + p.cont(> span 출처) + em(거리)
```

⚠️ **`.img_box` 는 `<img>` 다**(배경이 아니다). index 카드와 구조가 다르다.
⚠️ **`<span>`(자료출처)과 `<em>`(거리)은 만들지 않는다.** 백오피스에 전용 필드가 없고
`description` 한 덩어리로 내려온다. 빈 요소를 남기면 `margin-top:2em` / 폰트 크기만큼
여백만 뜬다. 원본에 있던 출처·거리는 `description` 안에 줄로 들어간다.
⚠️ `about` 이 **배열**이다(다른 페이지는 객체). 소개 문구용 슬롯이 따로 없어 제목·설명은
원본 고정 문구를 쓴다.
⚠️ `sections[0].enabled` 가 꺼지면 헤더 TRAVEL 대메뉴째 사라져 이 페이지에 들어올 경로가 없다.

---

## directions.html (원본 `traffic.html`)

```
.sub_wide_visual          배경 한 장 + `.visual_txt h2 "location"` (정적)
.sub_cont
  .sub_cate_wrap          [오시는길].on
  .title_box              h3.ff_notokr + p.sub_txt
  .map_wrap.inner
    .map_box              #kakao-map + p(주소)
    dl.location_info × N  교통편 (가변)
  .bg_wrap                장식 ico03~06
```

| 구간 | 소스 | `data-*` |
| --- | --- | --- |
| 히어로 배경 | `directions.hero.images[0]` → `property.images[0].exterior` | `data-directions-hero` |
| 제목 / 설명 | `directions.notice.title` / 원본 고정 문구 | `data-directions-title` / `-description` |
| 지도 | `property.latitude` / `longitude` | `#kakao-map` |
| 주소 | `property.address` → `businessInfo.businessAddress` | `data-directions-address` |
| 교통편 | `directions.notice.description` 파싱 | `data-directions-info` |

⚠️ **다음 「지도 퍼가기」 → Kakao SDK.** 원본은 `root_daum_roughmap` 이고 사이트별
`key`(`"2grw7"`)·`timestamp` 가 마크업에 박혀 있어 템플릿에 실을 수 없다.

⚠️ **원본 CSS 에는 지도 높이 규칙이 없다.** 위젯이 `mapHeight:"360"` 으로 인라인 높이를
만들어 줬기 때문이다(CSS 에 있는 `.root_daum_roughmap .wrap_map` 규칙은 위젯 내부 요소용이다).
위젯을 걷어냈으므로 **템플릿이 높이를 직접 줘야 한다** — 안 주면 `.map_inner` 가 0px 이 되어
지도도, 좌표가 없을 때의 placeholder 도 **아무것도 보이지 않는다.**
원본 위젯 수치를 그대로 쓴다 — `360px` / 640px 이하 `314.5px`.

### 교통편 블록 파싱

원본은 `Car`(자가용) / `Public Transportation`(대중교통) 2개의 `dl.location_info` 인데
**개수가 가변이다**(pine 은 1개).

```
dl.location_info > dt > h4(영문) + p(한글)
                 + dd > p(본문) + em(※ 주의)
```

⚠️ 백오피스에 교통편 전용 배열이 없다. `notice.description` 한 덩어리로 내려오므로
`[영문 / 한글]` 머리말로 나뉜 블록을 파싱해 `dl` 을 만든다.
머리말이 없으면 통째로 한 블록(`Location` / `오시는길`)으로 만든다.
⚠️ `dd` 안에서 **`※` 로 시작하는 줄은 `<em>` 으로 따로 뽑는다**(작은 회색 글씨).
`※` 줄이 없으면 `<em>` 을 만들지 않는다.

### 좌표 복구 (참고)

원본에는 위경도가 없고 다음 지도 위젯 `key` 만 있다. 그 key 로 실제 좌표를 복구할 수 있다:

```
ssl.daumcdn.net/dmaps/map_js_init/roughmapLoader.js
  → t1.kakaocdn.net/roughmap/{key}.json      (URL-encoded JSON)
```

반환값이 **WCONGNAMUL 좌표계**(리우네 `1022294, 644682`)이므로
`/2.5` → Bessel 1841 TM(중부원점 127E/38N) 역투영 → Molodensky 로 WGS84 변환해야 한다.
리우네 = `35.798736, 129.308917` (주소 `경북 경주시 하동1길 22-4` 일치).
⚠️ 눈대중으로 좌표를 넣으면 안 된다 — 처음 임의로 넣었던 값은 **약 2km 어긋났다.**

---

## 404.html

원본에 대응 페이지가 없다. 공통본을 이 스킨에 맞춰 다시 만들었다.

```
#content.sub_404
  .error_wrap > .error_code(404) + .error_title + .error_msg + .btn_wrap > a.btn_reserve
  .bg_wrap                장식 ico03~06
```

- 영문 코드는 `Pacifico`(`--font-en-main`), 본문은 흐린 코랄 `#bd9c8c`
- 버튼은 스킨의 **밝은 배경용 규격** — `.table_wrap .btn_wrap .btn_reserve` 와 같은 점선 코랄
- 장식은 다른 서브 페이지와 같은 구성(구름·아이·토끼)

⚠️ **투명 헤더(`.header.on`)는 히어로 위에서만 성립한다.** 로고·메뉴가 흰 글씨라
히어로가 없는 404 에서 `.on` 을 주면 **흰 배경 위 흰 글씨**가 되어 메뉴가 통째로 사라진다.
`js/common.js` 의 `syncHeader()` 가 `hasHero()`(`.visual, .sub_wide_visual` 존재 여부)를
보고 분기한다. 원본에는 히어로 없는 페이지가 없어서 드러나지 않던 자리다.

⚠️ `.bg_wrap` 은 `position:absolute; height:100%` 라 기준 박스가 필요하다 —
`.sub_404` 에 `position:relative` 를 준다.

---

## 콘솔 정리 (최종 점검)

`.smoke-console.cjs` 가 jsdom 으로 전 9페이지의 로컬 스크립트를 실제 실행해
`console.error` / `warn` / 예외를 모은다.

| 항목 | 결과 |
| --- | --- |
| 스크립트 실행 (9페이지) | **에러·경고 0건** |
| 끊긴 로컬 경로 | 0건 |
| CSS 참조 이미지 | 0건 |
| 매퍼가 안 쓰는 `data-*` (88종 전수) | 0종 |
| 죽은 CSS 클래스 | 0종 |
| `.smoke-*.cjs` 12종 | **전부 통과** |
| eslint / stylelint / htmlhint / prettier | 통과 |

⚠️ **jsdom 점검이라 실제 브라우저와 다르다.** 외부 CDN(jQuery / Swiper / Kakao SDK)을
스텁으로 대체하므로 **Swiper 초기화 실패나 Kakao 지도 렌더 에러는 여기서 안 잡힌다.**
그건 브라우저 개발자도구로 봐야 한다.
⚠️ 스모크는 **`localhost:8000` 서버가 떠 있어야 돈다.** 서버가 없으면 전부
`ECONNREFUSED` 로 실패하는데, 이것을 「테스트가 깨졌다」로 오해하기 쉽다.

### 점검 중 잡은 것

| 무엇 | 내용 |
| --- | --- |
| **`enabled:false` → 404 리다이렉트 누락** | `layout-map` / `nearby-attractions` 매퍼를 새로 쓰면서 PET 에 있던 리다이렉트를 빠뜨렸다. `.smoke-404.cjs` 가 잡았다. `?from=` 을 남겨야 프리뷰에서 「노출」로 되돌릴 때 `not-found.js` 가 원래 페이지로 복귀시킨다 |
| 전화번호 없으면 `T.` 만 남음 | `data-footer-phone-wrap` 을 마크업에만 두고 매퍼가 안 썼다. 원본은 평문이라 없던 문제인데 `T.` 접두를 글자로 넣으면서 생겼다 |
| 주석 오염 | 색 일괄 치환 때 `style.css` 주석 속 `#e59872` 까지 `var(--color-secondary)` 로 바뀌었다 |
| 죽은 CSS 5규칙 제거 | `.header .for_t` / `.aside .btn_close` ×2 / `.map_wrap .root_daum_roughmap` ×2 — **리우네·pine 양쪽 원본에서도 0회**. `.wrap_map` 은 다음 지도 위젯 내부 요소용이라 위젯을 걷어낸 지금은 무의미하다 |
| 죽은 매퍼 필드 제거 | `data-footer-business-name` 을 찾는데 마크업에 없었다 |

### 점검 스크립트

`.smoke-*.cjs` 12종만 남긴다(전부 `.gitignore` 대상이라 커밋·배포에 안 실린다).

⚠️ 작업 중 만든 일회용 `.check-*.cjs` 6종은 **지웠다.** `.gitignore` 패턴이
`.smoke-*.cjs` 뿐이라 그대로 두면 **커밋에 딸려 들어간다.**
임시 점검 스크립트를 만들 때는 `.smoke-` 접두를 쓰는 편이 안전하다.

---

## theme.css 토큰화

백오피스(`js/preview-handler.js`)가 덮는 토큰은 **5개 고정**이다.

| 토큰 | 값 | 치환 |
| --- | --- | --- |
| `--color-primary` | `#fff` | **7선언** |
| `--color-secondary` | `#e59872` | **52곳** |
| `--font-en-main` | `Pacifico` | 10곳 |
| `--font-ko-main` / `--font-ko-sub` | `Pretendard` | 전역 |

원본 색 25종을 색상환으로 묶으면 **브랜드 계열 11종이 전부 Hue 19~24°** 로 같은 색이고
명도·채도만 다르다. 무채색 11종(표 테두리·글씨)과 `#b00`(경고)은 브랜드와 무관하다.

### `--color-secondary`

- `#e59872`(36회) → `var(--color-secondary)`
- `#bd9c8c`(15회, `.sub_txt` / 비활성 대메뉴 / `.about_bnr` 본문) →
  `color-mix(in srgb, var(--color-secondary) 42.5%, #9f9f9f)` — **오차 0으로 정확히 일치**한다.
- 나머지 연한 틴트 8종(`#f2ccb9` `#f9ebe4` `#f2d8c8` `#f1dacf` `#fcf4f0` `#fefbf9`
  `#e5a280` `#d08a68`)은 각 1~3회뿐이고 명도·채도가 제각각이라 **리터럴로 둔다.**
  공식으로 묶으면 틀어졌을 때 푸터가 통째로 깨진다. (사용자 판단 2026-09-15)

⚠️ 업주가 브랜드 색을 크게 바꾸면 이 8종만 원래 코랄로 남는다. 서브메뉴 1px 구분선
(`#f2ccb9`) · hover 배경(`#d08a68`) · 푸터 안쪽 톤이라 눈에 크게 띄지는 않는다.

### `--color-primary` — **배경만, 그것도 골라서**

⚠️ **`#fff` 23회를 다 바꾸면 안 된다.** 「면」과 「대비용 흰색」이 섞여 있다.

치환한 7선언:

| 셀렉터 | 속성 | 이유 |
| --- | --- | --- |
| `body` | background | **원본에 없던 규칙을 새로 넣었다.** 없으면 토큰을 바꿔도 바탕이 안 바뀐다 |
| `.header` | background | 스크롤 후 헤더 바 — 바탕과 같아야 자연스럽다 |
| `.table_wrap .btn_wrap .btn_reserve` | background + box-shadow ×2 | **가로선을 뚫는 기법** |
| `.location_info dt h4` | background + box-shadow | **가로선을 뚫는 기법** |

⚠️ **뒤 두 곳이 핵심이다.** 코랄 가로선(`:before { height:2px; background:코랄 }`)을 깔고
그 위에 `box-shadow: 0 17px 0 17px #fff` 로 **페이지 바탕색을 덮어 글자 주변을 뚫는다.**
바탕만 바꾸고 여기를 두면 **아이보리 배경 위에 흰 사각형**이 그대로 드러난다.
`.btn_reserve` 는 반응형 구간(`0 10px 0 10px`)에도 같은 선언이 있다 — 같이 바꿔야 한다.

리터럴로 되돌린 면 3곳 (사용자 판단 2026-09-15):

| 셀렉터 | 이유 |
| --- | --- |
| `.main_room .swiper-slide .box` | `box-shadow` 로 떠 있는 **카드** — 흰색이어야 입체감이 산다 |
| `.aside .aisde_inner` | 모바일 메뉴 **패널**(오버레이) |
| `.table_default th, td` | 바탕과 무관한 표 면 |

⚠️ **대비용 흰색 15곳은 전부 리터럴이다** — 코랄 배경 위 글씨(`.depth_box li`),
사진 위 글씨(`.visual_txt`, `.header.on .logo a`, `.header.on .depth1_a`, `.main_fixed strong`),
hover 시 코랄로 채워질 때의 글씨색, 햄버거 3줄(`.header.on .btn_menu span` — 속성은
`background` 지만 사진 위에 그려지는 **선**이라 대비용이다).

### 헤더 글씨는 상태에 따라 셋으로 갈린다

| 상태 | 로고 | 대메뉴 | 햄버거 |
| --- | --- | --- | --- |
| 흰 배경(스크롤 후) | `--color-secondary` | **흐린 코랄**(`color-mix`) | `--color-secondary` |
| 투명(최상단, 사진 위) | `#fff` | `#fff` | `#fff` |
| 서브메뉴 `.depth_box` | 배경 `--color-secondary` / 글씨 `#fff` | | |

### 폰트

⚠️ `Dancing Script` 는 `.about_bnr .txt_box h4` **한 곳뿐**이라 리터럴로 둔다.
영문 슬롯은 `--font-en-main` 하나인데 Pacifico(10곳)가 쓰고 있어 자리가 없다.
⚠️ `Cafe24Oneprettynight` 는 `@font-face` 선언이 없어 실제로는 Pretendard 로 떨어진다. 싣지 않는다.

### 검증

치환 후 토큰을 다시 해석해 원본과 선언 단위로 대조했다 —
**줄어든 선언 0개**, 늘어난 것은 의도적으로 추가한 `body { background: #fff }` 하나뿐이다.

---

## 매핑 위치 안내 placeholder

이미지가 아직 없는 자리에 `ImageHelpers` 가 `.empty-image-placeholder` 를 붙이고
점선 테두리가 그려진 SVG 를 깐다. 업주가 백오피스에서 넣을 자리를 알 수 있어야 하기 때문이다.

⚠️ **기본 색이 회색(`#f0f0f0` / `#999`)이라 이 스킨에서는 화면이 통째로 회색 덩어리가 된다.**
`js/image-helpers.js` 의 색을 스킨 톤으로 바꿨다 —
바탕 `#fcf4f0`(`.main_bnr li:before`) / 글씨 `#bd9c8c`(`.sub_txt`) / 점선 `#e5a280`(`li:after`).

⚠️ SVG 가 800×600 고정이라 비율이 다른 박스에서 `cover` 로 잘린다.
`.empty-image-placeholder` 일 때만 `contain` 으로 바꿔 **라벨이 항상 보이게** 한다 —
잘려서 글씨가 안 보이면 안내 구실을 못 한다.

⚠️ **placeholder 는 높이가 있는 박스에서만 보인다.** 배경 이미지라 `height` 나
`padding-bottom` 비율이 없으면 0px 이 되어 아무것도 안 뜬다.
(실제로 `.map_inner` 가 그래서 안 보였다 — 위 directions 절 참고.)

### 구간별 「없을 때」 처리

| 구간 | 없을 때 | 이유 |
| --- | --- | --- |
| layout-map 배치도 | **placeholder** | 업주가 넣을 자리를 알아야 한다 |
| 지도 | **placeholder** | 좌표 미입력이 화면에 드러나야 한다 |
| 주변여행지 이미지 | **placeholder** | 항목은 있는데 사진만 없는 상태 |
| room 평면도 | **구간째 미노출** | 사용자 판단 2026-09-15 |
| facility 이용안내 | **블록째 미노출** | 원본도 값 없으면 주석 처리해 둔다 |
| index `.main_fixed` | **구간째 미노출** | 배경이 이 섹션의 전부다 |
| main / room / facility 사진 그리드 | **구간째 미노출** | 여백만 240~340px 남는다 |

---

---

## 카피라이트 (`data-copyright`)

푸터 카피라이트는 `property.tripProviderName`(Trip11 공급자명)으로 렌더한다.

`common/footer.html` 의 카피라이트 요소에 템플릿 문자열을 두고,
`header-footer-mapper.js` 의 `mapCopyright()` 가 `{provider}` 를 치환한다.

```html
<a href="http://trip11.kr/" data-copyright="COPYRIGHT©{provider}. ALL RIGHTS RESERVED.">
  COPYRIGHT©(주)트립일레븐. ALL RIGHTS RESERVED.
</a>
```

| `property.tripProviderName` | 결과                                  |
| --------------------------- | ------------------------------------- |
| `"신비서"`                  | `COPYRIGHT©신비서. ALL RIGHTS RESERVED.` |
| `""` / 미입력               | HTML 에 적힌 기존 문구 그대로          |

- 문구 형식(대소문자, `ⓒ` 접두, `(주)` 표기)은 템플릿마다 달라서 **형식은 `data-copyright` 속성값이 갖고
  매퍼는 이름만 바꾼다**.
- 값이 없을 때(백오피스 미입력 → `""`) 는 건드리지 않으므로 기존 트립일레븐 문구가 그대로 남는다.
- `trip11.kr` 링크는 변경하지 않는다.

---

## landing.html (선택 기능 — 여러 숙소 게이트)

t-template-A 와 같은 구현이다 (상세 스키마·카드 구조는 `t-template-A/data-mapping.md` 의 landing 절).
헤더/푸터가 없는 별도 페이지이고, 카드(`pages.landing.sections[0].about[]`, 1~3장)를 그리드로 나란히 놓는다.

**루트 가드** — `IndexMapper.mapPage()` → `maybeRedirectToLanding()`

판단은 `shouldEnterLanding()` 이 한다.

- 어드민 프리뷰 iframe 안이면 skip
- `pages.landing.sections[0].enabled !== true` 면 skip — **명시적으로 켠 숙소만** 가로챈다.
  섹션이 없거나 `enabled` 가 false/누락이면 기존처럼 `index.html` 을 그대로 보여준다
- `document.referrer` 가 같은 origin 이면 skip (헤더 로고, 랜딩의 자기 자신 카드)
- `document.referrer` 호스트가 `about[].domain` 중 하나면 skip (연결 숙소 랜딩에서 카드로 넘어옴)
- 그 외 (주소 직접 입력·즐겨찾기·검색/외부 링크) → `location.replace('landing.html')`

`landing.html` 을 직접 열었는데 `enabled !== true` 면 `404.html` 로 보낸다.

쿼리 파라미터 없이 **referrer** 로 "랜딩을 이미 거쳤는지" 를 가른다. 그래서 헤더 로고 링크는 원래대로
`./index.html`, 랜딩 카드도 `./index.html` / `{domain}/` 로 보낸다.

- 크로스 도메인 referrer 는 브라우저 기본 정책(`strict-origin-when-cross-origin`)상 origin 만 오므로 호스트로만 비교한다 (`www.` 유무 무시).
- 연결 숙소 B 의 랜딩 `about[]` 에 A 의 도메인이 없으면, A 랜딩 → B 카드 클릭 시 B 의 랜딩이 한 번 더 뜬다.
- https → http 로 넘어가면 브라우저가 referrer 를 보내지 않아 랜딩이 다시 뜬다 (연결 숙소 도메인은 https 전제).

**카드 링크** (`landing-mapper.js` `getCardLink()`) — 전부 새 탭. 도착한 index 는 referrer 로 랜딩을 건너뛴다 (위 루트 가드 참고)

| 조건                                         | 이동                          |
| -------------------------------------------- | ----------------------------- |
| `about[i].propertyId === property.id`        | `./index.html`                |
| 연결 숙소 + `about[i].domain` 있음           | `{domain}/`                   |
| 연결 숙소인데 `domain` 없음                  | `href="#"` (비활성)           |

카드 배경은 `about[i].images` 첫 장, 로고는 `hero.images[]` 중 `blockId === about[i].blockId`,
로고가 없으면 `about[i].propertyName` 텍스트, `about[i].title` 은 입력했을 때만 보인다.

## 원본이 고른 컷 표시 — `@` 원본 표시와 사본 (2026-12-01)

크롤러는 원본이 손으로 고른 컷(히어로 · 사진 칸 · SPECIAL 카드 · 배너 등)을 **원본 사진 description 에 `@{mark}` / `@{mark}:{N}`** 로 단다. 한 사진에 여러 개가 공백으로 붙을 수 있다 (예: `@special_hero @special_gallery:0 @special_card:0`).
그 사진은 일반 목록(슬라이더 · 폴백)에도 그대로 남는다. 사본을 덧붙이던 예전 방식은 백오피스 시설 · 객실 · 외경 사진에 같은 사진이 2~4번 보였다 (jejusky.kr).

- 원본 목록에 없는 컷(다른 객실 사진 · 따로 고른 배너 등)은 예전처럼 description 이 `{mark}` / `{mark}:{N}` 하나뿐인 **사본**으로 온다 — 일반 목록에서 뺀다.
- 예전 임포트분(사본)도 그대로 읽는다. 재임포트할 필요 없다.
- 표시 하나가 한 칸이다. 원본이 두 칸에 같은 사진을 고르면 한 사진에 `@special_gallery:0 @special_gallery:1` 이 붙고 두 칸 모두 그 사진이 들어간다.

## 흰 로고 칸 (2026-12-01)

원본은 투명 헤더 · 푸터에 흰 로고(`logo.png`), 흰 헤더(스크롤 · 모바일)에 컬러 로고(`logo_on.png`)를 쓴다.
대표 로고 칸 `homepage.images[0].logo` = 컬러 로고, **`pages.index.sections[0].closing.images[0]` = 흰 로고** (백오피스 홈 > 마무리 섹션 사진).
closing 은 Special Point 문구만 쓰고 사진 자리가 없어 빌린다 (J 의 essence 흰 로고 칸과 같은 방식).
흰 로고 칸이 비면 대표 로고 한 장으로 헤더 두 상태 · 푸터를 다 쓴다.
