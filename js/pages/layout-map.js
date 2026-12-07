/* ============================================================
   layout-map.js — 객실 목록 페이지 슬라이더 초기화
   카드 슬라이더가 index `.main_room` 과 규격이 같다.
   ============================================================ */

(function (global) {
  'use strict';

  function initLayoutMapSwipers() {
    TplSwiper.initRoomList('layout-room', '.main_room .swiper-container');
  }

  global.initLayoutMapSwipers = initLayoutMapSwipers;

  document.addEventListener('DOMContentLoaded', function () {
    setTimeout(function () {
      if (!TplSwiper.instances['layout-room']) initLayoutMapSwipers();
    }, 3000);
  });
})(window);
