/* ============================================================
   main.js — 소개 페이지 슬라이더 초기화

   원본 about.html 에는 슬라이더가 없고 view.html 히어로에만 있다.
   합본이므로 히어로 슬라이더 하나만 돈다.

   ⚠️ 히어로가 `.sub_visual.visual` 이다(원본 view.html 과 같은 클래스).
      TplSwiper.initVisual 은 `.main_visual` 을 찾으므로 쓸 수 없고,
      원본 custom.js 의 `.visual .swiper-container` 규격으로 직접 건다.
   ============================================================ */

(function (global) {
  'use strict';

  function initMainSwipers() {
    TplSwiper.init('main-hero', '.sub_visual .swiper-container', {
      loop: true,
      roundLengths: true,
      speed: 1500,
      autoplay: { delay: 1500, disableOnInteraction: false },
      pagination: {
        el: '.sub_visual .swiper-pagination',
        type: 'fraction'
      },
      navigation: {
        nextEl: '.sub_visual .swiper-button-next',
        prevEl: '.sub_visual .swiper-button-prev'
      },
      // 외경 사진이 1장이면 넘길 게 없으므로 화살표를 숨긴다
      lockHide: '.sub_visual .swiper-arw'
    });
  }

  global.initMainSwipers = initMainSwipers;

  document.addEventListener('DOMContentLoaded', function () {
    setTimeout(function () {
      if (!TplSwiper.instances['main-hero']) initMainSwipers();
    }, 3000);
  });
})(window);
