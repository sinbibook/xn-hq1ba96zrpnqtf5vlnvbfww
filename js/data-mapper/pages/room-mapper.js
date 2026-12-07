(function (global) {
  'use strict';

  // ⚠️ `.main_bnr ul li` 는 `nth-of-type` 이 **6번째까지만** 폭을 준다.
  //    7번째부터는 폭 규칙이 없어 레이아웃이 무너진다.
  var BNR_MAX = 6;

  function RoomMapper() {
    BaseDataMapper.call(this);
  }
  RoomMapper.prototype = Object.create(BaseDataMapper.prototype);
  RoomMapper.prototype.constructor = RoomMapper;

  RoomMapper.prototype.mapPage = function () {
    var rt = this.getCurrentRoomtype();
    if (!rt) return;

    this.mapHero(rt);
    // 객실 탭 — 현재 객실을 활성으로. 그룹에 속하면 그룹 멤버 전체가 전개된다.
    this.renderRoomTabs('[data-room-tabs]', rt.id);
    this.mapRoomInfo(rt);
    this.mapBnr(rt);
    this.mapFloorplan(rt);
    // `data-property-caption="{name}의 평면도 입니다."` 같은 문장 치환
    this.applyPropertyCaptions();

    if (typeof window.initRoomSwipers === 'function') window.initRoomSwipers();
  };

  // ── 현재 객실 ───────────────────────────────────────────
  //
  // ⚠️ `?room_id=` 가 없거나 못 찾으면 **첫 객실**로 떨어진다.
  //    헤더 ROOMS 대메뉴가 그룹명을 걸 때 그룹의 첫 객실로 보내는데,
  //    링크가 깨진 상태로 들어와도 빈 페이지가 되지 않게 한다.
  RoomMapper.prototype.getRoomIdFromUrl = function () {
    var m = /[?&]room_id=([^&#]*)/.exec(window.location.search || '');
    return m ? decodeURIComponent(m[1]) : '';
  };

  RoomMapper.prototype.getCurrentRoomtype = function () {
    var roomtypes = this.getRoomtypes();
    if (!roomtypes.length) return null;

    var id = String(this.getRoomIdFromUrl() || '');
    if (id) {
      for (var i = 0; i < roomtypes.length; i++) {
        if (String(roomtypes[i].id) === id) return roomtypes[i];
      }
    }
    return roomtypes[0];
  };

  RoomMapper.prototype.getSection = function (rt) {
    var list = this.getPages().room || [];
    for (var i = 0; i < list.length; i++) {
      if (String(list[i].id) === String(rt.id)) {
        return (list[i].sections && list[i].sections[0]) || {};
      }
    }
    return {};
  };

  RoomMapper.prototype.setCopySlot = function (selector, value) {
    var text = this.cleanText(value || '');
    document.querySelectorAll(selector).forEach(function (el) {
      el.textContent = text;
      el.style.display = text ? '' : 'none';
    });
  };

  // 평면도는 히어로·그리드에서 빼야 한다 — 도면이 사진 사이에 섞이면 안 된다.
  // 원본 히어로는 객실 사진(interior)을 처음부터 돈다 — 목록 카드 컷(thumbnail)이 맨 앞에 서면
  // 첫 장이 달라지므로 interior 를 먼저 둔다. 마커 사본은 getRoomtypeImages 가 뺀다.
  RoomMapper.prototype.getPhotoImages = function (rt, skipExterior) {
    var floor = {};
    this.getRoomFloorplanImages(rt).forEach(function (img) {
      if (img && img.url) floor[img.url] = true;
    });

    var list = []
      .concat(this.getRoomtypeImages(rt, 'roomtype_interior'))
      .concat(this.getRoomtypeImages(rt, 'roomtype_thumbnail'))
      .concat(skipExterior ? [] : this.getRoomtypeImages(rt, 'roomtype_exterior'));

    // 카테고리가 하나도 없는 응답에 대비한 폴백 — isSelected 만 본다
    if (!list.length) list = this.getSelectedImages(rt.images || []);

    var seen = {};
    return list.filter(function (img) {
      if (!img || !img.url || floor[img.url] || seen[img.url]) return false;
      seen[img.url] = true;
      return true;
    });
  };

  /* 조각컷(가로 배너 1 + 그리드 6) — 크롤러가 원본이 고른 7장을 객실 "컨셉 및 외경"
     (roomtype_exterior)에 [가로, 그리드 0~5] 순서대로 담는다. 백오피스 그 칸에서 직원이 바꿀 수 있다.
     예전 임포트분(2026-12-03 이전)은 interior 의 `@room_wide` / `@room_bnr:N` 표시로만 담아
     외경이 비어 있다 → 외경이 1장 이하면 예전 규칙(표시 → 사진 앞장)을 그대로 쓴다. KIDS3 · J · D2 와 같은 방식. */
  RoomMapper.prototype.getRoomPieces = function (rt) {
    var ext = this.getRoomtypeImages(rt, 'roomtype_exterior').filter(function (img) {
      return img && img.url;
    });
    if (ext.length < 2) return null;
    return { wide: ext[0], cells: ext.slice(1, 1 + BNR_MAX) };
  };

  // 조각컷을 외경에서 읽으면 슬라이더에는 외경을 섞지 않는다 (원본 슬라이더 = 객실 사진만)
  RoomMapper.prototype.getSliderImages = function (rt) {
    var images = this.getPhotoImages(rt, !!this.getRoomPieces(rt));
    return images.length ? images : this.getPhotoImages(rt);
  };

  // ── MAPPER: 히어로 슬라이더 ──────────────────────────────
  RoomMapper.prototype.mapHero = function (rt) {
    var self = this;
    var images = this.getSliderImages(rt);

    document.querySelectorAll('[data-room-hero-slides]').forEach(function (wrapper) {
      wrapper.innerHTML = '';
      var list = images.length ? images : [{ url: '' }];
      list.forEach(function (img) {
        var slide = document.createElement('div');
        slide.className = 'swiper-slide';
        self.setBackground(slide, img.url, '객실 이미지', { fontRatio: 0.024 });
        wrapper.appendChild(slide);
      });
    });
  };

  // ── MAPPER: 객실 정보 표 ────────────────────────────────
  //
  // ⚠️ **PC 표와 모바일 표는 열 구성이 다르다.**
  //      PC   : 객실명 / 기준 / 최대 / 유형 / 평형            (5열)
  //      모바일: 객실명(colspan 2) / 기준 / 최대 / 유형(colspan 2)  — 평형이 없다
  //    한 벌만 만들면 한쪽 표의 열이 어긋난다.
  RoomMapper.prototype.mapRoomInfo = function (rt) {
    var section = this.getSection(rt);
    var hero = section.hero || {};
    var room = this.findRoomById(rt.id) || {};
    var name = this.getRoomtypeName(rt);

    this.setCopySlot('[data-room-title]', name);
    this.setCopySlot('[data-room-description]', hero.description);

    var base =
      room.baseOccupancy === null || room.baseOccupancy === undefined ? '' : room.baseOccupancy;
    var max =
      room.maxOccupancy === null || room.maxOccupancy === undefined ? '' : room.maxOccupancy;
    var structure = this.formatRoomStructure(room);
    // ⚠️ `toPyeong()` 은 **m² → 평** 변환이다(`n / 3.305785`).
    //    `sizePyeong` 은 이미 평 단위라 그대로 넘기면 3.3 으로 또 나눠진다
    //    (45평 → 13.6평). 평 값이 있으면 변환 없이 쓰고, 없을 때만 `size`(m²)를 변환한다.
    var pyeong = '';
    if (room.sizePyeong !== null && room.sizePyeong !== undefined && room.sizePyeong !== '') {
      pyeong = Number(room.sizePyeong).toFixed(2) + '평';
    } else if (room.size) {
      pyeong = this.toPyeong(room.size);
    }

    function cell(text, colspan, wrapSpan) {
      var td = document.createElement('td');
      if (colspan) td.setAttribute('colspan', String(colspan));
      if (wrapSpan) {
        var span = document.createElement('span');
        span.textContent = text;
        td.appendChild(span);
      } else {
        td.textContent = text;
      }
      return td;
    }

    document.querySelectorAll('[data-room-table-pc]').forEach(function (tbody) {
      tbody.innerHTML = '';
      var tr = document.createElement('tr');
      [cell(name), cell(base), cell(max), cell(structure), cell(pyeong)].forEach(function (td) {
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });

    document.querySelectorAll('[data-room-table-m]').forEach(function (tbody) {
      tbody.innerHTML = '';
      var tr = document.createElement('tr');
      // 모바일 객실명은 원본이 <span> 으로 한 번 감싼다(줄바꿈 제어용)
      [cell(name, 2, true), cell(base), cell(max), cell(structure, 2)].forEach(function (td) {
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });

    // 집기품목 — 없으면 <li> 를 만들지 않는다(빈 줄 여백이 남는다)
    var amenities = (rt.amenities || room.amenities || []).filter(function (v) {
      return String(v || '').trim();
    });
    document
      .querySelectorAll('[data-room-amenities-pc], [data-room-amenities-m]')
      .forEach(function (ul) {
        ul.innerHTML = '';
        if (!amenities.length) return;
        var li = document.createElement('li');
        var strong = document.createElement('strong');
        strong.textContent = '집기품목';
        li.appendChild(strong);
        li.appendChild(document.createTextNode(' : ' + amenities.join(', ')));
        ul.appendChild(li);
      });

    var bookingUrl = this.getBookingUrl();
    var hasBooking = bookingUrl && bookingUrl !== '#!';
    document.querySelectorAll('[data-booking-wrap]').forEach(function (el) {
      // 푸터의 모바일 알약도 같은 속성을 쓰므로 표 안쪽만 건드린다
      if (!el.closest('.table_box')) return;
      el.style.display = hasBooking ? '' : 'none';
    });
  };

  // ── MAPPER: 객실 사진 (`.wide_img` + 그리드) ────────────
  //
  // ⚠️ index 와 달리 `.wide_img`(가로 1장)가 제목 **위**에 온다.
  // ⚠️ 그리드는 최대 6칸이다. 장수에 따라 줄이 안 맞으므로 `ul[data-cols]` 를 찍는다.
  RoomMapper.prototype.mapBnr = function (rt) {
    var self = this;
    var images = this.getSliderImages(rt);
    var pieces = this.getRoomPieces(rt);
    var nameEn = this.getPropertyNameEn();
    var name = this.getPropertyName();

    // ⚠️ **사진이 없어도 구간을 숨기지 않는다.** 원본 고정 칸 수만큼 매핑 위치
    //    안내용 placeholder 를 세운다(배치도·지도와 같은 방침).
    //    사용자 판단 2026-09-16.

    // 원본은 가로 배너 1장 + 그리드 6칸에 **손으로 고른 사진**을 넣는다(객실 사진 순서와 무관).
    // 크롤러가 남긴 마커 사본(room_wide / room_bnr:N)이 1순위, 없으면 가로는 첫 장 · 그리드는 그 다음부터.
    // 컨셉 및 외경(2장 이상) → 예전 표시(room_wide / room_bnr:N) → 사진 앞장 순
    var wideMarked = pieces ? pieces.wide : this.pickMarkedPhotos(rt.images, 'room_wide')[0];
    var wide = wideMarked || images[0];
    document.querySelectorAll('[data-room-wide-image]').forEach(function (el) {
      self.setBackground(el, wide ? wide.url : '', '객실 이미지');
    });

    // 원본 문구: `우리 가족만의 특별한 순간, {숙소명}과 함께 하세요.`
    // ⚠️ 원본은 **조사를 고정으로 「과」** 로 박아 둔다. pine 은 받침 없는
    //    「파인트리 키즈 풀빌라」에도 「과」를 붙여 「풀빌라과 함께」가 된다(오타).
    //    숙소명을 백오피스에서 받는 템플릿은 그대로 두면 절반이 어색해지므로
    //    `withJosa` 로 받침을 보고 「과/와」를 고른다.
    this.setCopySlot('[data-room-bnr-title]', nameEn || name);
    this.setCopySlot(
      '[data-room-bnr-description]',
      name ? '우리 가족만의 특별한 순간, ' + this.withJosa(name, '과/와') + ' 함께 하세요.' : ''
    );

    var rest = pieces ? pieces.cells : this.pickMarkedPhotos(rt.images, 'room_bnr').slice(0, BNR_MAX);
    if (!rest.length) rest = images.slice(1, 1 + BNR_MAX);
    // 한 장도 없으면 원본 고정 칸 수(6칸)만큼 빈 칸을 세운다
    if (!rest.length) rest = new Array(BNR_MAX).fill({ url: '' });
    document.querySelectorAll('[data-room-bnr-list]').forEach(function (list) {
      list.innerHTML = '';
      list.setAttribute('data-cols', String(rest.length));
      rest.forEach(function (img) {
        var li = document.createElement('li');
        self.setBackground(li, img.url, '객실 이미지');
        list.appendChild(li);
      });
    });
  };

  // ── MAPPER: 객실 평면도 ─────────────────────────────────
  //
  // 도면은 `roomtypes[].images[]` 중 `category` 가 `floorplan` 계열인 것이다.
  // ⚠️ **도면이 없으면 제목·설명·이미지 영역을 통째로 숨긴다.**
  //    이미지만 비우면 `Floor Plan` 제목과 빈 회색 박스가 남는다.
  RoomMapper.prototype.mapFloorplan = function (rt) {
    var self = this;
    var image = this.getRoomFloorplanImage(rt);
    var url = image && image.url ? image.url : '';

    document.querySelectorAll('[data-room-floorplan-section]').forEach(function (el) {
      el.style.display = url ? '' : 'none';
    });
    if (!url) return;

    document.querySelectorAll('[data-room-floorplan-image]').forEach(function (el) {
      self.setBackground(el, url, '객실 평면도');
    });
  };

  document.addEventListener('DOMContentLoaded', function () {
    if (window.previewHandler) return;
    new RoomMapper().initialize();
  });

  global.RoomMapper = RoomMapper;
})(window);
