// The cover and standalone project share the same local demonstration data.
(() => {
  const panel = document.querySelector('.widget-art');
  if (!panel) return;
  panel.innerHTML = `
    <span class="ds-window">
      <span class="ds-bar">
        <span class="ds-mark" aria-hidden="true"><svg viewBox="0 0 32 32">
          <path fill="currentColor" d="M17 1C15 7 4 14 4 21c0 6 5 10 12 10 7 0 12-4 12-10C28 14 20 8 17 1Z"/>
          <path d="M8 21q9 4 15-5" stroke="white" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        </svg></span>
        <b>DeepSeek API</b><span class="ds-divider">/</span><span>用量概览</span>
        <span class="ds-refresh"><i></i>每 60 秒更新</span>
        <span class="ds-sample">示例数据</span>
      </span>
      <span class="ds-summary">
        <span class="ds-total">可用余额<strong>¥ 86.42</strong></span>
        <span class="ds-cost">今日消费<b>¥ 1.26</b></span>
        <span class="ds-cost">本月消费<b>¥ 13.58</b></span>
      </span>
      <span class="ds-stage">
        <svg class="ds-ribbons" viewBox="0 0 900 380" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="sheet" x1="0" y1="0" x2=".86" y2=".65">
              <stop stop-color="#d1a1ff"/><stop offset=".44" stop-color="#f3eafa"/><stop offset=".71" stop-color="#d3a2fc"/><stop offset="1" stop-color="#f9d9ff"/>
            </linearGradient>
            <linearGradient id="fold" x1="0" y1=".5" x2=".98" y2=".5">
              <stop stop-color="#e9cefe"/><stop offset=".21" stop-color="#c68af4"/><stop offset=".45" stop-color="#ffecfb"/><stop offset=".79" stop-color="#c9a4f3"/><stop offset="1" stop-color="#f7e7ff"/>
            </linearGradient>
            <filter id="haze" x="-25%" y="-35%" width="150%" height="170%"><feGaussianBlur stdDeviation="14"/></filter>
            <filter id="light-trace"><feGaussianBlur stdDeviation="3.5"/></filter>
          </defs>
          <g filter="url(#haze)">
            <path fill="url(#sheet)" opacity=".76" d="M-50 181C205 220 345-121 545 37S697 9 801 160Q847 232 960 216V440H-50Z"/>
            <path fill="#fff" opacity=".8" d="M-60 255C30 180 318 162 420 130S593 31 694 183 783 124 889 249L975 396H-60Z"/>
            <path fill="url(#fold)" opacity=".86" d="M-40 245C170 68 233 289 392 341S616 221 724 185 815 289 961 416V462H-30Z"/>
          </g>
          <path fill="none" stroke="#be80f0" stroke-width="6" opacity=".57" filter="url(#light-trace)" d="M487 329C587 282 666 128 773 198S838 330 942 394"/>
          <path fill="none" stroke="#fff" stroke-width="10" opacity=".65" filter="url(#light-trace)" d="M540 302C639 249 668 141 777 207S843 333 942 402"/>
        </svg>
        <span class="ds-pane ds-trend">
          <span class="ds-head">Token 用量 <small>近 7 天</small></span>
          <svg class="ds-graph" viewBox="0 0 374 120" aria-hidden="true" preserveAspectRatio="none">
            <defs>
              <linearGradient id="token-gradient" x1="0" y1="0" x2="0" y2="1">
                <stop stop-color="#b16ff8" stop-opacity=".52"/><stop offset="1" stop-color="#be98fc" stop-opacity="0"/>
              </linearGradient>
              <path id="usage-line" d="M4 99C28 99 45 54 65 54S102 83 126 83 164 23 187 23 223 74 248 74 288 46 309 46 348 11 370 11"/>
            </defs>
            <path stroke="currentColor" opacity=".14" stroke-dasharray="4 5" d="M0 11H374M0 44H374M0 77H374M0 110H374"/>
            <path fill="url(#token-gradient)" d="M4 99C28 99 45 54 65 54S102 83 126 83 164 23 187 23 223 74 248 74 288 46 309 46 348 11 370 11V120H4Z"/>
            <use href="#usage-line" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="4"/>
            <g fill="#fff" stroke="currentColor" stroke-width="3">
              <circle cx="4" cy="99" r="4"/><circle cx="65" cy="54" r="4"/><circle cx="126" cy="83" r="4"/>
              <circle cx="187" cy="23" r="4"/><circle cx="248" cy="74" r="4"/><circle cx="309" cy="46" r="4"/><circle cx="370" cy="11" r="4"/>
            </g>
          </svg>
          <span class="ds-days"><span>6 天前</span><span>今天</span></span>
        </span>
        <span class="ds-pane ds-rate"><i></i><span>缓存命中率</span><b>86.2%</b></span>
        <span class="ds-pane ds-tokens">
          <span class="ds-head">今日 Token <b>16,400</b></span>
          <span class="ds-meter"></span>
          <span class="ds-row">输入<b>12,480</b></span>
          <span class="ds-row">输出<b>3,920</b></span>
        </span>
      </span>
    </span>`;

  const toggle = document.querySelector('[data-widget]');
  if (toggle) {
    toggle.addEventListener('click', () => {
      const dark = panel.classList.toggle('ds-night');
      toggle.setAttribute('aria-pressed', String(dark));
      toggle.querySelector('span').textContent = dark ? '切换为浅色' : '切换为深色';
      toggle.querySelector('use').setAttribute('href', dark ? '#light' : '#dark');
    });
  }
})();
