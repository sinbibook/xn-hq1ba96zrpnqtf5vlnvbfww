(function (global) {
  'use strict';

  function ReservationMapper() {
    BaseDataMapper.call(this);
  }
  ReservationMapper.prototype = Object.create(BaseDataMapper.prototype);
  ReservationMapper.prototype.constructor = ReservationMapper;

  ReservationMapper.prototype.mapPage = function () {
    this.mapHero();
    this.mapInfo();
    this.applyPropertyCaptions();
  };

  ReservationMapper.prototype.getSection = function () {
    var page = this.getPages().reservation || {};
    return (page.sections && page.sections[0]) || {};
  };

  // ⚠️ 원본 본문은 `<br>` 로 줄이 나뉜 긴 한 덩어리 텍스트다.
  //    백오피스는 `\n` 으로 내려주므로 `textContent` 로 넣으면 한 줄로 눌린다.
  ReservationMapper.prototype.setCopySlot = function (selector, value, asHtml) {
    var text = this.cleanText(value || '');
    var html = asHtml ? this.nl2br(text) : '';
    document.querySelectorAll(selector).forEach(function (el) {
      if (asHtml) el.innerHTML = html;
      else el.textContent = text;
      el.style.display = text ? '' : 'none';
    });
  };

  ReservationMapper.prototype.mapHero = function () {
    var self = this;
    var hero = this.getSection().hero || {};
    var images = this.getSelectedImages(hero.images || []).filter(function (img) {
      return img && img.url;
    });
    var url = images.length ? images[0].url : '';

    // 히어로가 배경 한 장뿐이라 비면 500px 짜리 빈 띠가 된다. 숙소 대표 사진으로 떨어뜨린다.
    if (!url) {
      var pick = this.pickPropertyImage(['thumbnail', 'exterior', 'commonArea']);
      url = pick ? pick.url : '';
    }
    document.querySelectorAll('[data-reservation-hero]').forEach(function (el) {
      self.setBackground(el, url, '숙소 이미지');
    });
  };

  // ── 이용안내 본문 ───────────────────────────────────────
  //
  // ⚠️ 서브 탭 첫 칸이 **외부 예약 링크**다. 예약 URL 이 없으면 그 `<li>` 째 숨긴다
  //    — 링크만 죽이면 눌리지 않는 탭이 남는다.
  ReservationMapper.prototype.mapInfo = function () {
    var about = this.getSection().about || {};
    var property = this.getProperty();

    this.setCopySlot('[data-reservation-title]', about.title || 'Information');
    this.setCopySlot('[data-reservation-subtitle]', about.description || '예약정보');

    // 본문은 `usageGuide` → `reservationGuide` → `checkInOutInfo` 순으로 고른다.
    var guide = this.firstText(
      property.usageGuide,
      property.reservationGuide,
      property.checkInOutInfo
    );
    this.setCopySlot('[data-reservation-guide]', guide, true);

    var bookingUrl = this.getBookingUrl();
    var hasBooking = bookingUrl && bookingUrl !== '#!';
    document.querySelectorAll('[data-booking-wrap]').forEach(function (el) {
      // 푸터의 모바일 알약도 같은 속성을 쓰므로 서브 탭 안쪽만 건드린다
      if (!el.closest('.sub_cate_wrap')) return;
      el.style.display = hasBooking ? '' : 'none';
    });
  };

  document.addEventListener('DOMContentLoaded', function () {
    if (window.previewHandler) return;
    new ReservationMapper().initialize();
  });

  global.ReservationMapper = ReservationMapper;
})(window);
