(function (global) {
  'use strict';

  function NearbyAttractionsMapper() {
    BaseDataMapper.call(this);
  }
  NearbyAttractionsMapper.prototype = Object.create(BaseDataMapper.prototype);
  NearbyAttractionsMapper.prototype.constructor = NearbyAttractionsMapper;

  NearbyAttractionsMapper.prototype.mapPage = function () {
    var section = this.getSection();

    // enabled=false (또는 섹션 자체가 없음) → 404 리다이렉트.
    // 헤더 TRAVEL 대메뉴도 header-footer-mapper 가 같은 기준으로 숨긴다.
    if (!section || section.enabled === false) {
      // ⚠️ `?from=` 을 남긴다. 프리뷰에서 업주가 다시 「노출」로 바꾸면
      //    `js/pages/not-found.js` 가 이 값을 보고 원래 페이지로 되돌린다.
      window.location.href = '404.html?from=nearby-attractions';
      return;
    }

    this.mapHero();
    this.mapIntro();
    this.mapList();
    this.applyPropertyCaptions();
  };

  NearbyAttractionsMapper.prototype.getSection = function () {
    var page = this.getPages().nearbyAttractions || {};
    return (page.sections && page.sections[0]) || {};
  };

  NearbyAttractionsMapper.prototype.setCopySlot = function (selector, value) {
    var text = this.cleanText(value || '');
    document.querySelectorAll(selector).forEach(function (el) {
      el.textContent = text;
      el.style.display = text ? '' : 'none';
    });
  };

  NearbyAttractionsMapper.prototype.mapHero = function () {
    var self = this;
    var hero = this.getSection().hero || {};
    var images = this.getSelectedImages(hero.images || []).filter(function (img) {
      return img && img.url;
    });
    var url = images.length ? images[0].url : '';

    // 히어로가 배경 한 장뿐이라 비면 빈 띠가 된다. 주변 사진 → 숙소 대표 순으로 떨어뜨린다.
    if (!url) {
      var pick = this.pickPropertyImage(['surrounding', 'thumbnail', 'exterior']);
      url = pick ? pick.url : '';
    }
    document.querySelectorAll('[data-nearby-hero]').forEach(function (el) {
      self.setBackground(el, url, '주변 이미지');
    });
  };

  NearbyAttractionsMapper.prototype.mapIntro = function () {
    var about = this.getSection().about;
    // `about` 이 배열(항목 목록)이라 소개 문구는 따로 없다. 원본 고정 문구를 쓴다.
    var intro = Array.isArray(about) ? {} : about || {};
    this.setCopySlot('[data-nearby-title]', intro.title || '주변여행지');
    this.setCopySlot(
      '[data-nearby-description]',
      intro.description || '펜션 근처의 관광지 정보를 확인해보세요.'
    );
  };

  // ── 주변여행지 목록 ─────────────────────────────────────
  //
  // 마크업: `li > div > .img_box > img + .txt_box > h4 + p.cont(> span 출처) + em(거리)`
  //
  // ⚠️ `.img_box` 는 **`<img>` 다**(배경이 아니다). index 카드와 구조가 다르다.
  // ⚠️ 백오피스에 「출처」·「거리」 전용 필드가 없다. `description` 한 덩어리로 내려오므로
  //    본문만 `p.cont` 에 넣고 `<span>` / `<em>` 은 **만들지 않는다** — 빈 요소를 남기면
  //    `margin-top:2em` / 폰트 크기만큼 여백이 뜬다.
  // ⚠️ 항목이 하나도 없으면 `<ul>` 을 비워 둔다(제목은 남는다). `enabled` 가 꺼지면
  //    헤더 TRAVEL 대메뉴째 사라지므로 이 페이지에 들어올 경로가 없다.
  NearbyAttractionsMapper.prototype.mapList = function () {
    var self = this;
    var about = this.getSection().about;
    var items = Array.isArray(about) ? about : [];

    document.querySelectorAll('[data-nearby-list]').forEach(function (ul) {
      ul.innerHTML = '';
      items.forEach(function (item) {
        var name = self.cleanText(item.title || '');
        var desc = self.cleanText(item.description || '');
        var images = self.getSelectedImages(item.images || []).filter(function (img) {
          return img && img.url;
        });
        if (!name && !desc && !images.length) return;

        var li = document.createElement('li');
        var box = document.createElement('div');

        var imgBox = document.createElement('div');
        imgBox.className = 'img_box';
        var img = document.createElement('img');
        ImageHelpers.setImage(img, images.length ? images[0].url : '', name || '주변 이미지');
        imgBox.appendChild(img);
        box.appendChild(imgBox);

        var txtBox = document.createElement('div');
        txtBox.className = 'txt_box';
        if (name) {
          var h4 = document.createElement('h4');
          h4.textContent = name;
          txtBox.appendChild(h4);
        }
        if (desc) {
          var p = document.createElement('p');
          p.className = 'cont';
          // nl2br 이 이스케이프까지 하므로 innerHTML 에 넣어도 안전하다
          p.innerHTML = self.nl2br(desc);
          txtBox.appendChild(p);
        }
        box.appendChild(txtBox);

        li.appendChild(box);
        ul.appendChild(li);
      });
    });
  };

  document.addEventListener('DOMContentLoaded', function () {
    if (window.previewHandler) return;
    new NearbyAttractionsMapper().initialize();
  });

  global.NearbyAttractionsMapper = NearbyAttractionsMapper;
})(window);
