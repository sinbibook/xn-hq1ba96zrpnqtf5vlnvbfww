(function (global) {
  'use strict';

  // ⚠️ `.main_bnr` 는 **고정 4칸**이다. CSS 가 `nth-of-type` 으로 58.5% / 39.8% 를
  //    번갈아 주는 비대칭 모자이크라 칸 수를 바꾸면 폭 규칙이 통째로 어긋난다.
  //    링크 대상도 전부 고정 페이지라 마크업에 미리 세워 두고 사진만 채운다.
  var BNR_TILE_COUNT = 4;

  function setAllText(selector, value) {
    document.querySelectorAll(selector).forEach(function (el) {
      el.textContent = value;
    });
  }

  // ── 랜딩 진입 판단 ─────────────────────────────────────────
  // index.html 진입을 landing.html 로 돌려야 하면 true. 쿼리 파라미터 없이 "어디서 왔는지(referrer)" 로 가른다.
  //   - 어드민 프리뷰 iframe → false (운영자가 "홈" 탭을 직접 볼 수 있어야 한다)
  //   - pages.landing.sections[0].enabled !== true → false (명시적으로 켠 경우만. 어드민 저장 시
  //     undefined 는 JSON 에서 키째 빠지므로, 누락을 '켜짐' 으로 보면 랜딩을 안 쓰는 숙소가 튕긴다)
  //   - 같은 사이트 안에서 넘어옴 → false (헤더 로고, 랜딩의 자기 자신 카드)
  //   - 랜딩 카드에 등록된 연결 숙소 도메인에서 넘어옴 → false (그 숙소 랜딩의 카드를 눌러 온 경우)
  //   - 그 외(주소 직접 입력·즐겨찾기·검색/외부 링크) → true
  function shouldEnterLanding(landingPage) {
    if (window.top !== window.self) return false;

    var section = landingPage && landingPage.sections && landingPage.sections[0];
    if (!section || section.enabled !== true) return false;

    return !isFromSameSite() && !isFromLinkedProperty(section);
  }

  function getReferrerUrl() {
    try {
      return document.referrer ? new URL(document.referrer) : null;
    } catch (e) {
      return null;
    }
  }

  function isFromSameSite() {
    var ref = getReferrerUrl();
    return !!ref && ref.origin === window.location.origin;
  }

  // 크로스 도메인 referrer 는 브라우저 기본 정책상 origin 만 오므로 호스트로만 비교한다 (www. 유무는 무시).
  function isFromLinkedProperty(section) {
    var ref = getReferrerUrl();
    if (!ref) return false;

    var refHost = normalizeHost(ref.host);
    return ((section && section.about) || []).some(function (card) {
      var domain = card && typeof card.domain === 'string' ? card.domain.trim() : '';
      if (!domain) return false;
      try {
        var url = new URL(/^https?:\/\//i.test(domain) ? domain : 'https://' + domain);
        return normalizeHost(url.host) === refHost;
      } catch (e) {
        return false;
      }
    });
  }

  // 랜딩으로 이동을 시작했으면 true. location.replace 는 즉시 페이지를 떠나지 않으므로,
  // 그 사이 다른 매핑(헤더 등)이 끝나며 부르는 __tplReveal 이 index 를 잠깐 드러내지 않게 막는 데 쓴다.
  var leavingToLanding = false;

  function goToLanding() {
    leavingToLanding = true;
    window.location.replace('landing.html');
  }

  function normalizeHost(host) {
    return String(host || '')
      .toLowerCase()
      .replace(/^www\./, '');
  }

  function IndexMapper() {
    BaseDataMapper.call(this);
  }
  IndexMapper.prototype = Object.create(BaseDataMapper.prototype);
  IndexMapper.prototype.constructor = IndexMapper;

  IndexMapper.prototype.mapPage = function () {
    if (this.maybeRedirectToLanding()) return;

    this.mapSignatureVideo();
    this.mapHero();
    this.mapRooms();
    this.mapSpecial();
    this.mapBnr();
    this.mapFixed();

    if (typeof window.initIndexSwipers === 'function') window.initIndexSwipers();
  };

  // 루트 가드: 랜딩 진입 대상이면 index.html 진입을 landing.html 로 되돌린다 (판단은 shouldEnterLanding).
  IndexMapper.prototype.maybeRedirectToLanding = function () {
    if (!shouldEnterLanding(this.getPages().landing)) return false;

    goToLanding();
    return true;
  };

  // 섹션 배정 — pages.index.sections[0] 의 블록 5개가 원본 섹션 5개와 1:1 이다.
  //
  //   hero      → .main_visual   (풀높이 슬라이더 — 문구 자리가 없다)
  //   signature → .main_room     (Room Preview — 문구만, 카드는 roomtypes[])
  //   closing   → .main_special  (Special Point — 문구만, 카드는 facilities[])
  //   essence   → .main_bnr      (4타일 내비 — 문구 + 사진 4장)
  //   gallery   → .main_fixed    (패럴랙스 밴드 — 배경 1장 + 한 줄)
  //
  // ⚠️ 객실 카드는 `signature.images` 가 아니라 `customFields.roomtypes[]`,
  //    시설 카드는 `closing.images` 가 아니라 `property.facilities[]` 에서 온다.
  //    헤더 서브메뉴 / 각 상세 페이지와 같은 소스·같은 순서여야 한다.
  IndexMapper.prototype.getSection = function () {
    var pages = this.getPages();
    var index = pages.index || {};
    return (index.sections && index.sections[0]) || {};
  };

  // ⚠️ `getPropertyImageSet()` 은 **인자를 받지 않고 카테고리 객체**를 돌려준다
  //    (`{thumbnail:[], exterior:[], …}`). 배열로 착각해 `.filter()` 를 부르면
  //    `TypeError` 가 나고 **그 페이지 매핑이 통째로 멈춘다.**
  //    카테고리를 순서대로 훑을 때는 `getPropertyImagesByCategory()` 를 쓴다.
  IndexMapper.prototype.propertyImages = function (categories) {
    var self = this;
    var out = [];
    categories.forEach(function (cat) {
      self.getPropertyImagesByCategory(cat).forEach(function (img) {
        if (img && img.url) out.push(img);
      });
    });
    return out;
  };

  // 블록의 isSelected 이미지 목록
  IndexMapper.prototype.blockImages = function (key) {
    var block = this.getSection()[key] || {};
    return this.getSelectedImages(block.images || []).filter(function (img) {
      return img && img.url;
    });
  };

  // 값이 없으면 요소째 숨긴다. 빈 <h3>/<p> 를 남기면 `.title_box` 여백(위아래
  // 100px 이 넘는다) 때문에 문구 없는 빈 띠가 들어간다.
  IndexMapper.prototype.setCopySlot = function (selector, value) {
    var text = this.cleanText(value || '');
    document.querySelectorAll(selector).forEach(function (el) {
      el.textContent = text;
      el.style.display = text ? '' : 'none';
    });
  };

  // ── MAPPER: hero → .main_visual ─────────────────────────
  //
  // ⚠️ **이 스킨의 index 히어로에는 문구 자리가 없다.** 슬라이드 + 좌우 화살표 +
  //    fraction 페이징뿐이다(`.visual_txt` 는 서브 히어로 전용 마크업이다).
  //    그래서 `hero.title` / `hero.description` 은 여기서 쓰이지 않는다 — 원본 그대로다.
  //
  // ⚠️ 슬라이드는 내용 없는 배경 <div> 다. `<img>` 가 아니다.
  IndexMapper.prototype.mapHero = function () {
    var self = this;
    var images = this.blockImages('hero');

    // hero 블록이 비면 숙소 대표 사진으로 폴백한다.
    // 히어로가 통째로 빈 화면이 되는 것보다 낫다.
    if (!images.length) {
      images = this.propertyImages(['thumbnail', 'exterior']);
    }

    document.querySelectorAll('[data-index-hero-slides]').forEach(function (wrapper) {
      wrapper.innerHTML = '';
      // 한 장도 없으면 매핑 위치 안내용 placeholder 슬라이드를 한 장 세운다.
      var list = images.length ? images : [{ url: '' }];
      list.forEach(function (img) {
        var slide = document.createElement('div');
        slide.className = 'swiper-slide';
        self.setBackground(slide, img.url, '메인 이미지', { fontRatio: 0.024 });
        wrapper.appendChild(slide);
      });
    });
  };

  // ── MAPPER: signature → `.vimeoWrap` (히어로 **위** 영상 밴드) ──
  //
  // ⚠️ **히어로가 아니라 `signature` 블록이다.** signature 의 문구는 아래 `.main_room` 이 쓰고
  //    (이 스킨은 signature 블록에 사진이 없다) 영상만 히어로 위 밴드로 간다.
  //    KIDS1 · F 가 같은 `.vimeoWrap` 을 같은 블록으로 처리한다.
  // ⚠️ **`mediaType` 은 image/video 택일이라 게이트로 쓴다.**
  //    `'video'` 가 아니면 `videos[]` 에 값이 남아 있어도 노출하지 않는다.
  // ⚠️ 영상이 없으면 `.vimeoWrap` 째 숨긴다. `<video>` 만 비워 두면 브라우저가
  //    빈 플레이어 박스(컨트롤 바)를 그려서 히어로 위에 검은 띠가 남는다.
  IndexMapper.prototype.mapSignatureVideo = function () {
    var signature = this.getSection().signature || {};
    var url =
      signature.mediaType === 'video' ? this.getFirstSelectedImage(signature.videos || []) : '';

    document.querySelectorAll('[data-index-hero-video-wrap]').forEach(function (wrap) {
      wrap.style.display = url ? '' : 'none';
    });

    document.querySelectorAll('[data-index-hero-video]').forEach(function (video) {
      if (!url) {
        video.removeAttribute('src');
        return;
      }
      if (video.getAttribute('src') === url) return; // 재실행 시 재생이 리셋되지 않도록
      video.src = url;
      // preload="none" 인 채로 autoplay 만 걸면 재생이 시작되지 않는 브라우저가 있다
      video.setAttribute('preload', 'metadata');
    });
  };

  // ── MAPPER: signature → .main_room ──────────────────────
  // 문구만 signature 에서 오고, 카드는 공용 렌더러가 roomtypes[] 로 만든다.
  IndexMapper.prototype.mapRooms = function () {
    var block = this.getSection().signature || {};
    this.setCopySlot('[data-index-room-title]', block.title);
    this.setCopySlot('[data-index-room-description]', block.description);
    this.renderRoomSlides('[data-index-room-list]');
  };

  // ── MAPPER: closing → .main_special ─────────────────────
  //
  // ⚠️ 슬라이드에는 사진과 링크뿐이다. 시설명은 `data-name` 속성으로 실어 두고
  //    js/common.js 의 initSpecial 이 슬라이드가 바뀔 때 `.title_box h4` 에 찍는다.
  //    **`data-name` 을 비우면 제목이 빈칸이 된다.**
  // ⚠️ 시설이 하나도 없으면 섹션째 숨긴다 — 슬라이더가 빈 채로 남으면
  //    `.main_special .txt_box` 배경만 깔린 띠가 된다.
  //
  // ⚠️ 원본 슬라이드는 **원본이 고른 시설 · 고른 컷**이다(사진 순서 · 메뉴 순서와 무관).
  //    크롤러가 시설 사진 사본에 `special_card:N`(N = 슬라이드 칸) 마커를 남긴다 →
  //    마커가 있는 시설만 N 순으로, 사진은 그 마커 사본. 마커가 하나도 없으면 전 시설 + 첫 장.
  IndexMapper.prototype.mapSpecial = function () {
    var self = this;
    var block = this.getSection().closing || {};
    var all = this.getFacilities();
    var cardOf = function (fac) {
      return self.pickMarkedPhotos(fac.images, 'special_card')[0] || null;
    };
    var picked = all
      .filter(function (fac) {
        return !!cardOf(fac);
      })
      .sort(function (a, b) {
        return self.getPhotoMark(cardOf(a), 'special_card')[1] - self.getPhotoMark(cardOf(b), 'special_card')[1];
      });
    var facilities = picked.length ? picked : all;

    document.querySelectorAll('[data-index-special-section]').forEach(function (el) {
      el.style.display = facilities.length ? '' : 'none';
    });
    if (!facilities.length) return;

    this.setCopySlot('[data-index-special-title]', block.title);
    this.setCopySlot('[data-index-special-description]', block.description);

    document.querySelectorAll('[data-index-special-list]').forEach(function (wrapper) {
      wrapper.innerHTML = '';
      facilities.forEach(function (fac, i) {
        var name = self.cleanText(fac.name || '');
        var card = cardOf(fac);
        var imgs = card
          ? [card]
          : self.getSelectedImages(fac.images || []).filter(function (img) {
              return img && img.url && !self.isMarkedPhoto(img);
            });

        var slide = document.createElement('div');
        slide.className = 'swiper-slide';
        slide.setAttribute('data-name', name);

        var imgBox = document.createElement('div');
        imgBox.className = 'img_box';
        self.setBackground(imgBox, imgs.length ? imgs[0].url : '', name || '시설 이미지');

        var link = document.createElement('a');
        link.className = 'link';
        link.href = './facility.html?id=' + encodeURIComponent(fac.id);
        link.title = name;

        imgBox.appendChild(link);
        slide.appendChild(imgBox);
        wrapper.appendChild(slide);

        // 슬라이더가 돌기 전 초기 제목. initSpecial 의 `init` 훅도 같은 값을
        // 찍지만, 시설이 1개면 loop 가 꺼져 훅이 늦게 도는 경우가 있다.
        if (i === 0) setAllText('.main_special .title_box h4', name);
      });
    });
  };

  // ── MAPPER: essence → .main_bnr ─────────────────────────
  // 문구 + 타일 사진 4장. 타일 자체(링크·문구)는 마크업에 고정돼 있다.
  //
  // ⚠️ 타일 사진에 백오피스 전용 슬롯이 없다. essence.images 를 순서대로 쓰고,
  //    모자라면 숙소 대표 사진으로 채운다. 그래도 모자라면 남은 칸은 사진 없이
  //    둔다 — 칸을 지우면 모자이크 폭 규칙(nth-of-type)이 어긋난다.
  IndexMapper.prototype.mapBnr = function () {
    var self = this;
    var block = this.getSection().essence || {};
    this.setCopySlot('[data-index-bnr-title]', block.title);
    this.setCopySlot('[data-index-bnr-description]', block.description);

    var images = this.blockImages('essence');
    if (images.length < BNR_TILE_COUNT) {
      images = images.concat(this.propertyImages(['exterior', 'commonArea', 'thumbnail']));
    }

    document.querySelectorAll('[data-index-bnr-list]').forEach(function (list) {
      list.querySelectorAll('li').forEach(function (li, i) {
        var img = images[i];
        self.setBackground(li, img ? img.url : '', '펜션 이미지');
      });
    });
  };

  // ── MAPPER: gallery → .main_fixed ───────────────────────
  //
  // 원본 문구가 `Happy Family Vacation in {영문 숙소명}` 이라 제목이 비면
  // 영문 숙소명에서 유도한다. 배경은 `background-attachment:fixed` 밴드다.
  //
  // ⚠️ **배경이 없어도 밴드를 숨기지 않는다.** 매핑 위치 안내용 placeholder 를
  //    세운다(배치도·지도와 같은 방침). 사용자 판단 2026-09-16.
  IndexMapper.prototype.mapFixed = function () {
    var self = this;
    var block = this.getSection().gallery || {};

    var images = this.blockImages('gallery');
    if (!images.length) {
      images = this.propertyImages(['exterior', 'thumbnail']);
    }
    var bgUrl = images.length ? images[0].url : '';

    document.querySelectorAll('[data-index-fixed-bg]').forEach(function (el) {
      self.setBackground(el, bgUrl, '외경 이미지');
      // ⚠️ setBackground 가 `background` 단축을 덮어쓰므로 패럴랙스를 다시 준다.
      //    placeholder 일 때는 `contain` 을 유지해야 라벨이 보인다(CSS 가 !important 로 잡는다).
      if (bgUrl) {
        el.style.backgroundAttachment = 'fixed';
        el.style.backgroundSize = '100% auto';
        el.style.backgroundPosition = '100% 0';
        el.style.backgroundRepeat = 'no-repeat';
      }
    });

    var caption = this.cleanText(block.title || '');
    if (!caption) {
      var nameEn = this.getPropertyNameEn();
      caption = nameEn ? 'Happy Family Vacation in ' + nameEn : '';
    }
    this.setCopySlot('[data-index-fixed-caption]', caption);
  };

  document.addEventListener('DOMContentLoaded', function () {
    // 초기화 주체는 preview-handler 다. 중복 실행을 막는다.
    if (window.previewHandler) return;
    new IndexMapper().initialize();
  });

  // 조기 랜딩 가드 — 매핑을 기다리지 않고 이 스크립트가 로드되자마자 랜딩 여부부터 판단한다.
  //   standalone 에서는 preview-handler 가 어드민 데이터를 2초 기다린 뒤에야 index 를 매핑하는데,
  //   그 사이 헤더 매핑이 렌더 게이트를 먼저 풀어 매핑 전 index(히어로 < > 화살표 등)가 보였다가
  //   랜딩으로 넘어갔다. 판단이 끝날 때까지 __tplReveal 을 붙잡아 둔다.
  //   - 랜딩 진입 대상(shouldEnterLanding) → 화면을 풀지 않고 곧장 landing.html. 이동 판단 뒤에 헤더 매핑이
  //     끝나며 노출을 요청해도 무시한다 (판단 = 노출 허용으로 보면 페이지를 떠나기 직전 index 가 비친다)
  //   - 그 외 → 붙잡아 둔 노출을 그대로 진행 (기존과 같은 화면. JSON 한 번 더 읽는 시간만큼 늦게 뜰 수 있다)
  //   - 네트워크 실패/지연 대비 3초 뒤에는 무조건 판단을 끝낸다 (head 의 렌더 게이트 타임아웃과 같은 값)
  //   iframe(어드민 프리뷰)·내부 이동은 JSON 을 읽기 전에 바로 건너뛴다 (어차피 랜딩으로 안 보낸다).
  (function earlyLandingGate() {
    if (window.top !== window.self) return;
    if (isFromSameSite()) return;

    var reveal = window.__tplReveal;
    var decided = false;
    var pending = false;

    function finish() {
      if (decided) return;
      decided = true;
      if (pending && reveal) reveal();
    }

    window.__tplReveal = function () {
      if (leavingToLanding) return; // 랜딩으로 떠나는 중 — 노출하지 않는다
      if (decided) {
        if (reveal) reveal();
      } else {
        pending = true;
      }
    };

    setTimeout(function () {
      pending = true;
      finish();
    }, 3000);

    fetch('standard-template-data.json?t=' + Date.now())
      .then(function (res) {
        return res.json();
      })
      .then(function (data) {
        var customFields =
          (data && data.homepage && data.homepage.customFields) ||
          (data && data.customFields) ||
          {};
        var landing = customFields.pages && customFields.pages.landing;
        if (!decided && shouldEnterLanding(landing)) {
          decided = true;
          goToLanding(); // 노출하지 않고 이동한다 (이후 들어오는 노출 요청은 무시)
          return;
        }
        finish();
      })
      .catch(finish);
  })();

  global.IndexMapper = IndexMapper;
})(window);
