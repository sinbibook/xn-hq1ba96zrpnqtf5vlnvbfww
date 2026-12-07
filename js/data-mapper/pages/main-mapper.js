(function (global) {
  'use strict';

  // ⚠️ `.main_bnr` 모자이크는 최대 4칸이다. CSS 가 `nth-of-type(1·4·5)` = 58.5%,
  //    `(2·3·6)` = 39.8% 로 폭을 번갈아 주는데, 5·6번째는 줄이 맞지 않는다
  //    (5장이면 3행에 58.5% 하나만 남는다). 4장에서 끊는다.
  var BNR_MAX = 4;

  function MainMapper() {
    BaseDataMapper.call(this);
  }
  MainMapper.prototype = Object.create(BaseDataMapper.prototype);
  MainMapper.prototype.constructor = MainMapper;

  MainMapper.prototype.mapPage = function () {
    this.mapHeroSlides();
    this.mapAboutBlocks();
    this.mapBnr();

    if (typeof window.initMainSwipers === 'function') window.initMainSwipers();
  };

  MainMapper.prototype.getSection = function () {
    var main = this.getPages().main || {};
    return (main.sections && main.sections[0]) || {};
  };

  function selected(mapper, images) {
    return mapper.getSelectedImages(images || []).filter(function (img) {
      return img && img.url;
    });
  }

  // ── MAPPER: 히어로 슬라이더 ──────────────────────────────
  //
  // ⚠️ **문구와 사진의 출처가 다르다.** 문구(`About`)는 원본 about.html 의 것이라
  //    마크업에 정적으로 두고, 사진은 원본 view.html 히어로(외경 전체)의 자리다.
  //    다만 **데이터는 `pages.main.hero.images` 에서 받는다** — 업주가 백오피스
  //    hero 슬롯으로 직접 고를 수 있어야 하기 때문이다.
  //    비어 있을 때만 `property.images[0].exterior` → `thumbnail` 로 떨어진다.
  //
  // ⚠️ **hero 블록을 슬라이더와 아래 사진 그리드가 같이 쓴다.** 원본도 그렇다 —
  //    view.html 히어로가 외경 전체를 돌고, 아래 `.main_bnr` 이 그중 일부를 다시 쓴다.
  //    그래서 같은 사진이 두 번 보이는 것은 **의도된 동작**이다.
  //
  // ⚠️ 슬라이드는 내용 없는 배경 <div> 다. `<img>` 가 아니다.
  MainMapper.prototype.mapHeroSlides = function () {
    var self = this;

    var images = selected(this, (this.getSection().hero || {}).images);
    if (!images.length) {
      images = this.getPropertyImagesByCategory('exterior').filter(function (img) {
        return img && img.url;
      });
    }
    if (!images.length) {
      images = this.getPropertyImagesByCategory('thumbnail').filter(function (img) {
        return img && img.url;
      });
    }

    document.querySelectorAll('[data-main-hero-slides]').forEach(function (wrapper) {
      wrapper.innerHTML = '';
      var list = images.length ? images : [{ url: '' }];
      list.forEach(function (img) {
        var slide = document.createElement('div');
        slide.className = 'swiper-slide';
        self.setBackground(slide, img.url, '외경 이미지', { fontRatio: 0.024 });
        wrapper.appendChild(slide);
      });
    });
  };

  // 원본 `.about_bnr .txt_box h3` 는 두 톤이다 —
  //   `우리 가족만을 위한 <br><strong>특별한 여행</strong>`
  // 앞줄은 흐린 `#bd9c8c`, `<strong>` 은 브랜드색 `#e59872` + 굵게.
  // 백오피스는 줄바꿈이 섞인 한 덩어리 문자열로 내려주므로
  // **첫 줄은 평문, 나머지 줄은 `<strong>`** 으로 나눠 원본의 두 톤을 재현한다.
  // 한 줄뿐이면 `<strong>` 을 만들지 않는다(전부 흐린 색이 되는 것이 맞다).
  MainMapper.prototype.buildTitle = function (h3, value) {
    h3.textContent = '';
    var lines = String(value || '')
      .split(/\r?\n/)
      .map(function (v) {
        return v.trim();
      })
      .filter(Boolean);
    if (!lines.length) return false;

    h3.appendChild(document.createTextNode(lines[0]));
    if (lines.length > 1) {
      h3.appendChild(document.createElement('br'));
      var strong = document.createElement('strong');
      strong.textContent = lines.slice(1).join(' ');
      h3.appendChild(strong);
    }
    return true;
  };

  // ── MAPPER: pages.main.about[] → `.about_bnr` 반복 ──────
  //
  // 블록 하나 = 큰 사진 1장(우측) + 영문 숙소명 + 제목 + 본문 + 예약 버튼(좌측).
  // ⚠️ `.about_bnr` 은 `flex-direction:row-reverse` 라 DOM 에서 `.img_box` 가
  //    먼저 와도 화면에서는 오른쪽에 놓인다. 순서를 바꾸면 좌우가 뒤집힌다.
  // ⚠️ 제목·본문·사진이 **전부 빈 블록은 건너뛴다** — `padding-top:100px` 짜리
  //    빈 띠가 남는다.
  MainMapper.prototype.mapAboutBlocks = function () {
    var self = this;
    var blocks = this.getSection().about || [];
    var nameEn = this.getPropertyNameEn();
    var bookingUrl = this.getBookingUrl();

    document.querySelectorAll('[data-main-about-blocks]').forEach(function (host) {
      host.innerHTML = '';

      blocks.forEach(function (block) {
        var title = self.cleanText(block.title || '');
        var desc = self.cleanText(block.description || '');
        var images = selected(self, block.images);
        if (!title && !desc && !images.length) return;

        var wrap = document.createElement('div');
        wrap.className = 'about_bnr inner';

        var imgBox = document.createElement('div');
        imgBox.className = 'img_box';
        self.setBackground(imgBox, images.length ? images[0].url : '', title || '숙소 이미지');
        wrap.appendChild(imgBox);

        var txtBox = document.createElement('div');
        txtBox.className = 'txt_box';

        if (nameEn) {
          var h4 = document.createElement('h4');
          h4.textContent = nameEn;
          txtBox.appendChild(h4);
        }

        var h3 = document.createElement('h3');
        if (self.buildTitle(h3, title)) txtBox.appendChild(h3);

        if (desc) {
          var p = document.createElement('p');
          // 줄바꿈을 <br> 로 살린다 — 원본도 <br> 로 줄을 나눈다.
          // nl2br 이 이스케이프까지 하므로 innerHTML 에 넣어도 안전하다.
          p.innerHTML = self.nl2br(desc);
          txtBox.appendChild(p);
        }

        // 예약 URL 이 없으면 버튼째 만들지 않는다(테두리만 남은 빈 버튼이 된다).
        // ⚠️ getBookingUrl() 은 값이 없을 때 빈 문자열이 아니라 `'#!'` 를 돌려준다 —
        //    truthy 라 `if (bookingUrl)` 만으로는 걸러지지 않는다.
        if (bookingUrl && bookingUrl !== '#!') {
          var btnWrap = document.createElement('div');
          btnWrap.className = 'btn_wrap';
          var a = document.createElement('a');
          a.className = 'btn_reserve';
          a.href = bookingUrl;
          a.target = '_blank';
          a.rel = 'noopener';
          a.textContent = '예약하기';
          btnWrap.appendChild(a);
          txtBox.appendChild(btnWrap);
        }

        wrap.appendChild(txtBox);
        host.appendChild(wrap);

        // 원본 about.html 은 소개 블록 아래에 사진 4칸(.main_bnr)이 따로 있다 (pine: 외경 1 + 객실 3).
        // 블록 사진 2장째부터를 그 4칸으로 쓴다 — 1장째는 위 큰 사진. 2장째가 없으면 칸을 만들지 않는다
        // (외경보기 4칸은 아래 [data-main-bnr-section] 이 따로 그린다).
        var cuts = images.slice(1, 1 + BNR_MAX);
        if (cuts.length) {
          var bnr = document.createElement('div');
          bnr.className = 'main_bnr main_bnr_about';
          var ul = document.createElement('ul');
          ul.className = 'bnr_wrap inner';
          ul.setAttribute('data-cols', String(cuts.length));
          cuts.forEach(function (img) {
            var li = document.createElement('li');
            self.setBackground(li, img.url, title || '숙소 이미지');
            ul.appendChild(li);
          });
          bnr.appendChild(ul);
          host.appendChild(bnr);
        }
      });
    });
  };

  // ── MAPPER: pages.main.hero → `.main_bnr` 사진 그리드 ───
  //
  // 문구(title / description)와 사진(images 1~4장)을 모두 hero 블록에서 가져온다.
  // ⚠️ 위 히어로 슬라이더와 **같은 블록**이다 — 슬라이더는 전부 돌고 여기는 앞 4장을
  //    쓴다. 원본 view.html 도 히어로가 외경 전체를 돌고 본문이 그중 일부를 재사용한다.
  // ⚠️ 서브 페이지의 `.main_bnr` 은 index 와 달리 링크도 `.txt_box` 도 없다.
  // ⚠️ 장수에 따라 줄이 안 맞으므로 `ul[data-cols]` 를 찍는다(CSS 가 1장·3장 보정).
  // ⚠️ **사진이 없어도 구간을 숨기지 않는다.** 템플릿 규약대로 원본 고정 칸 수만큼
  //    매핑 위치 안내용 placeholder 를 세운다 — 업주가 백오피스에서 넣을 자리를
  //    알 수 있어야 한다. (배치도·지도와 같은 방침. 사용자 판단 2026-09-16)
  MainMapper.prototype.mapBnr = function () {
    var self = this;
    var hero = this.getSection().hero || {};
    // 원본 view.html 이 고른 4칸(main_bnr:N 마커 사본)이 1순위, 없으면 hero.images 앞 4장
    var marked = this.getMarkedExterior('main_bnr');
    var images = (marked.length ? marked : selected(this, hero.images)).slice(0, BNR_MAX);
    // 한 장도 없으면 원본 고정 칸 수(4칸)만큼 빈 칸을 세운다
    var cells = images.length ? images : new Array(BNR_MAX).fill({ url: '' });

    var title = this.cleanText(hero.title || '');
    var desc = this.cleanText(hero.description || '');
    document.querySelectorAll('[data-main-bnr-title]').forEach(function (el) {
      el.textContent = title;
      el.style.display = title ? '' : 'none';
    });
    document.querySelectorAll('[data-main-bnr-description]').forEach(function (el) {
      el.textContent = desc;
      el.style.display = desc ? '' : 'none';
    });

    document.querySelectorAll('[data-main-bnr-list]').forEach(function (list) {
      list.innerHTML = '';
      list.setAttribute('data-cols', String(cells.length));
      cells.forEach(function (img) {
        var li = document.createElement('li');
        self.setBackground(li, img.url, title || '숙소 이미지');
        list.appendChild(li);
      });
    });
  };

  document.addEventListener('DOMContentLoaded', function () {
    // 초기화 주체는 preview-handler 다. 중복 실행을 막는다.
    if (window.previewHandler) return;
    new MainMapper().initialize();
  });

  global.MainMapper = MainMapper;
})(window);
