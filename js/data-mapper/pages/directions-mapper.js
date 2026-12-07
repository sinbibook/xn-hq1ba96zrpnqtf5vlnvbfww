(function (global) {
  'use strict';

  function DirectionsMapper() {
    BaseDataMapper.call(this);
  }
  DirectionsMapper.prototype = Object.create(BaseDataMapper.prototype);
  DirectionsMapper.prototype.constructor = DirectionsMapper;

  DirectionsMapper.prototype.mapPage = function () {
    this.mapHero();
    this.mapIntro();
    this.mapAddress();
    this.mapNotice();
    this.mapKakaoMap();
    this.applyPropertyCaptions();
  };

  DirectionsMapper.prototype.getSection = function () {
    var page = this.getPages().directions || {};
    return (page.sections && page.sections[0]) || {};
  };

  DirectionsMapper.prototype.setCopySlot = function (selector, value) {
    var text = this.cleanText(value || '');
    document.querySelectorAll(selector).forEach(function (el) {
      el.textContent = text;
      el.style.display = text ? '' : 'none';
    });
  };

  DirectionsMapper.prototype.mapHero = function () {
    var self = this;
    var hero = this.getSection().hero || {};
    var images = this.getSelectedImages(hero.images || []).filter(function (img) {
      return img && img.url;
    });
    var url = images.length ? images[0].url : '';

    // 히어로가 배경 한 장뿐이라 비면 빈 띠가 된다. 외경 → 숙소 대표 순으로 떨어뜨린다.
    if (!url) {
      var pick = this.pickPropertyImage(['exterior', 'thumbnail', 'surrounding']);
      url = pick ? pick.url : '';
    }
    document.querySelectorAll('[data-directions-hero]').forEach(function (el) {
      self.setBackground(el, url, '숙소 이미지');
    });
  };

  DirectionsMapper.prototype.mapIntro = function () {
    var notice = this.getSection().notice || {};
    this.setCopySlot('[data-directions-title]', notice.title || '오시는길');
    this.setCopySlot('[data-directions-description]', '펜션으로 오시는 경로를 안내해드립니다.');
  };

  // 지도 아래 주소 한 줄. 원본은 `주소 : {주소}` 형태다.
  DirectionsMapper.prototype.mapAddress = function () {
    var prop = this.getProperty();
    var addr = this.firstText(prop.address, (prop.businessInfo || {}).businessAddress);
    this.setCopySlot('[data-directions-address]', addr ? '주소 : ' + addr : '');
  };

  // ── 교통편 안내 ─────────────────────────────────────────
  //
  // 원본은 `Car`(자가용) / `Public Transportation`(대중교통) 2개의 `dl.location_info` 다.
  // **개수가 가변이다** — pine 은 1개뿐이다.
  //
  // ⚠️ 백오피스에 교통편 전용 배열이 없다. `notice.description` 한 덩어리로 내려오므로
  //    `[영문 / 한글]` 머리말로 나뉜 블록을 파싱해 `dl` 을 만든다.
  //    머리말이 없으면 통째로 한 블록(`Location` / `오시는길`)으로 만든다.
  // ⚠️ `dd` 안의 `※` 로 시작하는 줄은 원본이 `<em>` 으로 따로 뽑는다(작은 회색 글씨).
  DirectionsMapper.prototype.parseNotice = function (text) {
    var raw = this.cleanText(text || '');
    if (!raw) return [];

    var blocks = [];
    var current = null;
    raw.split(/\r?\n/).forEach(function (line) {
      var head = /^\[([^\]]*)\]\s*$/.exec(line.trim());
      if (head) {
        var parts = head[1].split('/');
        current = {
          en: (parts[0] || '').trim(),
          ko: (parts[1] || '').trim(),
          body: [],
          note: []
        };
        blocks.push(current);
        return;
      }
      if (!line.trim()) return;
      if (!current) {
        current = { en: 'Location', ko: '오시는길', body: [], note: [] };
        blocks.push(current);
      }
      if (/^※/.test(line.trim())) current.note.push(line.trim());
      else current.body.push(line.trim());
    });
    return blocks;
  };

  DirectionsMapper.prototype.mapNotice = function () {
    var self = this;
    var notice = this.getSection().notice || {};
    var blocks = this.parseNotice(notice.description);

    document.querySelectorAll('[data-directions-info]').forEach(function (host) {
      host.innerHTML = '';
      blocks.forEach(function (b) {
        if (!b.body.length && !b.note.length) return;

        var dl = document.createElement('dl');
        dl.className = 'location_info';

        var dt = document.createElement('dt');
        if (b.en) {
          var h4 = document.createElement('h4');
          h4.textContent = b.en;
          dt.appendChild(h4);
        }
        if (b.ko) {
          var p = document.createElement('p');
          p.textContent = b.ko;
          dt.appendChild(p);
        }
        dl.appendChild(dt);

        var dd = document.createElement('dd');
        if (b.body.length) {
          var bp = document.createElement('p');
          // nl2br 이 이스케이프까지 하므로 innerHTML 에 넣어도 안전하다
          bp.innerHTML = self.nl2br(b.body.join('\n'));
          dd.appendChild(bp);
        }
        // ※ 주의 문구는 원본이 <em> 으로 따로 뽑는다. 없으면 만들지 않는다.
        if (b.note.length) {
          var em = document.createElement('em');
          em.innerHTML = self.nl2br(b.note.join('\n'));
          dd.appendChild(em);
        }
        dl.appendChild(dd);
        host.appendChild(dl);
      });
    });
  };

  // ⚠️ 원본은 다음 「지도 퍼가기」 위젯(`root_daum_roughmap`)이라 사이트별 key 가
  //    마크업에 박혀 있다. 템플릿은 좌표로 그리는 Kakao SDK 로 바꿨다.
  DirectionsMapper.prototype.mapKakaoMap = function () {
    var self = this;
    var container = document.getElementById('kakao-map');
    if (!container) return;

    var prop = this.getProperty();
    var lat = Number(prop.latitude);
    var lng = Number(prop.longitude);

    // 좌표가 없어도 영역은 유지한다. 안을 비우면 빈 띠가 되어 페이지가 무너진 것처럼 보인다.
    if (!lat || !lng || isNaN(lat) || isNaN(lng)) {
      ImageHelpers.applyBackgroundPlaceholder(container, '지도');
      return;
    }
    container.classList.remove('empty-image-placeholder');
    container.style.backgroundImage = '';

    function createMap() {
      try {
        var position = new kakao.maps.LatLng(lat, lng);

        if (self._kakaoMap) {
          self._kakaoMap.setCenter(position);
          self._kakaoMap.relayout();
          if (self._kakaoMarker) self._kakaoMarker.setPosition(position);
          return;
        }

        self._kakaoMap = new kakao.maps.Map(container, { center: position, level: 4 });
        self._kakaoMarker = new kakao.maps.Marker({ position: position });
        self._kakaoMarker.setMap(self._kakaoMap);

        // 지도가 숨겨진 상태로 생성되면 크기를 0 으로 잡는다. 노출 후 다시 계산한다.
        window.addEventListener('resize', function () {
          if (!self._kakaoMap) return;
          self._kakaoMap.relayout();
          self._kakaoMap.setCenter(position);
        });
      } catch (e) {
        console.error('[directions] kakao map init failed:', e);
      }
    }

    if (window.kakao && window.kakao.maps && window.kakao.maps.load) {
      window.kakao.maps.load(createMap);
    }
  };

  document.addEventListener('DOMContentLoaded', function () {
    // 초기화 주체는 preview-handler 다. 중복 실행을 막는다.
    if (window.previewHandler) return;
    new DirectionsMapper().initialize();
  });

  global.DirectionsMapper = DirectionsMapper;
})(window);
