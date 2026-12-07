/* ============================================================
   common.js — 전 페이지 공통 스크립트
   원본 리우네.kr /js/custom.js 의 UI 동작을 옮긴 것.
   (대조: pinetreekids.co.kr — 두 파일은 바이트 단위로 같다)

   - 스크롤 헤더 반전 (`#header.on` 토글)
   - PC 상단 메뉴: `.depth1` 항목별 hover 로 `.depth_box` 열기
   - 모바일 사이드 메뉴(.aside) 열고 닫기 + `.depth_list` 아코디언
   - `.ico_wrap .ico` 스크롤 진입 시 `.on` (토끼가 밀려 들어온다)

   ⚠️ **헤더가 스크롤 반전형이다.** 최상단에서 `.on`(투명 배경 + 흰 글씨),
      스크롤하면 `.on` 을 떼서 흰 배경이 된다. 1024px 미만에서는 항상 `.on` 을
      제거한다. KIDS1 의 「반투명 고정, scroll 핸들러 금지」와 정반대다.

   ⚠️ **`.depth_box` 는 항목별로 열린다.** `#header .depth1` 에 mouseover 하면
      그 항목만 `.on`, `#header` 에서 mouseout 하면 전부 해제다.
      (PET/KIDS1 처럼 전체를 한꺼번에 펼치는 방식이 아니다.)

   ⚠️ **`.hd_lnb_bg` 는 죽은 요소다.** 마크업에는 있는데 CSS 기본 규칙이 없고
      1023px 이하 `display:none !important` 하나뿐이다. 건드리지 않는다.

   원본에서 가져오지 않은 것:
     · **AOS** — `aos.js`/`aos.css` 41KB 를 싣고 `AOS.init()` 까지 부르는데
       마크업에 `data-aos` 속성이 **한 개도 없다**(전 페이지 확인). 완전히 죽었다.
     · **`.scroll_down` 클릭 핸들러** — 대응 마크업이 전 페이지에 없다.
     · **재생/일시정지 버튼** — `.visual_control` / `.swiper-pause` 가 없다.
       이 스킨의 히어로 컨트롤은 좌우 화살표 + `fraction` 페이징뿐이다.

   헤더·푸터는 header-footer-loader.js 가 fetch 로 주입하고, 객실·시설 메뉴는
   매퍼가 나중에 만든다. 그래서 동적으로 생기는 요소는 전부 이벤트 위임으로 잡는다.
   ============================================================ */

$(function () {
  // ── 스크롤 헤더 반전 ───────────────────────────────────
  // 원본 `header_on()` + `$(window).scroll` 의 조합이다.
  //   최상단(scrollTop === 0) → `.on`   : 배경 투명, 로고/메뉴 흰색
  //   스크롤                   → `.on` 제거 : 배경 흰색
  //   1024px 미만              → 항상 `.on` 제거
  //
  // ⚠️ 원본은 헤더가 주입되기 전에 이 함수를 부를 수 있는 구조가 아니었지만,
  //    템플릿은 헤더를 fetch 로 넣으므로 주입 완료 후에도 한 번 더 맞춰야 한다.
  // ⚠️ **투명 헤더는 히어로 위에 얹힐 때만 성립한다.** 흰 글씨 로고·메뉴라
  //    히어로가 없는 페이지(404 등)에서 `.on` 을 주면 **흰 배경 위 흰 글씨**가 되어
  //    메뉴가 통째로 사라진다. 히어로 유무를 보고 분기한다.
  //    (원본에는 히어로 없는 페이지가 없어서 드러나지 않던 자리다.)
  function hasHero() {
    return !!document.querySelector('.visual, .sub_wide_visual');
  }

  function syncHeader() {
    var $header = $('#header');
    if (!$header.length) return;
    if (!hasHero()) {
      $header.removeClass('on');
      return;
    }
    var atTop = $(window).scrollTop() <= 0;
    var isPc = $(window).width() >= 1024;
    $header.toggleClass('on', atTop && isPc);
  }

  $(window).on('scroll resize', syncHeader);
  $(document).on('headerFooterLoaded', syncHeader);
  syncHeader();

  // ── PC 상단 메뉴 ───────────────────────────────────────
  // 항목 하나에 들어가면 그 항목만 열고, 헤더를 벗어나면 전부 닫는다.
  // `.depth_box` 는 `.depth1.on` 이 `visibility/opacity` 로 여는 클래스 방식이다.
  $(document).on('mouseenter', '#header .depth1', function () {
    $('#header .depth1').removeClass('on');
    $(this).addClass('on');
  });
  $(document).on('mouseleave', '#header', function () {
    $('#header .depth1').removeClass('on');
  });

  // ── 모바일 사이드 메뉴 아코디언 ────────────────────────
  // `.aside .depth1` 을 누르면 바로 다음 `.depth_list` 만 열고 나머지는 닫는다.
  $(document).on('click', '.aside .depth1', function () {
    var $me = $(this);
    $('.aside .depth1').not($me).removeClass('on');
    $('.aside .depth_list').not($me.next()).slideUp();
    $me.toggleClass('on').next().slideToggle();
  });

  // ── 사이드 메뉴 열고 닫기 ──────────────────────────────
  // 원본은 `.aside` 와 함께 `.btn_menu` `.logo` 에 `.on` 을 붙인다.
  // 닫기 버튼은 따로 없다 — 같은 햄버거를 다시 누른다.
  $(document).on('click', '.btn_menu', function (e) {
    e.preventDefault();
    var open = !$('.aside').hasClass('on');
    $('.aside, .btn_menu, .logo').toggleClass('on', open);
    $('html, body').css({
      overflow: open ? 'hidden' : 'auto',
      height: open ? '100%' : 'auto'
    });
  });

  // ── 장식 아이콘 스크롤 진입 ────────────────────────────
  // 화면 안으로 들어오면 `.on` 을 붙인다. 실제로 규칙이 있는 것은 `.ico06`
  // (토끼)뿐이고 `transition:all 1s` 로 우하단에서 밀려 들어온다.
  //
  // ⚠️ 원본은 하나라도 조건을 벗어나면 `$('.ico.on').removeClass('on')` 으로
  //    **전부** 떼어 버린다. 그래서 아이콘이 여럿이면 서로를 꺼뜨린다.
  //    여기서는 각 아이콘이 자기 상태만 갖도록 고쳤다.
  function syncIcons() {
    var limit = $(window).scrollTop() + $(window).height();
    $('.ico_wrap .ico').each(function () {
      $(this).toggleClass('on', limit >= $(this).offset().top);
    });
  }

  $(window).on('scroll resize', syncIcons);
  $(document).on('headerFooterLoaded', syncIcons);
  syncIcons();
});

/* ============================================================
   Swiper 공용 헬퍼 (전 템플릿 공통본)
   매퍼가 슬라이드를 동적 생성한 뒤 호출되므로, 같은 컨테이너에
   이미 인스턴스가 있으면 destroy 후 재생성한다.
   ============================================================ */
window.TplSwiper = (function () {
  var instances = {};

  function init(key, selector, options) {
    var el = document.querySelector(selector);
    if (!el) return null;

    // 슬라이드가 하나도 없으면 초기화하지 않는다 (매핑 전/데이터 없음)
    var slideCount = el.querySelectorAll('.swiper-slide').length;
    if (!slideCount) return null;

    if (instances[key]) {
      try {
        instances[key].destroy(true, true);
      } catch {
        /* 이미 파괴된 인스턴스 무시 */
      }
      delete instances[key];
    }

    var opts = options || {};

    // loop 는 화면에 보이는 수보다 슬라이드가 많아야 정상 동작한다.
    // 부족한 상태로 켜면 Swiper 가 레이아웃을 못 잡거나 예외를 던진다.
    var perView = Number(opts.slidesPerView) || 1;
    if (opts.loop && slideCount <= perView) {
      var relaxed = {};
      Object.keys(opts).forEach(function (k) {
        relaxed[k] = opts[k];
      });
      relaxed.loop = false;
      opts = relaxed;
    }

    // 넘길 슬라이드가 없을 때 화살표를 숨길 대상 (Swiper 옵션이 아니므로 분리해 둔다)
    var lockHide = opts.lockHide;
    if (lockHide) {
      var cleaned = {};
      Object.keys(opts).forEach(function (k) {
        if (k !== 'lockHide') cleaned[k] = opts[k];
      });
      opts = cleaned;
    }

    // 한 슬라이더가 실패해도 같은 페이지의 나머지 초기화까지 멈추면 안 된다.
    try {
      instances[key] = new Swiper(selector, opts);
    } catch (e) {
      console.error('[TplSwiper] init failed:', key, selector, e);
      return null;
    }

    if (lockHide) bindLockHide(instances[key], lockHide);
    return instances[key];
  }

  // 슬라이드가 화면에 다 들어와 넘길 게 없으면 화살표 영역을 숨긴다.
  // Swiper 의 watchOverflow(기본 on)가 그 상태를 isLocked / lock·unlock 이벤트로 알려준다.
  // 브레이크포인트마다 slidesPerView 가 달라 잠김 여부가 바뀌므로 resize 에도 다시 본다.
  function bindLockHide(swiper, selector) {
    var target = document.querySelector(selector);
    if (!target || !swiper) return;

    function sync() {
      target.style.display = swiper.isLocked ? 'none' : '';
    }

    swiper.on('lock', sync);
    swiper.on('unlock', sync);
    swiper.on('resize', sync);
    sync();
  }

  // 메인 히어로 슬라이더 — `.main_visual.visual`.
  // 원본: autoplay 1500 / speed 1500 / loop / pagination type:'fraction'.
  //
  // ⚠️ 페이지네이션은 `type:'fraction'`(1 / 9 꼴)이다. bullet 로 바꾸면
  //    `.visual .paging span` CSS 가 통째로 어긋난다.
  function initVisual(key) {
    return init(key || 'visual', '.main_visual .swiper-container', {
      loop: true,
      roundLengths: true,
      speed: 1500,
      autoplay: { delay: 1500, disableOnInteraction: false },
      pagination: {
        el: '.main_visual .swiper-pagination',
        type: 'fraction'
      },
      navigation: {
        nextEl: '.main_visual .swiper-button-next',
        prevEl: '.main_visual .swiper-button-prev'
      },
      // 사진이 1장이면 넘길 게 없으므로 화살표를 숨긴다 (원본에 없는 템플릿 추가분)
      lockHide: '.main_visual .swiper-arw'
    });
  }

  // 객실 미리보기 슬라이더 — index `.main_room` / layout-map `.sub_room .main_room`.
  // 원본: slidesPerView 3 / breakpoints 280:1, 640:2, 861:3 / loop / initialSlide 1.
  //
  // ⚠️ 원본 `initialSlide:1` 은 `loop` 와 함께 쓰여 첫 화면에 둘째 카드가 가운데
  //    오도록 한 것이다. 카드 수가 적으면 의미가 없어지지만 원본 그대로 둔다.
  function initRoomList(key, selector, extra) {
    var opts = {
      loop: true,
      roundLengths: true,
      speed: 1500,
      initialSlide: 1,
      slidesPerView: 3,
      spaceBetween: 0,
      autoplay: { delay: 1500, disableOnInteraction: false },
      breakpoints: {
        280: { slidesPerView: 1, spaceBetween: 0 },
        640: { slidesPerView: 2, spaceBetween: 0 },
        861: { slidesPerView: 3, spaceBetween: 0 }
      },
      navigation: {
        nextEl: selector + ' .swiper-button-next',
        prevEl: selector + ' .swiper-button-prev'
      },
      lockHide: selector + ' .swiper-arw'
    };
    if (extra) {
      Object.keys(extra).forEach(function (k) {
        opts[k] = extra[k];
      });
    }
    return init(key, selector, opts);
  }

  // 시설 슬라이더 — index `.main_special`.
  // 슬라이드에는 사진과 링크뿐이고, 시설명은 `data-name` 으로 들고 있다가
  // 슬라이드가 바뀔 때 `.main_special .title_box h4` 에 써넣는다.
  //
  // ⚠️ 원본은 `$('.main_special .swiper-slide').eq(this.realIndex + 1)` 이다 —
  //    `loop:true` 가 DOM 앞에 붙인 복제 슬라이드를 건너뛰려는 +1 보정인데,
  //    복제 개수는 Swiper 가 slidesPerView 에 맞춰 정하므로 고정 +1 은 위험하다.
  //    백오피스 시설 개수가 가변이라 그대로 둘 수 없어서, Swiper 8 이 주는
  //    `slides[activeIndex]`(복제 포함 실제 DOM)로 읽어 보정 자체를 없앴다.
  function initSpecial(key, selector) {
    var root = document.querySelector(selector);
    if (!root) return null;

    function syncName(swiper) {
      var slide = swiper.slides && swiper.slides[swiper.activeIndex];
      var name = slide ? slide.getAttribute('data-name') : '';
      var target = root.querySelector('.title_box h4');
      if (target) target.textContent = name || '';
    }

    return init(key, selector + ' .swiper-container', {
      loop: true,
      roundLengths: true,
      speed: 1500,
      initialSlide: 1,
      slidesPerView: 1,
      spaceBetween: 0,
      autoplay: { delay: 1500, disableOnInteraction: false },
      navigation: {
        nextEl: selector + ' .swiper-button-next',
        prevEl: selector + ' .swiper-button-prev'
      },
      lockHide: selector + ' .arw',
      on: {
        // ⚠️ `init` 은 생성 시점에 한 번 불린다. 원본은 초기 `h4` 가 마크업에
        //    하드코딩(`프라이빗풀`)돼 있고 어느 `data-name` 과도 맞지 않는다.
        //    첫 슬라이드 이름으로 덮어써 그 불일치를 없앤다.
        init: syncName,
        slideChange: syncName
      }
    });
  }

  return {
    init: init,
    initVisual: initVisual,
    initRoomList: initRoomList,
    initSpecial: initSpecial,
    instances: instances
  };
})();
