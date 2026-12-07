/* ============================================================
   room.js — 객실 상세 슬라이더 초기화
   히어로가 `.sub_visual.visual` 이다(원본 room.html?room_id= 과 같은 클래스).
   ============================================================ */

(function (global) {
  'use strict';

  function initRoomSwipers() {
    TplSwiper.init('room-hero', '.sub_visual .swiper-container', {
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

  global.initRoomSwipers = initRoomSwipers;

  document.addEventListener('DOMContentLoaded', function () {
    setTimeout(function () {
      if (!TplSwiper.instances['room-hero']) initRoomSwipers();
    }, 3000);
  });
})(window);
