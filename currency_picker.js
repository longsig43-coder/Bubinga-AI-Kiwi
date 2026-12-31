/*
 * Read-only asset-picker ownership shared by the mask and currency service.
 * A DOM body is not necessarily a separate picker: the observed site section
 * has one populated body inside .am-assets plus an empty direct-child body.
 * Only that bounded, known section may join those bodies. Nothing is clicked,
 * hidden, selected, or read from application stores by this module.
 */
(() => {
  'use strict';
  if (globalThis.BAI_CURRENCY_PICKER) return;
  const BODY = '.am-assets-body', SECTION = '.am-assets-section';
  const EXTENSIONS = '#bs-id-panel,#bai-shadow-host,#bai-currency-service,#bai-currency-panel-host,[data-bai-currency-service],[data-b51-stealth-protect]';
  const MODALS = '.assets-modal,.asset-modal,.assets-modal-content,.asset-modal-content,.assets-modal-dialog,.asset-modal-dialog';
  const BOUNDARIES = MODALS + ',[role="dialog"],[role="menu"],[role="listbox"],[popover],dialog';
  const FORBIDDEN = [
    'html', 'body', 'canvas', 'iframe', 'object', 'embed', '.chart-tabs', '.chart-tab-item',
    EXTENSIONS, 'input[type="number"]', 'input[type="password"]',
    '[data-action="buy"]', '[data-action="sell"]', '[data-action="call"]', '[data-action="put"]',
    '[data-action="open-order"]', '[data-action="place-order"]',
    '.trade-panel', '.trading-panel', '.trade-buttons', '.trade-button', '.buy-button', '.sell-button',
    '.btn-buy', '.btn-sell', '.deal-button', '.order-button', '.orders-panel', '.order-form'
  ].join(',');
  const MAX_BODIES = 40, MAX_ROWS = 1000, MAX_DEPTH = 30;

  function describe(el) {
    return el ? {
      tag: String(el.tagName || '').toLowerCase(),
      classes: Array.from(el.classList || []).filter(x => /^[a-zA-Z_][\w-]{0,63}$/.test(x)).slice(0, 8),
      role: String(el.getAttribute?.('role') || '').replace(/[^a-zA-Z-]/g, '').slice(0, 24) || null
    } : null;
  }
  // Opacity is intentionally ignored: a transparent picker is still open and
  // still participates in hit testing. Hidden ancestors, including frames and
  // shadow hosts, do close its visible scope even if cached child rects remain.
  function layoutVisible(el) {
    if (!el?.isConnected) return false;
    try {
      const box = el.getBoundingClientRect();
      if (!(box.width > 0 && box.height > 0)) return false;
      const doc = el.ownerDocument, view = doc?.defaultView;
      if (!view) return false;
      // A connected React/Vue popup can retain a non-zero box while translated
      // outside the visible chart or clipped by a scroll container. Such stale
      // clones must not count as a second active currency picker.
      let left = Math.max(0, box.left), top = Math.max(0, box.top);
      let right = Math.min(Number(view.innerWidth) || 0, box.right);
      let bottom = Math.min(Number(view.innerHeight) || 0, box.bottom);
      if (!(right > left && bottom > top)) return false;
      const seen = new Set();
      let current = el;
      while (current && seen.size < 100) {
        if (seen.has(current)) return false;
        seen.add(current);
        if (current.nodeType === 1) {
          const localView = current.ownerDocument?.defaultView;
          if (!localView) return false;
          const css = localView.getComputedStyle(current);
          if (current.hidden || css.display === 'none' || ['hidden', 'collapse'].includes(css.visibility) || css.contentVisibility === 'hidden') return false;
          if (current !== el && current.ownerDocument === doc) {
            const overflowX = css.overflowX || css.overflow || '';
            const overflowY = css.overflowY || css.overflow || '';
            const clipX = /^(?:auto|scroll|hidden|clip|overlay)$/.test(overflowX);
            const clipY = /^(?:auto|scroll|hidden|clip|overlay)$/.test(overflowY);
            if (clipX || clipY) {
              const clip = current.getBoundingClientRect();
              if (clipX) { left = Math.max(left, clip.left); right = Math.min(right, clip.right); }
              if (clipY) { top = Math.max(top, clip.top); bottom = Math.min(bottom, clip.bottom); }
              if (!(right - left > 1 && bottom - top > 1)) return false;
            }
          }
        }
        if (current.parentElement) current = current.parentElement;
        else {
          const local = current.getRootNode?.();
          current = local?.host || current.ownerDocument?.defaultView?.frameElement || null;
        }
      }
      return !current && right - left > 1 && bottom - top > 1;
    } catch { return false; }
  }
  function unsafeEnvelope(el, root, host) {
    const doc = root?.nodeType === 9 ? root : root?.ownerDocument;
    if (!el || el.nodeType !== 1 || !el.isConnected) return 'disconnected';
    if (el === root || el === root?.host || el === doc?.documentElement || el === doc?.body) return 'document-root';
    if (el.getRootNode() !== root) return 'different-root';
    if (el === host || host && el.contains(host) || el.closest?.(EXTENSIONS)) return 'extension-container';
    if (el.matches(FORBIDDEN) || el.querySelector(FORBIDDEN)) return 'chart-or-protected-content';
    if (!['DIV', 'SECTION', 'ASIDE', 'DIALOG', 'UL', 'NAV'].includes(el.tagName)) return 'unsupported-container-tag';
    return '';
  }
  function branchBelow(body, envelope, selector) {
    let found = null, current = body.parentElement, depth = 0;
    for (; current && current !== envelope && depth < MAX_DEPTH; current = current.parentElement, depth++) {
      if (current.matches(selector)) found = current;
    }
    return { element: found, reachesEnvelope: current === envelope, depth };
  }
  function inspect(root, { host = null } = {}) {
    if (!root || ![9, 11].includes(root.nodeType) || typeof root.querySelectorAll !== 'function') throw Error('一覧の読取範囲を特定できません');
    const raw = Array.from(root.querySelectorAll(BODY));
    const bounded = raw.slice(0, MAX_BODIES), groups = [], index = new Map();
    let excludedBodies = 0, rowLimitReached = false;
    for (const body of bounded) {
      if (body.getRootNode() !== root || body.closest?.(EXTENSIONS) || host?.contains?.(body)) { excludedBodies++; continue; }
      const section = body.closest(SECTION), envelope = section?.getRootNode() === root ? section : null;
      const key = envelope || body;
      let group = index.get(key);
      if (!group) {
        group = { envelope, bodies: [], primaryBody: null, nonemptyBodies: [], visibleBodies: [], active: false,
          safe: true, reason: '', knownSection: !!envelope, rowCount: 0, bodyRows: [], branches: [] };
        groups.push(group); index.set(key, group);
      }
      const descendants = Array.from(body.querySelectorAll('.am-asset'));
      if (descendants.length > MAX_ROWS) rowLimitReached = true;
      const ownedRows = descendants.slice(0, MAX_ROWS).filter(row => row.closest(BODY) === body);
      const visibleRows = ownedRows.filter(layoutVisible);
      group.bodies.push(body); group.bodyRows.push({ body, rows: ownedRows.length, visibleRows: visibleRows.length }); group.rowCount += ownedRows.length;
      group.visibleRowCount = (group.visibleRowCount || 0) + visibleRows.length;
      if (ownedRows.length) group.nonemptyBodies.push(body);
      if (layoutVisible(body)) group.visibleBodies.push(body);
    }
    for (const group of groups) {
      const fail = reason => { if (group.safe) { group.safe = false; group.reason = reason; } };
      group.primaryBody = group.nonemptyBodies.length === 1 ? group.nonemptyBodies[0] : null;
      // A visible shell by itself is not proof of an open picker. Browsers may
      // keep empty/off-canvas menu shells mounted. Require at least one asset
      // row that is actually inside the viewport and not clipped by ancestors.
      group.active = group.visibleBodies.length > 0 || !!(group.envelope && layoutVisible(group.envelope));
      group.hasVisibleRows = group.visibleBodies.length > 0 && (group.visibleRowCount || 0) > 0;
      if (group.nonemptyBodies.length > 1) fail('multiple-content-bodies');
      if (group.bodies.some(body => body.parentElement?.closest?.(BODY))) fail('nested-picker-bodies');
      if (group.knownSection) {
        const unsafe = unsafeEnvelope(group.envelope, root, host);
        if (unsafe) fail(unsafe);
        const branches = new Set(), branchBodies = new Map();
        for (const body of group.bodies) {
          const branch = branchBelow(body, group.envelope, '.am-assets');
          const boundary = branchBelow(body, group.envelope, BOUNDARIES);
          if (!branch.reachesEnvelope || !boundary.reachesEnvelope) fail('picker-ancestry-limit');
          if (branch.element) {
            branches.add(branch.element);
            branchBodies.set(branch.element, (branchBodies.get(branch.element) || 0) + 1);
          }
          // A nested dialog/menu is an independent popup, even if currently
          // empty. It is never treated as the observed auxiliary body.
          if (boundary.element) fail('independent-popup-branch');
          if (group.bodies.length > 1 && body.parentElement !== group.envelope && !branch.element) fail('unknown-auxiliary-branch');
        }
        group.branches = Array.from(branches);
        if (branches.size > 1) fail('multiple-asset-branches');
        if (Array.from(branchBodies.values()).some(count => count > 1)) fail('multiple-bodies-in-asset-branch');
        if (group.bodies.length > 1 && group.branches.some(branch => branch.parentElement !== group.envelope)) fail('unknown-asset-branch');
        if (group.envelope.querySelectorAll(SECTION).length) fail('nested-picker-sections');
      }
    }
    // On Bubinga mobile, one native asset-picker popup can contain multiple
    // populated .am-assets-section blocks (for example 固定 and 取引できる資産).
    // They are separate content sections, not separate pickers. Merge them only
    // when one compact, safe popup ancestor owns every visible section and the
    // actual asset-search field. Independent popups remain ambiguous.
    function commonAncestor(nodes) {
      if (!nodes.length) return null;
      for (let candidate = nodes[0].parentElement, depth = 0; candidate && depth < 12; candidate = candidate.parentElement, depth++) {
        if (!nodes.every(node => candidate.contains(node))) continue;
        const tag = String(candidate.tagName || '').toUpperCase();
        if (!['DIV', 'SECTION', 'ASIDE', 'DIALOG', 'UL', 'NAV'].includes(tag)) continue;
        if (unsafeEnvelope(candidate, root, host)) continue;
        if (!layoutVisible(candidate)) continue;
        const rect = candidate.getBoundingClientRect();
        const view = candidate.ownerDocument?.defaultView;
        const vw = Number(view?.innerWidth) || 0, vh = Number(view?.innerHeight) || 0;
        if (!(rect.width >= 160 && rect.height >= 120 && vw > 0 && vh > 0 &&
          rect.width <= Math.min(vw * 0.94, 920) && rect.height <= vh * 0.98)) continue;
        // Do not merge through a nested dialog/listbox/menu: that would turn
        // two genuinely independent pickers into one guessed click surface.
        if (candidate.querySelector('dialog,[role="dialog"],[role="menu"],[role="listbox"],[popover]')) continue;
        const search = Array.from(candidate.querySelectorAll('input,[role="search"]')).some(input => {
          if (!layoutVisible(input)) return false;
          if (input.matches('[role="search"]')) return true;
          const hint = [input.getAttribute('placeholder'), input.getAttribute('aria-label'), input.getAttribute('data-testid')].filter(Boolean).join(' ');
          return /資産|検索|銘柄|通貨|asset|instrument|symbol|pair|search/i.test(hint) &&
            ['', 'text', 'search'].includes(String(input.getAttribute('type') || '').toLowerCase());
        });
        if (!search) continue;
        const sections = Array.from(candidate.querySelectorAll(SECTION)).filter(layoutVisible);
        if (nodes.some(node => !sections.includes(node))) continue;
        // Every visible populated body inside this popup must belong to one of
        // the candidate sections; never absorb another menu or a chart region.
        const candidateBodies = Array.from(candidate.querySelectorAll(BODY)).filter(layoutVisible);
        const allowedBodies = new Set(nodes.flatMap(node => Array.from(node.querySelectorAll(BODY))));
        if (candidateBodies.some(body => {
          const visibleRows = Array.from(body.querySelectorAll('.am-asset')).filter(row => layoutVisible(row) && row.closest(BODY) === body);
          return visibleRows.length > 0 && !allowedBodies.has(body);
        })) continue;
        const computed = view.getComputedStyle(candidate);
        const role = candidate.getAttribute('role') || '';
        const cls = String(candidate.className || '');
        const popupEvidence = /^(absolute|fixed)$/.test(computed.position || '') ||
          /^(dialog|menu|listbox)$/.test(role) || /asset|instrument|currency|pair|picker|popup|popover|modal|dropdown/i.test(cls) ||
          (computed.backgroundColor && computed.backgroundColor !== 'transparent' && computed.backgroundColor !== 'rgba(0, 0, 0, 0)');
        if (!popupEvidence) continue;
        return candidate;
      }
      return null;
    }
    let logicalGroups = groups.slice();
    let compositeMerged = false;
    const visiblePopulated = groups.filter(group => group.active && group.hasVisibleRows);
    let compositeCandidate = null;
    if (visiblePopulated.length > 1 && visiblePopulated.length <= 10) {
      // Find a shared search popup for a pair first. Do not require every
      // active list in the document to share that popup: an independent second
      // popup must remain a separate active group and preserve the hard stop.
      outer: for (let i = 0; i < visiblePopulated.length; i++) {
        for (let j = i + 1; j < visiblePopulated.length; j++) {
          const pair = [visiblePopulated[i], visiblePopulated[j]];
          if (!pair.every(group => group.safe && group.knownSection && group.envelope)) continue;
          const popup = commonAncestor(pair.map(group => group.envelope));
          if (!popup) continue;
          const contained = groups.filter(group => group.envelope && popup.contains(group.envelope));
          const containedActive = visiblePopulated.filter(group => contained.includes(group));
          if (containedActive.length < 2 || contained.length > 8 ||
              !contained.every(group => group.safe && group.knownSection) ||
              !pair.every(group => contained.includes(group))) continue;
          const containedBodies = Array.from(popup.querySelectorAll(BODY));
          const owned = new Set(contained.flatMap(group => group.bodies));
          const foreignPopulated = containedBodies.some(body => {
            if (owned.has(body)) return false;
            return Array.from(body.querySelectorAll('.am-asset')).some(row => row.closest(BODY) === body);
          });
          if (foreignPopulated) continue;
          const bodies = [...new Set(containedBodies)];
          const nonemptyBodies = bodies.filter(body => Array.from(body.querySelectorAll('.am-asset')).some(row => row.closest(BODY) === body));
          const visibleBodies = bodies.filter(layoutVisible);
          const visibleRowCount = bodies.reduce((sum, body) => sum + Array.from(body.querySelectorAll('.am-asset')).filter(row => row.closest(BODY) === body && layoutVisible(row)).length, 0);
          const rowCount = bodies.reduce((sum, body) => sum + Array.from(body.querySelectorAll('.am-asset')).filter(row => row.closest(BODY) === body).length, 0);
          const sections = contained.map(group => group.envelope);
          const composite = {
            envelope: popup, bodies, primaryBody: nonemptyBodies.length === 1 ? nonemptyBodies[0] : null,
            nonemptyBodies, visibleBodies,
            bodyRows: bodies.map(body => { const ownedRows = Array.from(body.querySelectorAll('.am-asset')).filter(row => row.closest(BODY) === body); return { body, rows: ownedRows.length, visibleRows: ownedRows.filter(layoutVisible).length }; }),
            active: true, safe: true, reason: '', knownSection: true, knownComposite: true,
            rowCount, visibleRowCount, hasVisibleRows: visibleRowCount > 0,
            branches: sections, sectionGroups: contained, compositeSearchOwned: true
          };
          compositeCandidate = { popup, contained, composite, coveredActive: containedActive.length };
          if (containedActive.length >= visiblePopulated.length) break outer;
        }
      }
    }
    if (compositeCandidate) {
      const containedSet = new Set(compositeCandidate.contained);
      logicalGroups = logicalGroups.filter(group => !containedSet.has(group));
      logicalGroups.push(compositeCandidate.composite);
      compositeMerged = true;
    }
    // Logical pickers are counted only when they contain on-screen asset rows.
    // Empty shells left mounted by the site are not a second selectable list.
    // Multiple populated sections may be treated as one picker only through the
    // common popup/search proof above; independent pickers remain a hard stop.
    const activeGroups = logicalGroups.filter(group => group.active && group.hasVisibleRows);
    const limitReached = raw.length > MAX_BODIES || rowLimitReached;
    const ambiguous = limitReached || activeGroups.length > 1 || activeGroups.some(group => !group.safe);
    const diagnostics = {
      rootKind: root.nodeType === 9 ? 'document' : 'shadow-root', rawBodies: raw.length,
      visibleBodies: groups.reduce((sum, group) => sum + group.visibleBodies.length, 0),
      nonemptyBodies: groups.reduce((sum, group) => sum + group.nonemptyBodies.length, 0),
      visibleNonemptyBodies: groups.reduce((sum, group) => sum + group.nonemptyBodies.filter(body => group.visibleBodies.includes(body)).length, 0),
      sectionGroups: groups.length, compositeMerged, logicalPickers: activeGroups.length, totalLogicalPickers: logicalGroups.length,
      excludedBodies, limitReached, ambiguous,
      groups: logicalGroups.slice(0, 12).map(group => ({
        envelope: describe(group.envelope), knownSection: group.knownSection, knownComposite: !!group.knownComposite, sectionCount: group.knownComposite ? group.branches.length : 1, bodyCount: group.bodies.length,
        visibleBodyCount: group.visibleBodies.length, nonemptyBodyCount: group.nonemptyBodies.length,
        rowCount: group.rowCount, visibleRowCount: group.visibleRowCount || 0, hasVisibleRows: !!group.hasVisibleRows, assetBranches: group.branches.length, active: group.active, safe: group.safe, reason: group.reason || null,
        bodies: group.bodyRows.slice(0, 8).map(({ body, rows, visibleRows }) => ({ ...describe(body), rows, visibleRows, visible: group.visibleBodies.includes(body),
          directSectionChild: !!group.envelope && body.parentElement === group.envelope, primary: body === group.primaryBody }))
      }))
    };
    return { groups: logicalGroups, activeGroups, ambiguous, diagnostics };
  }
  const api = Object.freeze({ version: '1.1.0', inspect, layoutVisible, describe, unsafeEnvelope,
    selectors: Object.freeze({ body: BODY, section: SECTION, extensions: EXTENSIONS, forbidden: FORBIDDEN, modals: MODALS }) });
  globalThis.BAI_CURRENCY_PICKER = api;
  if (typeof window !== 'undefined') window.BAI_CURRENCY_PICKER = api;
})();
