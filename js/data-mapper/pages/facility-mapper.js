(function (global) {
  'use strict';

  // ⚠️ **원본 시설 페이지는 「배너 1장 + 그리드 2칸」 고정이다.**
  //    리우네 9개 + pine 8개 = 17개 페이지를 전수 대조했고 예외가 없다.
  //    시설마다 사진이 3~5장씩 있는데도 **앞 3장만 쓰고 나머지는 버린다.**
  //    2칸이면 `58.5% + 39.8% + margin 1.667% = 100%` 로 한 줄에 딱 떨어진다.
  //    (객실 상세는 6칸이라 규격이 다르다 — 헷갈리지 말 것.)
  //    사용자 판단 2026-09-15 — 원본 구성을 그대로 따른다.
  var BNR_MAX = 2;

  function FacilityMapper() {
    BaseDataMapper.call(this);
  }
  FacilityMapper.prototype = Object.create(BaseDataMapper.prototype);
  FacilityMapper.prototype.constructor = FacilityMapper;

  FacilityMapper.prototype.mapPage = function () {
    var facilities = this.getFacilities();
    if (!facilities.length) return;

    var current = this.getCurrentFacility(facilities);
    this.renderTabs(facilities, current);
    this.mapHero(current);
    this.mapInfo(current);
    this.mapBnr(current);
    // `data-property-caption` 문장 치환
    this.applyPropertyCaptions();

    if (typeof window.initFacilitySwipers === 'function') window.initFacilitySwipers();
  };

  // ⚠️ `?id=` 가 없거나 못 찾으면 **첫 시설**로 떨어진다.
  //    헤더 SPECIAL 대메뉴가 `facility.html`(쿼리 없이)로 가므로 필수다.
  FacilityMapper.prototype.getCurrentFacility = function (facilities) {
    var m = /[?&]id=([^&#]*)/.exec(window.location.search || '');
    var id = m ? decodeURIComponent(m[1]) : '';
    if (id) {
      for (var i = 0; i < facilities.length; i++) {
        if (String(facilities[i].id) === id) return facilities[i];
      }
    }
    return facilities[0];
  };

  // ⚠️ 원본 설명문은 `<br>` 로 줄을 나눈다. 백오피스는 `\n` 으로 내려주므로
  //    `textContent` 로 넣으면 **줄바꿈이 통째로 사라진다**(한 줄로 눌린다).
  //    여러 줄 슬롯은 `asHtml` 로 `nl2br` 를 태운다(이스케이프까지 해 주므로 안전).
  FacilityMapper.prototype.setCopySlot = function (selector, value, asHtml) {
    var text = this.cleanText(value || '');
    var html = asHtml ? this.nl2br(text) : '';
    document.querySelectorAll(selector).forEach(function (el) {
      if (asHtml) el.innerHTML = html;
      else el.textContent = text;
      el.style.display = text ? '' : 'none';
    });
  };

  // 원본이 고른 컷의 마커 사본(special_wide / special_gallery / special_card)은 뺀다 — 그 자리에서만 읽는다.
  FacilityMapper.prototype.facilityImages = function (facility) {
    var self = this;
    return this.getSelectedImages((facility && facility.images) || []).filter(function (img) {
      return img && img.url && !self.isMarkedPhoto(img);
    });
  };

  // ── 시설 탭 ─────────────────────────────────────────────
  //
  // ⚠️ 객실 탭과 마크업은 같지만 **고정 첫 칸이 없다** — 첫 시설이 곧 첫 칸이다.
  //    그래서 `base-mapper.renderRoomTabs` 를 쓰지 않고 여기서 직접 만든다.
  // ⚠️ Swiper 가 아니라 `display:inline-block` 평면 목록이다. `swiper-slide` 금지.
  FacilityMapper.prototype.renderTabs = function (facilities, current) {
    var self = this;
    document.querySelectorAll('[data-facility-tabs]').forEach(function (ul) {
      ul.innerHTML = '';
      facilities.forEach(function (f) {
        var name = self.cleanText(f.name || '');
        if (!name) return;
        var li = document.createElement('li');
        if (current && String(f.id) === String(current.id)) li.classList.add('on');
        var a = document.createElement('a');
        a.href = './facility.html?id=' + encodeURIComponent(f.id);
        a.textContent = name;
        a.title = name; // 탭 폭이 좁으면 잘리므로 전체 문구를 툴팁으로 남긴다
        li.appendChild(a);
        ul.appendChild(li);
      });
    });
  };

  // ── 히어로 슬라이더 ─────────────────────────────────────
  FacilityMapper.prototype.mapHero = function (facility) {
    var self = this;
    var images = this.facilityImages(facility);

    document.querySelectorAll('[data-facility-hero-slides]').forEach(function (wrapper) {
      wrapper.innerHTML = '';
      var list = images.length ? images : [{ url: '' }];
      list.forEach(function (img) {
        var slide = document.createElement('div');
        slide.className = 'swiper-slide';
        self.setBackground(slide, img.url, '시설 이미지', { fontRatio: 0.024 });
        wrapper.appendChild(slide);
      });
    });
  };

  // ── 시설 정보 ───────────────────────────────────────────
  //
  // ⚠️ h4 는 **고정 문구 `Special Point`** 다(마크업에 정적으로 둔다).
  //    원본은 시설 영문명(`Swimming Pool` 등)을 넣지만 **백오피스가 내려주지 않는다.**
  //    `facilities[].nameEn` 슬롯은 스키마에 있어도 비어서 온다.
  // ⚠️ 이용안내가 없으면 `.special_cont` 를 **블록째 숨긴다.**
  //    원본 special9 도 값이 없어 이 블록을 주석 처리해 뒀다.
  FacilityMapper.prototype.mapInfo = function (facility) {
    this.setCopySlot('[data-facility-name]', facility.name);
    this.setCopySlot('[data-facility-description]', facility.description, true);

    var guide = this.cleanText(facility.usageGuide || '');
    document.querySelectorAll('[data-facility-guide-wrap]').forEach(function (el) {
      el.style.display = guide ? '' : 'none';
    });
    this.setCopySlot('[data-facility-guide]', guide, true);

    var bookingUrl = this.getBookingUrl();
    var hasBooking = bookingUrl && bookingUrl !== '#!';
    document.querySelectorAll('[data-booking-wrap]').forEach(function (el) {
      // 푸터의 모바일 알약도 같은 속성을 쓰므로 표 안쪽만 건드린다
      if (!el.closest('.table_wrap')) return;
      el.style.display = hasBooking ? '' : 'none';
    });
  };

  // ── 시설 사진 ───────────────────────────────────────────
  //
  // 가로 배너 1장 + 그리드 2칸. 사진이 3장보다 많아도 앞 3장만 쓴다(원본과 같다).
  // ⚠️ 사진이 2장뿐이면 그리드가 1칸이 되어 오른쪽 40%가 빈다.
  //    원본에는 없는 상황이지만 백오피스 사진 수는 가변이므로 `ul[data-cols]` 보정을 남겨둔다.
  FacilityMapper.prototype.mapBnr = function (facility) {
    var self = this;
    var images = this.facilityImages(facility);
    var nameEn = this.getPropertyNameEn();
    var name = this.getPropertyName();

    // ⚠️ **사진이 없어도 구간을 숨기지 않는다.** 원본 고정 칸 수만큼 매핑 위치
    //    안내용 placeholder 를 세운다(배치도·지도와 같은 방침).
    //    사용자 판단 2026-09-16.
    // 원본은 가로 배너 1장 + 그리드 2칸에 **손으로 고른 사진**을 넣는다(시설 사진 순서와 무관).
    // 크롤러가 남긴 마커 사본(special_wide / special_gallery:N)이 1순위, 없으면 앞 3장.
    var wide = this.pickMarkedPhotos(facility.images, 'special_wide')[0] || images[0];
    document.querySelectorAll('[data-facility-wide-image]').forEach(function (el) {
      self.setBackground(el, wide ? wide.url : '', '시설 이미지');
    });

    // 원본 문구는 객실 상세와 **같다** — `{숙소명}과 함께 하세요.`
    // ⚠️ 원본은 조사가 고정 「과」라 받침 없는 숙소명에서 어색해진다. withJosa 로 고른다.
    this.setCopySlot('[data-facility-bnr-title]', nameEn || name);
    this.setCopySlot(
      '[data-facility-bnr-description]',
      name ? '우리 가족만의 특별한 순간, ' + this.withJosa(name, '과/와') + ' 함께 하세요.' : ''
    );

    var rest = this.pickMarkedPhotos(facility.images, 'special_gallery').slice(0, BNR_MAX);
    if (!rest.length) rest = images.slice(1, 1 + BNR_MAX);
    // 한 장도 없으면 원본 고정 칸 수(2칸)만큼 빈 칸을 세운다
    if (!rest.length) rest = new Array(BNR_MAX).fill({ url: '' });
    document.querySelectorAll('[data-facility-bnr-list]').forEach(function (list) {
      list.innerHTML = '';
      list.setAttribute('data-cols', String(rest.length));
      rest.forEach(function (img) {
        var li = document.createElement('li');
        self.setBackground(li, img.url, '시설 이미지');
        list.appendChild(li);
      });
    });
  };

  document.addEventListener('DOMContentLoaded', function () {
    if (window.previewHandler) return;
    new FacilityMapper().initialize();
  });

  global.FacilityMapper = FacilityMapper;
})(window);
