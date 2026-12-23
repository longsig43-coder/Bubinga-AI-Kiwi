/*
 * Hide the independently identified asset-picker shell, including its header.
 * No selection, trade input, network request, or layout/hit-test change occurs
 * here. The currency service owns selection and closing; dispose restores this
 * module's attributes. Browser rendering still needs verification on Kiwi.
 */
(() => {
  'use strict';
  if (window.__b51Stealth) return;
  const MASK = 'data-b51-stealth-mask';
  const PROTECT = 'data-b51-stealth-protect';
  const OPEN_BODY = '.am-assets-body';
  // .am-assets is often an INNER row container; its class alone proves nothing.
  const KNOWN_SHELLS = '.assets-modal,.asset-modal,.assets-modal-content,.asset-modal-content,.assets-modal-dialog,.asset-modal-dialog';
  const EXTENSION_HOSTS = '#bs-id-panel,#bai-shadow-host,#bai-currency-service,#bai-currency-panel-host,[data-bai-currency-service],[' + PROTECT + ']';
  const FORBIDDEN = [
    'html', 'body', 'canvas', 'iframe', 'object', 'embed',
    '.chart-tabs', '.chart-tab-item', '#bs-id-panel', '#bai-shadow-host',
    '#bai-currency-service', '#bai-currency-panel-host', '[data-bai-currency-service]', '[' + PROTECT + ']',
    'input[type="number"]', 'input[type="password"]',
    '[data-action="buy"]', '[data-action="sell"]', '[data-action="call"]', '[data-action="put"]',
    '[data-action="open-order"]', '[data-action="place-order"]',
    '.trade-panel', '.trading-panel', '.trade-buttons', '.trade-button',
    '.buy-button', '.sell-button', '.btn-buy', '.btn-sell', '.deal-button',
    '.order-button', '.orders-panel', '.order-form'
  ];
  const FORBIDDEN_SELECTOR = FORBIDDEN.join(',');
  const INPUT_EVENTS = ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup', 'click', 'keydown'];
  const MAX_CONTAINERS = 40, MAX_DEPTH = 20;
  const activeRoots = new WeakMap();
  let serial = 0;

  function begin({ root, host, onAbort } = {}) {
    const picker = globalThis.BAI_CURRENCY_PICKER || window.BAI_CURRENCY_PICKER;
    if (typeof picker?.inspect !== 'function') throw Error('透明切替：一覧の共通判定を読み込めません。ページを再読み込みしてください');
    if (!root || ![9, 11].includes(root.nodeType) || typeof root.querySelectorAll !== 'function') {
      throw Error('透明切替：一覧の文書を特定できません');
    }
    if (root.nodeType === 11 && (!root.host || root.host.closest?.(EXTENSION_HOSTS))) {
      throw Error('透明切替：本体の開いたShadowRootが必要です');
    }
    if (activeRoots.has(root)) throw Error('透明切替：前の処理が終了していません');
    const doc = root.nodeType === 9 ? root : root.ownerDocument;
    const view = doc?.defaultView;
    if (!view || typeof view.getComputedStyle !== 'function' || !doc.documentElement) {
      throw Error('透明切替：表示状態を確認できません');
    }
    const token = 'b51-' + Date.now().toString(36) + '-' + (++serial).toString(36);
    const style = doc.createElement('style');
    style.setAttribute('data-b51-stealth-style', token);
    const originals = new Map(), seen = new Set(), coverage = new Map(), rejected = [], identifiedGroups = new Map();
    let pickerScope = null;
    const confirmedElements = new WeakSet(), confirmedRecords = new Map();
    let confirmedOuterFrameCount = 0;
    let disposed = false, refreshing = false, refreshes = 0, abortCount = 0;
    let abortReason = '', limitReached = false, observer = null, protectedHost = null, hostOriginal = null;
    let supportsHas = false;
    try { supportsHas = !!view.CSS?.supports?.('selector(:has(*))'); } catch {}
    if (host?.nodeType === 1 && host.ownerDocument === doc && host.getRootNode() === root) {
      protectedHost = host;
      hostOriginal = host.getAttribute(PROTECT);
      host.setAttribute(PROTECT, token);
    }

    const selfExclusions = FORBIDDEN.map(x => ':not(' + x + ')').join('');
    const childExclusion = supportsHas ? ':not(:has(' + FORBIDDEN_SELECTOR + '))' : '';
    const hostExclusion = supportsHas ? ':not(:is(' + EXTENSION_HOSTS + ') *)' : '';
    const selectors = ['[' + MASK + '="' + token + '"]' + selfExclusions + childExclusion + hostExclusion];
    if (supportsHas) {
      // CSS cannot inspect computed position/bounds. Pre-paint rules cover only
      // independently signalled shells. Class-only new popups use the observer.
      // Never use a blanket div:has(.am-assets-body) selector.
      const nearBodySeeds = [
        '[role="dialog"]', '[role="menu"]', '[role="listbox"]', '[popover]', 'dialog',
        '[style*="position: absolute"]', '[style*="position:absolute"]',
        '[style*="position: fixed"]', '[style*="position:fixed"]'
      ];
      // Bound generic pre-paint shells to the actual list or its immediate row
      // container. A large distant absolute app ancestor must never match this.
      const nearBodyShape = ':has(> ' + OPEN_BODY + ', > .am-assets > ' + OPEN_BODY + ')';
      selectors.push(...nearBodySeeds.map(x => x + ':not(.am-assets-section)' + selfExclusions + nearBodyShape + childExclusion + hostExclusion));
      selectors.push(...KNOWN_SHELLS.split(',').map(x => x + selfExclusions + ':has(' + OPEN_BODY + ')' + childExclusion + hostExclusion));
      // This is the observed section shape, not a general common ancestor:
      // exactly one direct .am-assets branch, with only empty direct auxiliary
      // bodies. An unknown extra popup or a second populated body cannot pass.
      const sectionShape = ':has(> .am-assets > ' + OPEN_BODY + ')' +
        ':not(:has(> .am-assets ~ .am-assets))' +
        ':not(:has(> .am-assets > ' + OPEN_BODY + ' ~ ' + OPEN_BODY + '))' +
        ':not(:has(> .am-assets > :not(' + OPEN_BODY + ') ' + OPEN_BODY + '))' +
        ':not(:has(' + OPEN_BODY + ' ' + OPEN_BODY + '))' +
        ':not(:has(> :not(.am-assets):not(' + OPEN_BODY + ') ' + OPEN_BODY + '))' +
        ':not(:has(> ' + OPEN_BODY + ' .am-asset))' +
        ':not(:has(.am-assets-section,' + KNOWN_SHELLS + ',[role="dialog"],[role="menu"],[role="listbox"],[popover],dialog))';
      selectors.push('.am-assets-section' + selfExclusions + sectionShape + childExclusion + hostExclusion);
    }
    style.textContent = selectors.join(',\n') + '{opacity:0!important;transition:none!important;animation:none!important;}';

    function mountStyle() {
      if (disposed) return;
      const parent = root.nodeType === 9 ? doc.documentElement : root;
      if (style.parentNode !== parent) parent.appendChild(style);
    }
    function reasonUnsafe(el) {
      return picker.unsafeEnvelope(el, root, host);
    }
    function descriptor(el, depth = null) {
      return {
        tag: String(el?.tagName || '').toLowerCase(),
        classes: Array.from(el?.classList || []).filter(x => /^[a-zA-Z_][\w-]{0,63}$/.test(x)).slice(0, 8),
        role: String(el?.getAttribute?.('role') || '').replace(/[^a-zA-Z-]/g, '').slice(0, 24) || null,
        depth
      };
    }
    function rememberRejection(el, reason, depth = null, geometry = null) {
      if (['document-root', 'disconnected'].includes(reason)) return;
      const item = { ...descriptor(el, depth), reason, ...(geometry ? { geometry } : {}) }, key = JSON.stringify(item);
      if (rejected.length < 12 && !rejected.some(x => JSON.stringify(x) === key)) rejected.push(item);
    }
    function rectOf(el) {
      try {
        const r = el.getBoundingClientRect();
        return [r.left, r.top, r.right, r.bottom, r.width, r.height].every(Number.isFinite) ? r : null;
      } catch { return null; }
    }
    function boxSummary(rect) {
      if (!rect) return null;
      return Object.fromEntries(['left', 'top', 'right', 'bottom', 'width', 'height'].map(key => [key, Math.round(rect[key] * 10) / 10]));
    }
    function viewportSummary() {
      let nested = false;
      try { nested = !!view.frameElement; } catch { nested = true; }
      return { width: Number(view.innerWidth) || null, height: Number(view.innerHeight) || null, nestedDocument: nested };
    }
    // Scroll content and empty support bodies can extend far past their painted
    // window. Compare the clipped local-document rectangles, not scroll height.
    function paintedBox(el) {
      const raw = rectOf(el); if (!raw) return null;
      let left = raw.left, top = raw.top, right = raw.right, bottom = raw.bottom;
      const vw = Number(view.innerWidth), vh = Number(view.innerHeight);
      if (vw > 0) { left = Math.max(0, left); right = Math.min(vw, right); }
      if (vh > 0) { top = Math.max(0, top); bottom = Math.min(vh, bottom); }
      for (let parent = el.parentElement, depth = 0; parent && depth < MAX_DEPTH + 10; parent = parent.parentElement, depth++) {
        const css = view.getComputedStyle(parent), bounds = rectOf(parent);
        const clipsX = /^(?:auto|scroll|hidden|clip|overlay)$/.test(css.overflowX || css.overflow || '');
        const clipsY = /^(?:auto|scroll|hidden|clip|overlay)$/.test(css.overflowY || css.overflow || '');
        if (bounds && clipsX) { left = Math.max(left, bounds.left); right = Math.min(right, bounds.right); }
        if (bounds && clipsY) { top = Math.max(top, bounds.top); bottom = Math.min(bottom, bounds.bottom); }
      }
      if (!(right > left && bottom > top)) return null;
      return { left, top, right, bottom, width: right - left, height: bottom - top };
    }
    function envelopeFailure(outer, inner, allowViewportFill = false) {
      if (!outer || !inner || outer.width < 16 || outer.height < 16 || inner.width < 16 || inner.height < 16) return 'bounds-unavailable-or-small';
      const tolerance = 8;
      if (outer.left > inner.left + tolerance || outer.top > inner.top + tolerance || outer.right < inner.right - tolerance || outer.bottom < inner.bottom - tolerance) return 'bounds-do-not-enclose-anchor';
      if (outer.width > Math.max(inner.width * 1.65, inner.width + 96)) return 'bounds-width-ratio';
      if (outer.height > Math.max(inner.height * 2, inner.height + 320)) return 'bounds-height-ratio';
      if (outer.width * outer.height > inner.width * inner.height * 4.2) return 'bounds-area-ratio';
      const vw = Number(view.innerWidth), vh = Number(view.innerHeight);
      if (!allowViewportFill && vw > 0 && vh > 0 && outer.width * outer.height > vw * vh * 0.9) return 'bounds-viewport-area';
      return '';
    }
    function compactEnvelope(outer, inner, allowViewportFill = false) { return !envelopeFailure(outer, inner, allowViewportFill); }
    function retainedEmptyGeometry(previous, group) {
      const bounds = paintedBox(previous.shell), anchor = previous.anchor, approved = previous.shellBounds || anchor;
      const proved = previous.viewportOwnership === true && group.knownSection && group.safe && group.envelope === previous.group.envelope && ownsKnownPicker(previous.shell, group, anchor, true);
      if (previous.viewportOwnership === true) {
        // Closing may shrink the same verified frame down to its header. The
        // current frame must stay within the previously approved rectangle;
        // a later size increase cannot reuse cached ownership to bypass caps.
        return !!(proved && bounds && approved && bounds.width >= 16 && bounds.height >= 16 &&
          bounds.left >= approved.left - 3 && bounds.top >= approved.top - 3 &&
          bounds.right <= approved.right + 3 && bounds.bottom <= approved.bottom + 3);
      }
      return compactEnvelope(bounds, anchor);
    }
    function knownSection(group) {
      if (group.knownComposite) {
        return !!(group.knownSection && group.safe && group.envelope && group.compositeSearchOwned === true &&
          Array.isArray(group.branches) && group.branches.length >= 2 && group.branches.length <= 6 &&
          group.branches.every(branch => branch && branch.getRootNode() === root && group.envelope.contains(branch)) &&
          group.bodies.length >= group.branches.length && group.bodies.length <= 10);
      }
      return !!(group.knownSection && group.safe && group.envelope && group.branches.length === 1 &&
        group.branches[0].parentElement === group.envelope && group.bodies.length <= 2);
    }
    // A section or a wrapper containing only that section and bounded picker
    // header controls may fill a mobile iframe. Generic app/account ancestors
    // still have to meet the original area cap and can never gain this proof.
    function ownsKnownPicker(el, group, anchor, retainedEmpty = false) {
      const knownEmpty = retainedEmpty && group.knownSection && group.safe && group.envelope && group.rowCount === 0;
      if (!(knownSection(group) || knownEmpty) || !el.contains(group.envelope)) return false;
      // Prove every level. A one-child app wrapper must not erase unrelated
      // account/sidebar content found one level below it.
      let current = el;
      for (let depth = 0; current && depth <= MAX_DEPTH; depth++) {
        if (current === group.envelope) return true;
        const branches = Array.from(current.children).filter(child => child === group.envelope || child.contains(group.envelope));
        if (branches.length !== 1) return false;
        for (const child of current.children) {
          if (child === branches[0] || !layoutVisible(child) || ['STYLE', 'SCRIPT', 'TEMPLATE'].includes(child.tagName)) continue;
          const headerNodes = [child, ...child.querySelectorAll('input,[role="search"],[role="tablist"],[role="tab"]')];
          const header = headerNodes.some(node => node.tagName === 'INPUT' ?
            ['', 'text', 'search'].includes((node.getAttribute('type') || '').toLowerCase()) : node.matches('[role="search"],[role="tablist"],[role="tab"]')) || knownPickerTabs(child, anchor);
          const bounds = paintedBox(child), unsafe = reasonUnsafe(child);
          if (!header || unsafe && unsafe !== 'unsupported-container-tag' || !bounds || bounds.height > Math.max(320, anchor.height * 0.65)) return false;
        }
        current = branches[0];
      }
      return false;
    }
    function nearBox(a, b) {
      return a && b && ['left', 'top', 'right', 'bottom'].every(k => Math.abs(a[k] - b[k]) <= 16);
    }
    function popupSignal(el) {
      const css = view.getComputedStyle(el);
      if (css.position === 'absolute' || css.position === 'fixed') return 'position-' + css.position;
      const role = el.getAttribute('role');
      if (['dialog', 'menu', 'listbox'].includes(role)) return 'role-' + role;
      if (el.tagName === 'DIALOG' || el.hasAttribute('popover')) return 'native-popover';
      return '';
    }
    function paintsFrame(el) {
      const css = view.getComputedStyle(el), color = String(css.backgroundColor || '').replace(/\s+/g, '');
      const paintedColor = color && color !== 'transparent' && !/^rgba\([^)]*,0(?:\.0+)?\)$/.test(color) && !/^rgb\([^)]*\/0(?:\.0+)?\)$/.test(color);
      return !!(paintedColor || css.backgroundImage && css.backgroundImage !== 'none' || css.boxShadow && css.boxShadow !== 'none' ||
        ['Top', 'Right', 'Bottom', 'Left'].some(side => parseFloat(css['border' + side + 'Width']) > 0 && !['none', 'hidden'].includes(css['border' + side + 'Style'])));
    }
    function pickerLabel(el) {
      const attr = [el.getAttribute?.('aria-label'), el.getAttribute?.('title'), el.getAttribute?.('data-tab'), el.getAttribute?.('data-value')]
        .find(value => String(value || '').trim());
      const raw = String(attr || el.innerText || el.textContent || '').replace(/[\s\u3000]+/g, '').trim();
      return raw.toUpperCase();
    }
    // Bubinga renders the top category tabs as plain text/button-like nodes
    // outside the inner search/list envelope. Accept only the exact pair in a
    // compact, body-free sibling; arbitrary buttons and trading toolbars fail.
    function knownPickerTabs(el, anchor) {
      if (!el || !layoutVisible(el) || el.querySelector(OPEN_BODY) || el.querySelector('.am-asset')) return false;
      const box = paintedBox(el), base = anchor || null;
      if (!box || box.width < 64 || box.height > Math.max(120, (base?.height || 0) * 0.30)) return false;
      if (base && box.width > Math.max(base.width * 1.25, base.width + 100)) return false;
      const candidates = [el, ...el.querySelectorAll('button,[role="button"],[role="tab"],[aria-selected],[data-tab],a,div,span')];
      const labels = new Set(candidates.filter(layoutVisible).map(pickerLabel).filter(label => label === '固定' || label === 'NFX'));
      return labels.has('固定') && labels.has('NFX');
    }
    function chromeOutside(el, branch, anchor = null) {
      for (const item of el.querySelectorAll('input,[role="search"],[role="tablist"],[role="tab"],header')) {
        if (branch.contains(item)) continue;
        if (item.tagName !== 'INPUT' || ['', 'text', 'search'].includes((item.getAttribute('type') || '').toLowerCase())) return true;
      }
      for (const child of el.children) {
        if (child === branch || child.contains(branch) || !layoutVisible(child)) continue;
        if (knownPickerTabs(child, anchor)) return true;
      }
      return false;
    }
    function onlyBranch(el, branch, anchor = null) {
      return Array.from(el.children).every(child => child === branch || child.contains(branch) || !layoutVisible(child) ||
        ['STYLE', 'SCRIPT', 'TEMPLATE'].includes(child.tagName) || knownPickerTabs(child, anchor));
    }
    function groupAnchor(group) {
      // DOM ownership already proves the whole known section. Its painted box
      // is independent of the content height of 44 rows or an empty offscreen
      // auxiliary. Opacity on the outer still covers every descendant.
      if (knownSection(group)) {
        const sectionBox = paintedBox(group.envelope);
        if (sectionBox?.width >= 16 && sectionBox.height >= 16) return sectionBox;
      }
      if (group.primaryBody) return paintedBox(group.primaryBody);
      const boxes = group.bodies.filter(layoutVisible).map(paintedBox).filter(box => box?.width >= 16 && box.height >= 16);
      if (!boxes.length) return paintedBox(group.bodies[0]);
      const left = Math.min(...boxes.map(box => box.left)), top = Math.min(...boxes.map(box => box.top));
      const right = Math.max(...boxes.map(box => box.right)), bottom = Math.max(...boxes.map(box => box.bottom));
      return { left, top, right, bottom, width: right - left, height: bottom - top };
    }
    function identify(group) {
      const body = group.primaryBody || group.visibleBodies[0] || group.bodies[0];
      let anchor = groupAnchor(group);
      if (!anchor || anchor.width < 16 || anchor.height < 16) {
        // A header may precede the rows. A bounded parent supplies temporary
        // geometry; assertTarget still requires a visible row and body.
        for (let p = body.parentElement, n = 0; p && n < 3 && !reasonUnsafe(p); p = p.parentElement, n++) {
          const r = paintedBox(p);
          if (r?.width >= 16 && r.height >= 16) { anchor = r; break; }
        }
      }
      let shell = null, evidence = '', depth = null, complete = true, reason = '', viewportOwnership = false;
      let branch = body, current = body.parentElement, n = 1;
      const ancestry = [];
      for (; current && n <= MAX_DEPTH; branch = current, current = current.parentElement, n++) {
        const bounds = paintedBox(current), owned = !!anchor && ownsKnownPicker(current, group, anchor), boundsReason = envelopeFailure(bounds, anchor, owned), compact = !boundsReason, unsafe = reasonUnsafe(current);
        const geometry = { raw: boxSummary(rectOf(current)), painted: boxSummary(bounds), anchor: boxSummary(anchor), viewport: viewportSummary(), knownOwnership: owned, rejection: boundsReason || null };
        if (unsafe) {
          // Stop at broad app/toolbar ancestors. A compact independently
          // positioned frame containing trading controls is an invalid shell.
          if (shell && unsafe !== 'document-root' && ((compact && (popupSignal(current) || chromeOutside(current, branch, anchor))) || (popupSignal(current) && chromeOutside(current, branch, anchor)))) {
            complete = false; reason = 'protected-popup-frame'; rememberRejection(current, reason, n, geometry);
          } else if (!shell) rememberRejection(current, unsafe, n, geometry);
          break;
        }
        if (group.envelope && current !== group.envelope && group.envelope.contains(current)) {
          // The primary's inner branch need not enclose the section's empty
          // sibling body. Start outer-frame geometry at the known group
          // envelope instead of rejecting that legitimate partial branch.
          ancestry.push({ ...descriptor(current, n), position: String(view.getComputedStyle(current).position || 'static'), evidence: 'inside-known-section' });
          continue;
        }
        if (Array.from(current.querySelectorAll(OPEN_BODY)).some(item => !group.bodies.includes(item))) {
          if (compact) { complete = false; reason = 'multiple-logical-pickers'; }
          rememberRejection(current, 'multiple-logical-pickers', n); break;
        }
        if (!compact) {
          ancestry.push({ ...descriptor(current, n), position: String(view.getComputedStyle(current).position || 'static'), evidence: null, geometry });
          rememberRejection(current, boundsReason, n, geometry);
          if (shell && (popupSignal(current) || chromeOutside(current, branch, anchor))) {
            complete = false; reason = 'outer-frame-outside-bounds';
          } else if (!shell) reason = boundsReason;
          break;
        }
        // Header evidence must sit outside the branch currently being wrapped.
        // Counting a search field buried inside that branch made a generic parent
        // look like the picker header and could hide unrelated toolbar siblings.
        const signal = popupSignal(current), chrome = chromeOutside(current, branch, anchor);
        const outerChrome = chrome, frame = paintsFrame(current);
        let nextEvidence = signal;
        if (!nextEvidence && current === group.envelope && chrome && frame) nextEvidence = 'known-section-with-picker-header';
        if (!nextEvidence && current === group.envelope && knownSection(group)) nextEvidence = 'known-section-ownership';
        if (!nextEvidence && current.matches(KNOWN_SHELLS) && chrome) nextEvidence = 'known-shell-with-picker-header';
        if (!nextEvidence && chrome && frame) nextEvidence = 'bounded-picker-header-and-frame';
        if (!nextEvidence && shell && outerChrome) nextEvidence = 'bounded-outer-picker-header';
        if (!nextEvidence && shell && onlyBranch(current, branch, anchor) && (frame || nearBox(bounds, paintedBox(branch)))) nextEvidence = 'bounded-outer-wrapper';
        ancestry.push({ ...descriptor(current, n), position: String(view.getComputedStyle(current).position || 'static'), evidence: nextEvidence || null, geometry });
        if (nextEvidence) { shell = current; evidence = nextEvidence; depth = n; viewportOwnership = owned; }
        else if (shell && frame) {
          complete = false; reason = 'unidentified-outer-painted-frame'; rememberRejection(current, reason, n); break;
        }
      }
      if (current && n > MAX_DEPTH) { complete = false; reason = 'ancestor-depth-limit'; }
      if (!shell) { complete = false; reason = reason || 'no-independent-picker-shell'; }
      if (shell && (group.envelope && !shell.contains(group.envelope) || group.bodies.some(item => !shell.contains(item)))) {
        complete = false; reason = 'known-picker-envelope-not-covered';
      }
      return { body, group, shell, complete, reason, evidence, depth, anchor, shellBounds: shell ? paintedBox(shell) : null, viewportOwnership, ancestry: ancestry.slice(0, 10) };
    }
    function unmark(el) {
      const old = originals.get(el);
      if (!old) return;
      if (el.getAttribute(MASK) === token) {
        if (old.present) el.setAttribute(MASK, old.value);
        else el.removeAttribute(MASK);
      }
      originals.delete(el);
    }
    function mark(el) {
      if (!originals.has(el)) {
        if (seen.size >= MAX_CONTAINERS && !seen.has(el)) { limitReached = true; return; }
        const old = el.getAttribute(MASK);
        originals.set(el, { present: old !== null, value: old }); seen.add(el);
      }
      if (el.getAttribute(MASK) !== token) el.setAttribute(MASK, token);
    }
    function refresh() {
      if (disposed || refreshing) return;
      refreshing = true;
      try {
        refreshes++; mountStyle(); coverage.clear();
        const approved = new Set();
        pickerScope = picker.inspect(root, { host });
        if (pickerScope.diagnostics.limitReached) limitReached = true;
        for (const group of pickerScope.groups) {
          const key = group.envelope || group.bodies[0], previous = identifiedGroups.get(key);
          let result;
          if (!group.safe || pickerScope.ambiguous) {
            result = { body: group.primaryBody || group.bodies[0], group, shell: null, complete: false,
              reason: group.reason || 'multiple-logical-pickers', evidence: '', depth: null, ancestry: [] };
            if (group.envelope) rememberRejection(group.envelope, result.reason);
          } else {
            result = identify(group);
            // Closing may remove the primary .am-assets branch before its
            // empty auxiliary or header. Preserve the previously verified
            // section shell using its earlier geometry; the tiny remaining
            // auxiliary must not undo a good outer-frame mask during cleanup.
            if (!result.complete && group.rowCount === 0 && previous?.complete && previous.shell &&
                !reasonUnsafe(previous.shell) && originals.has(previous.shell) &&
                (!group.envelope || previous.shell.contains(group.envelope)) &&
                group.bodies.every(body => previous.shell.contains(body)) &&
                retainedEmptyGeometry(previous, group)) {
              result = { ...previous, body: group.bodies[0], group,
                evidence: previous.evidence.includes(';retained-empty-section') ? previous.evidence : previous.evidence + ';retained-empty-section' };
            }
            if (result.complete && result.shell) {
              identifiedGroups.set(key, result);
              // Only a picker that has on-screen asset rows can be newly masked.
              // A previously verified shell may remain covered while the site
              // removes rows during the same close/cleanup transaction.
              if (group.hasVisibleRows || (group.rowCount === 0 && previous?.complete && previous.shell === result.shell && originals.has(previous.shell))) approved.add(result.shell);
            }
          }
          for (const body of group.bodies) coverage.set(body, result);
        }
        for (const el of Array.from(originals.keys())) {
          const reason = reasonUnsafe(el);
          if (reason || el.querySelector(OPEN_BODY) && !approved.has(el)) {
            if (reason) rememberRejection(el, reason); unmark(el);
          }
          // An identified empty shell stays masked until actual close/dispose.
        }
        for (const shell of approved) mark(shell);
      } finally { refreshing = false; }
    }
    // Ignore opacity: invisible pickers still intercept input.
    function layoutVisible(el) { return picker.layoutVisible(el); }
    function containerFor(el) {
      let result = null;
      for (let a = el, depth = 0; a?.nodeType === 1 && depth <= MAX_DEPTH; a = a.parentElement, depth++) {
        if (a.getRootNode() !== root) break;
        if (originals.has(a) && !reasonUnsafe(a)) result = a;
      }
      return result;
    }
    function isCovered(result) {
      return !!(result?.complete && result.shell && originals.has(result.shell) && !reasonUnsafe(result.shell) &&
        layoutVisible(result.shell) && Number(view.getComputedStyle(result.shell).opacity) === 0);
    }
    function assertTarget(row) {
      if (disposed) throw Error('透明切替：透明化の有効時間が終了しました');
      if (abortCount) throw Error('透明切替：手動操作のため中止しました');
      refresh();
      if (limitReached) throw Error('透明切替：一覧の数が上限を超えたため停止しました');
      if (pickerScope?.ambiguous) throw Error('透明切替：複数の一覧または未確認の一覧構造を検出したため停止しました');
      const body = row?.closest?.(OPEN_BODY);
      if (!row?.isConnected || !row.matches?.('.am-asset') || row.getRootNode() !== root || !body || !layoutVisible(body) || !layoutVisible(row)) {
        throw Error('透明切替：対象の銘柄行を特定できません');
      }
      const result = coverage.get(body);
      if (!result?.complete || !result.shell || !layoutVisible(result.shell)) {
        throw Error('透明切替：ヘッダーを含む安全な一覧の外枠を特定できません');
      }
      // A transparent inner .am-assets never satisfies the outer-shell check.
      if (!isCovered(result)) throw Error('透明切替：一覧の外枠までの透明化を確認できません');
      if (!confirmedElements.has(result.shell)) {
        confirmedElements.add(result.shell); confirmedOuterFrameCount++;
      }
      confirmedRecords.delete(result.shell);
      confirmedRecords.set(result.shell, { outer: descriptor(result.shell, result.depth), evidence: result.evidence });
      if (confirmedRecords.size > 8) confirmedRecords.delete(confirmedRecords.keys().next().value);
      return true;
    }
    function hasOpenList() {
      if (disposed) return false;
      refresh();
      if (pickerScope?.activeGroups.length) return true;
      for (const el of seen) if (!reasonUnsafe(el) && layoutVisible(el)) return true;
      return false;
    }
    function blockManualInput(event) {
      if (disposed || event.isTrusted !== true) return;
      refresh();
      const path = typeof event.composedPath === 'function' ? event.composedPath() : [event.target];
      let container = path.map(x => x?.nodeType === 1 ? containerFor(x) : null).find(Boolean);
      if (!container) {
        // Cover a provisional pre-paint semantic shell before it is marked.
        for (const el of path) {
          if (el?.nodeType === 1 && !reasonUnsafe(el) && el.querySelector(OPEN_BODY) && Number(view.getComputedStyle(el).opacity) === 0) { container = el; break; }
        }
      }
      if (!container || !layoutVisible(container)) return;
      event.preventDefault(); event.stopImmediatePropagation();
      if (abortCount++) return;
      abortReason = '透明化中の一覧への手動操作を検出したため中止';
      if (typeof onAbort === 'function') { try { onAbort(abortReason); } catch {} }
    }
    function diagnostics() {
      const results = Array.from(new Set(coverage.values())).filter(result => result.group.hasVisibleRows || (result.group.rowCount === 0 && result.shell && originals.has(result.shell)));
      return {
        active: !disposed, rootKind: root.nodeType === 9 ? 'document' : 'shadow-root',
        prePaintSelector: supportsHas,
        prePaintScope: supportsHas ? 'near-body-or-known-shell;other-shells-by-observer' : 'mutation-observer',
        viewport: viewportSummary(), styleConnected: !!style.isConnected, marked: originals.size, seen: seen.size, refreshes, limitReached,
        pickerScope: pickerScope?.diagnostics || null,
        manualInputBlocked: abortCount, abortReason,
        outerFrameCovered: !disposed && results.length > 0 && results.every(isCovered),
        confirmedOuterFrameCount,
        lastConfirmedShells: Array.from(confirmedRecords.values()).map(item => ({ outer: { ...item.outer, classes: item.outer.classes.slice() }, evidence: item.evidence })),
        shells: results.slice(0, 8).map(result => ({
          outer: result.shell ? descriptor(result.shell, result.depth) : null,
          complete: result.complete, covered: !disposed && isCovered(result),
          rows: result.group.rowCount, bodyCount: result.group.bodies.length, nonemptyBodyCount: result.group.nonemptyBodies.length,
          knownSection: result.group.knownSection, viewportOwnership: result.viewportOwnership === true, envelope: result.group.envelope ? descriptor(result.group.envelope) : null,
          evidence: result.evidence || null, reason: result.reason || null, anchor: boxSummary(result.anchor),
          envelopeRaw: result.group.envelope ? boxSummary(rectOf(result.group.envelope)) : null,
          primaryRaw: result.body ? boxSummary(rectOf(result.body)) : null, ancestors: result.ancestry
        })),
        emptyShells: Array.from(originals.keys()).filter(el => !el.querySelector(OPEN_BODY)).slice(0, 8).map(el => ({
          ...descriptor(el), visible: layoutVisible(el), covered: !disposed && Number(view.getComputedStyle(el).opacity) === 0
        })),
        rejected: rejected.slice()
      };
    }
    function dispose() {
      if (disposed) return;
      disposed = true; observer?.disconnect();
      for (const type of INPUT_EVENTS) root.removeEventListener(type, blockManualInput, true);
      for (const el of Array.from(originals.keys())) unmark(el);
      style.remove();
      if (protectedHost?.getAttribute(PROTECT) === token) {
        if (hostOriginal !== null) protectedHost.setAttribute(PROTECT, hostOriginal);
        else protectedHost.removeAttribute(PROTECT);
      }
      activeRoots.delete(root);
    }
    const guard = Object.freeze({ refresh, assertTarget, hasOpenList, dispose, diagnostics });
    activeRoots.set(root, guard);
    try {
      refresh();
      const Observer = view.MutationObserver || window.MutationObserver;
      observer = new Observer(() => refresh());
      observer.observe(root, { subtree: true, childList: true, attributes: true,
        attributeFilter: ['class', 'style', 'hidden', 'id', 'role', 'popover', 'type', 'data-action', 'data-bai-currency-service', PROTECT] });
      for (const type of INPUT_EVENTS) root.addEventListener(type, blockManualInput, { capture: true, passive: false });
    } catch (error) { dispose(); throw error; }
    return guard;
  }
  window.__b51Stealth = Object.freeze({ begin });
})();
