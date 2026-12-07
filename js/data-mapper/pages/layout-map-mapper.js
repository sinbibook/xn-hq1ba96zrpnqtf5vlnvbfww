(function (global) {
  'use strict';

  function LayoutMapMapper() {
    BaseDataMapper.call(this);
  }
  LayoutMapMapper.prototype = Object.create(BaseDataMapper.prototype);
  LayoutMapMapper.prototype.constructor = LayoutMapMapper;

  LayoutMapMapper.prototype.mapPage = function () {
    // enabled=false (또는 섹션 자체가 없음) → 404 리다이렉트.
    // 헤더 ROOMS 서브의 「미리보기」 항목 숨김과 대메뉴 ROOMS 이동처(첫 객실 상세)도
    // header-footer-mapper 가 같은 기준(isLayoutMapEnabled)으로 정한다.
    if (!this.isLayoutMapEnabled()) {
      // ⚠️ `?from=` 을 남긴다. 프리뷰에서 업주가 다시 「노출」로 바꾸면
      //    `js/pages/not-found.js` 가 이 값을 보고 원래 페이지로 되돌린다.
      window.location.href = '404.html?from=layout-map';
      return;
    }

    this.mapHero();
    this.mapIntro();
    // 객실 탭 — 목록 페이지라 활성 객실이 없다(첫 칸 「미리보기」가 켜진다)
    this.renderRoomTabs('[data-room-tabs]', null);
    // 카드 — index `.main_room` 과 같은 공용 렌더러
    this.renderRoomSlides('[data-layout-room-list]');
    this.mapLayoutImage();
    // `data-property-caption="{name} 배치도"` 문장 치환
    this.applyPropertyCaptions();

    if (typeof window.initLayoutMapSwipers === 'function') window.initLayoutMapSwipers();
  };

  LayoutMapMapper.prototype.getSection = function () {
    var page = this.getPages().layoutMap || {};
    return (page.sections && page.sections[0]) || {};
  };

  LayoutMapMapper.prototype.setCopySlot = function (selector, value) {
    var text = this.cleanText(value || '');
    document.querySelectorAll(selector).forEach(function (el) {
      el.textContent = text;
      el.style.display = text ? '' : 'none';
    });
  };

  // ── MAPPER: 히어로 (배경 한 장) ──────────────────────────
  //
  // ⚠️ 목록 페이지 히어로는 `.sub_wide_visual`(배경 한 장, 500px)이다.
  //    상세의 슬라이더 히어로(`.sub_visual.visual`)와 마크업이 다르다.
  // ⚠️ 문구(`rooms`)는 원본이 고정이라 마크업에 정적으로 둔다.
  LayoutMapMapper.prototype.mapHero = function () {
    var self = this;
    var hero = this.getSection().hero || {};

    var images = this.getSelectedImages(hero.images || []).filter(function (img) {
      return img && img.url;
    });
    var url = images.length ? images[0].url : '';

    // 히어로 사진이 없으면 첫 객실 대표 사진 → 숙소 대표 사진 순으로 떨어뜨린다.
    // 배경이 이 구간의 전부라 비면 500px 짜리 빈 띠가 된다.
    if (!url) {
      var rts = this.getRoomtypes();
      for (var i = 0; i < rts.length && !url; i++) url = this.getRoomThumbUrl(rts[i]);
    }
    if (!url) {
      var pick = this.pickPropertyImage(['thumbnail', 'exterior']);
      url = pick ? pick.url : '';
    }

    document.querySelectorAll('[data-layout-hero]').forEach(function (el) {
      self.setBackground(el, url, '객실 이미지');
    });
  };

  // ── MAPPER: 목록 문구 ───────────────────────────────────
  LayoutMapMapper.prototype.mapIntro = function () {
    var about = this.getSection().about || {};
    this.setCopySlot('[data-layout-room-title]', about.title);
    this.setCopySlot('[data-layout-room-description]', about.description);
  };

  // ── MAPPER: 배치도 ──────────────────────────────────────
  //
  // 원본 `.main_room` 아래 `.wide_img` 구간이다 — `Layout` 제목 + `{숙소명} 배치도` +
  // 배치도 그림 한 장. 그림은 `pages.layoutMap.sections[0].about.images[0]` 에서 온다
  // (같은 블록의 title/description 은 위 `.main_room` 제목이 이미 쓴다).
  //
  // ⚠️ 여기 `.wide_img` 는 객실 상세의 것과 **다르다** — 상세는 `.main_bnr` 안이라
  //    비율 박스 + 배경 이미지지만, 여기는 `.inner > <img>` 를 그대로 흘려보낸다.
  //    배치도는 세로로 긴 도면일 수 있어 비율을 고정하면 잘린다.
  //
  // ⚠️ **그림이 없어도 구간을 숨기지 않는다.** 템플릿 규약대로 매핑 위치 안내용
  //    placeholder 를 세운다 — 업주가 백오피스에서 넣을 자리를 알 수 있어야 한다.
  //    URL 이 있는데 404/차단인 경우도 `setImage` 가 placeholder 로 떨어뜨린다.
  //    (객실 상세의 **평면도**는 반대로 없으면 구간째 숨긴다 — 사용자 판단 2026-09-15.)
  LayoutMapMapper.prototype.mapLayoutImage = function () {
    var about = this.getSection().about || {};
    var images = this.getSelectedImages(about.images || []).filter(function (img) {
      return img && img.url;
    });
    var url = images.length ? images[0].url : '';

    document.querySelectorAll('[data-layout-map-image]').forEach(function (img) {
      // ⚠️ 배치도는 `.inner` 폭(1280px)을 꽉 채운다. 기본 SVG 비율(4:3)이면
      //    높이가 960px 이 되어 글씨가 64px 까지 커진다.
      //    도면답게 가로로 넓은 캔버스(1280×420)를 쓰고 비율도 낮춘다.
      ImageHelpers.setImage(img, url, '배치도', null, { w: 1280, h: 420, fontRatio: 0.06 });
    });
  };

  document.addEventListener('DOMContentLoaded', function () {
    if (window.previewHandler) return;
    new LayoutMapMapper().initialize();
  });

  global.LayoutMapMapper = LayoutMapMapper;
})(window);
