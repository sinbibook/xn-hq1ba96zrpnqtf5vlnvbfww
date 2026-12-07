/**
 * Image Helpers
 * Utility functions for image handling and placeholder management
 */

var ImageHelpers = {
  // ── placeholder 색 (t-template-KIDS2 스킨) ──────────────
  // ⚠️ 기본값은 회색(#f0f0f0 / #999)인데 이 스킨은 코랄 계열이라 매핑 전 화면이
  //    통째로 회색 덩어리가 된다. 스킨 톤으로 맞춘다.
  //      바탕 #fcf4f0 (`.main_bnr li:before` 와 같은 연한 코랄)
  //      글씨 #bd9c8c (`.title_box .sub_txt` 흐린 코랄)
  //      점선 #e5a280 (`.main_bnr li:after` 점선과 같은 색)
  PLACEHOLDER_BG: '#fcf4f0',
  PLACEHOLDER_FG: '#bd9c8c',
  PLACEHOLDER_LINE: '#e5a280',

  // Empty image SVG placeholder
  EMPTY_IMAGE_SVG: null, // 아래에서 buildPlaceholderSvg 로 채운다

  /**
   * 커스텀 라벨 텍스트를 가진 placeholder SVG 생성 (이미지 없을 때 매핑 위치 안내용)
   * @param {string} text - 표시할 라벨 텍스트
   * @returns {string} data URI
   */
  buildPlaceholderSvg: function (text, opts) {
    var o = opts || {};
    var label = text || 'No Image';
    var W = o.w || 800,
      H = o.h || 600;

    // ⚠️ SVG 는 요소 크기에 맞춰 **균일 축소**되므로 캔버스 크기는 글씨 크기에
    //    영향이 없다. 화면에 찍히는 글씨 = `fontRatio × 요소 높이` 다.
    //    그래서 **자리마다 비율을 달리 줘야 한다** —
    //      히어로(700px 안팎)  0.05 → 35px 안팎
    //      로고 슬롯(55px)      0.26 → 14px 안팎
    //    비율을 안 주면 작은 자리에서 글씨가 점처럼 보인다.
    // 렌더 글씨 = fontRatio × 요소 높이. 작은 칸에서도 읽히고 큰 자리에서
    // 과하지 않도록 캔버스 기준 40px 상한을 함께 둔다
    // (히어로 700px 에서 63px → 40px, 그리드 150px 에서는 13.5px 유지).
    var fs = Math.min(Math.round(H * (o.fontRatio || 0.09)), o.fontRatio ? 999 : 40);
    var pad = Math.round(Math.min(W, H) * 0.04);
    var dash = Math.max(4, Math.round(Math.min(W, H) * 0.02));

    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="' +
      W +
      '" height="' +
      H +
      '">' +
      '<rect width="' +
      W +
      '" height="' +
      H +
      '" fill="' +
      ImageHelpers.PLACEHOLDER_BG +
      '"/>' +
      // 매핑 자리임을 알리는 점선 테두리 — 스킨의 `.main_bnr li:after` 와 같은 표현
      '<rect x="' +
      pad +
      '" y="' +
      pad +
      '" width="' +
      (W - pad * 2) +
      '" height="' +
      (H - pad * 2) +
      '" fill="none" stroke="' +
      ImageHelpers.PLACEHOLDER_LINE +
      '" stroke-width="2" stroke-dasharray="' +
      dash +
      ' ' +
      Math.round(dash * 0.8) +
      '"/>' +
      '<text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" ' +
      'font-family="sans-serif" font-size="' +
      fs +
      '" fill="' +
      ImageHelpers.PLACEHOLDER_FG +
      '">' +
      label +
      '</text></svg>';
    return 'data:image/svg+xml,' + encodeURIComponent(svg);
  },

  /**
   * Apply placeholder to an image element
   * @param {HTMLImageElement} imgElement - The image element to apply placeholder to
   * @param {string} [text] - 표시할 라벨 텍스트 (없으면 기본 "No Image")
   * @param {{w?:number,h?:number,fontRatio?:number}} [opts] - 캔버스/글씨 비율
   */
  applyPlaceholder: function (imgElement, text, opts) {
    if (!imgElement) return;
    imgElement.src = text
      ? ImageHelpers.buildPlaceholderSvg(text, opts)
      : ImageHelpers.EMPTY_IMAGE_SVG;
    imgElement.alt = text || 'No Image Available';
    imgElement.classList.add('empty-image-placeholder');
  },

  /**
   * Apply placeholder to a background-image element (배경 이미지 요소용)
   * @param {HTMLElement} element - The element to apply the background placeholder to
   * @param {string} [text] - 표시할 라벨 텍스트 (없으면 기본 "No Image")
   */
  /**
   * <img> 에 URL 을 물리면서 **로드 실패까지** 처리한다.
   *
   * applyPlaceholder 는 "URL 이 아예 없을 때"만 막아 준다.
   * URL 은 있는데 404/차단이면 브라우저가 깨진 이미지 아이콘 + alt 텍스트를 그린다.
   * 크롤링으로 받은 원본 경로가 이미 사라진 숙소가 실제로 있어서(호스팅 이전 등)
   * 그 경우에도 placeholder 로 떨어지게 한다.
   *
   * @param {HTMLImageElement} imgElement
   * @param {string} url - 없으면 바로 placeholder
   * @param {string} [text] - placeholder 라벨 겸 alt
   * @param {Function} [onFail] - placeholder 대신 쓸 폴백 (로고의 텍스트 폴백 등)
   */
  setImage: function (imgElement, url, text, onFail, opts) {
    if (!imgElement) return;
    imgElement.onerror = null;

    if (!url) {
      if (onFail) onFail();
      else ImageHelpers.applyPlaceholder(imgElement, text, opts);
      return;
    }

    imgElement.onerror = function () {
      // placeholder 는 data URI 라 다시 실패하지 않지만, 재진입은 막아 둔다
      imgElement.onerror = null;
      if (onFail) onFail();
      else ImageHelpers.applyPlaceholder(imgElement, text, opts);
    };
    imgElement.classList.remove('empty-image-placeholder');
    imgElement.alt = text || '';
    imgElement.src = url;
  },

  applyBackgroundPlaceholder: function (element, text, opts) {
    if (!element) return;
    // EMPTY_IMAGE_SVG는 공백/큰따옴표를 포함하므로 url()에 작은따옴표로 감싸야 CSS 파싱됨
    var svg = text ? ImageHelpers.buildPlaceholderSvg(text, opts) : ImageHelpers.EMPTY_IMAGE_SVG;
    element.style.backgroundImage = "url('" + svg + "')";
    element.style.backgroundColor = ImageHelpers.PLACEHOLDER_BG;
    element.style.backgroundRepeat = 'no-repeat';
    element.style.backgroundPosition = 'center';
    element.style.backgroundSize = 'cover';
    element.classList.add('empty-image-placeholder');
  }
};

// Ensure ImageHelpers is available globally
// 기본 placeholder 는 라벨 없는 형태로 한 번만 만들어 둔다
ImageHelpers.EMPTY_IMAGE_SVG = ImageHelpers.buildPlaceholderSvg('No Image');

window.ImageHelpers = ImageHelpers;
