/* ============================================================
   facility.js — 시설 상세 슬라이더 초기화
   히어로가 `.sub_visual.visual` 이다(원본 special*.html 과 같은 클래스).
   ============================================================ */

(function (global) {
  'use strict';

  function initFacilitySwipers() {
    TplSwiper.init('facility-hero', '.sub_visual .swiper-container', {
      loop: true,
      roundLengths: true,
      speed: 1500,
      autoplay: { delay: 1500, disableOnInteraction: false },
      pagination: { el: '.sub_visual .swiper-pagination', type: 'fraction' },
      navigation: {
        nextEl: '.sub_visual .swiper-button-next',
        prevEl: '.sub_visual .swiper-button-prev'
      },
      lockHide: '.sub_visual .swiper-arw'
    });
  }

  global.initFacilitySwipers = initFacilitySwipers;

  document.addEventListener('DOMContentLoaded', function () {
    setTimeout(function () {
      if (!TplSwiper.instances['facility-hero']) initFacilitySwipers();
    }, 3000);
  });
})(window);
