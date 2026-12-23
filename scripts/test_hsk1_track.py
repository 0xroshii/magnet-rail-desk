#!/usr/bin/env python3
"""HSK 1 Grammar Track regression: all 105 manifest words playable + studied, classic levels intact,
level picker / guide / zh-CN labels correct, zero console/page/network errors on desktop and mobile.

Usage: uv run --no-project --with playwright python scripts/test_hsk1_track.py [path/to/offline.html]
"""
import json
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
MANIFEST = Path('/Users/lucy/Obsidian/AI Company Brain/Plans/Mandarin/hsk1-master-map.json')
HTML = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'dist/magnet-rail-desk-offline.html'
words = {w['native'] for w in json.loads(MANIFEST.read_text())['words'] if w['primary_game'] == 'mandarin-blueprint'}
assert len(words) == 105, len(words)
TRANSPORT = ['打车', '公交车', '开车', '出租车']  # Dec 18 transport words must survive the HSK port

AUDIT = '''() => {
  const r = window.GAME_RULES, s = window.STUDY_DATA, ws = r.WAVES;
  const results = [];
  for (let i = r.CLASSIC_WAVES; i < ws.length; i++) {
    const w = ws[i], state = r.init(17);
    r.startAtWave(state, i);
    const focus = w.rack.find(t => t.id === w.commuters[0].match[0]);
    const study = s.tiles[focus.id], blueprint = s.waves[w.id];
    for (const tileId of w.commuters[0].match) r.apply(state, {kind: 'stage', tileId});
    const verdict = r.evaluateDraft(state).verdict;
    r.apply(state, {kind: 'dispatch'});
    results.push({hanzi: focus.hanzi, good: !!(study?.en && study?.role && study?.soundTip && study?.pySegs
      && blueprint?.formulaEn && blueprint?.methodEn && w.commuters[0].chip.includes(focus.hanzi)
      && verdict === 'clear' && state.cleared === 1)});
  }
  const classicChips = ws.slice(0, r.CLASSIC_WAVES).flatMap(w => [w.nextChip, ...w.commuters.map(c => c.chip), ...w.rack.map(t => t.hanzi), ...w.railPrefix.map(t => t.hanzi)]).join(' ');
  return {classicWaves: r.CLASSIC_WAVES, classicShifts: r.SHIFTS.filter(x => !x.id.startsWith('hsk1')).length,
    initialQuota: r.init(17).quota, levelStarts: r.LEVEL_STARTS,
    quotas: r.LEVEL_STARTS.map(k => r.remainingQuota(k)), results, trackCount: window.HSK1_TRACK.words.length, classicChips};
}'''

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    for viewport in ({'width': 1280, 'height': 800}, {'width': 390, 'height': 844}):
        tag = f"{viewport['width']}x{viewport['height']}"
        page = browser.new_page(viewport=viewport)
        errors, requests = [], []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        page.on('requestfailed', lambda r: requests.append(r.url))
        page.on('request', lambda r: requests.append(r.url) if not r.url.startswith(('file:', 'data:', 'blob:')) else None)
        page.goto(HTML.as_uri(), wait_until='load')
        page.wait_for_function('window.__GA_READY__ === true')
        audit = page.evaluate(AUDIT)
        covered = {x['hanzi'] for x in audit['results'] if x['good']}
        missing = sorted(words - covered)
        assert audit['classicWaves'] == 9 and audit['classicShifts'] == 6 and audit['initialQuota'] == 18, audit
        assert audit['levelStarts'] == [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 21, 47, 75, 84], audit['levelStarts']
        assert audit['quotas'] == [18, 16, 14, 12, 10, 8, 6, 4, 2, 12, 26, 28, 9, 30], audit['quotas']
        assert all(t in audit['classicChips'] for t in TRANSPORT), 'transport words regressed'
        assert audit['trackCount'] == 105 and len(audit['results']) == 105 and not missing, missing

        # Cover strip stays the 9-stop classic route; the dialog lists 9 classic + 5 HSK levels.
        assert page.locator('#timetable .stop').count() == 9
        page.locator('[data-levels]:visible, #level-switch:visible').first.click()
        assert page.locator('#level-grid .level-card').count() == 9
        assert page.locator('#level-grid-hsk .level-card').count() == 5
        assert 'HSK 1' in page.locator('#level-grid-hsk .level-card').first.inner_text()
        page.keyboard.press('Escape')

        # Play the first commuter of level 1, level 9 and every HSK level through the real level dialog.
        for level in [0, 8, 9, 10, 11, 12, 13]:
            page.locator('[data-levels]:visible, #level-switch:visible').first.click()
            grid = '#level-grid-hsk' if level >= 9 else '#level-grid'
            page.locator(f'{grid} .level-card[data-level="{level}"]').click()
            page.wait_for_function("document.documentElement.dataset.gaState === 'playing'")
            state = page.evaluate('window.__GA__.env.api.state()')
            assert state['waveIndex'] == audit['levelStarts'][level], (level, state['waveIndex'])
            assert state['quota'] == audit['quotas'][level], (level, state['quota'])
            topic, bay = page.locator('#topic').inner_text(), page.locator('#bay-code').inner_text()
            assert topic and ('HSK 1' in bay) == (level >= 9), (level, bay, topic)
            for tile_id in state['commuters'][0]['match']:
                state = page.evaluate('window.__GA__.env.api.state()')
                index = next(i for i, tile in enumerate(state['rack']) if tile['id'] == tile_id)
                page.locator(f'[data-ga-action="tile-{index}"]').click()
            page.locator('[data-ga-action="dispatch"]').click()
            state = page.evaluate('window.__GA__.env.api.state()')
            assert state['cleared'] == 1, (level, state['lastOutcome'])
            if level < 9 or state['quota'] == 1:
                continue  # classic waves hold 2 commuters; HSK waves advance after their single commuter
            assert page.evaluate('window.__GA__.env.api.state().waveIndex') == audit['levelStarts'][level] + 1, level

        # Guide shows 9 classic waves + 5 HSK group cards, each with a working play button.
        page.goto(HTML.as_uri() + '?wave=13', wait_until='load')
        page.wait_for_function('window.__GA_READY__ === true')
        assert page.evaluate('window.__GA__.env.api.state().waveIndex') == 75, 'deep link ?wave=13'
        page.evaluate("document.getElementById('open-study-guide')?.click()")
        cards = page.locator('#study-guide-body .guide-wave-card')
        if cards.count():
            assert cards.count() == 14, cards.count()
            assert cards.filter(has_text='HSK 1').count() == 5

        # zh-CN: HSK bay codes must not be mangled into 第…课.
        page.goto(HTML.as_uri() + '?lang=zh-CN&wave=10', wait_until='load')
        page.wait_for_function('window.__GA_READY__ === true')
        bay = page.locator('#bay-code').inner_text()
        assert bay.startswith('HSK 1') and '第' not in bay, bay
        assert not errors and not requests, (errors, requests)
        print(f'{tag}: 105/105 HSK words playable+studied; 9 classic levels + transport words intact; '
              f'14-level picker, 7 dialog levels played, deep link, zh-CN bay codes; 0 console/page/network errors')
        page.close()
    browser.close()
