/* ============================================================
   index.js — 메인 페이지 슬라이더 초기화
   원본 리우네.kr /js/custom.js 의 Swiper 중 index 에서 도는 3개다.

   원본 custom.js 는 Swiper 를 3개 만들고 index 에서 전부 살아 있다.
     `.visual .swiper-container`          히어로 (fraction 페이징)
     `.main_special .swiper-container`    시설 (data-name → title_box h4)
     `.main_room .swiper-container`       객실 (slidesPerView 3 + breakpoints)

   ⚠️ 화살표가 `.swiper-container` **안에** 있다(원본 마크업 그대로).
      그래서 initRoomList 에는 컨테이너까지 붙인 셀렉터를 넘긴다 —
      navigation 이 `selector + ' .swiper-button-next'` 로 만들어지기 때문이다.
      반대로 initSpecial 은 `.main_special`(래퍼)을 받는다. 화살표가
      `.txt_box .arw` 안, 즉 컨테이너 **밖**에 있다.

   매퍼가 슬라이드를 동적으로 만든 뒤 호출되므로 window.initIndexSwipers 로
   내보내고, 매퍼가 없는 상황(데이터 로드 실패)에 대비해 스스로도 한 번 돈다.
   ============================================================ */

(function (global) {
  'use strict';

  function initIndexSwipers() {
    // 히어로 — autoplay 1500 / speed 1500 / loop / pagination type:'fraction'
    TplSwiper.initVisual('visual');

    // 객실 미리보기 — slidesPerView 3, breakpoints 280:1 / 640:2 / 861:3
    TplSwiper.initRoomList('index-room', '.main_room .swiper-container');

    // 시설 — 슬라이드의 data-name 을 `.main_special .title_box h4` 에 찍는다
    TplSwiper.initSpecial('index-special', '.main_special');
  }

  global.initIndexSwipers = initIndexSwipers;

  // 매퍼가 돌지 않는 경우(데이터 로드 실패 등)에도 마크업이 있으면 초기화한다
  document.addEventListener('DOMContentLoaded', function () {
    setTimeout(function () {
      if (!TplSwiper.instances.visual) initIndexSwipers();
    }, 3000);
  });
})(window);
