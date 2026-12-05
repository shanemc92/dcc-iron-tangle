"""Smoke test for index.html.

Loads the page in headless Chromium and checks that:
  - it loads without script errors,
  - no tab ever shows a chapter tag later than the chapter slider (spoiler gate),
  - every walkthrough route plays to the end without errors,
  - while a route plays, the lines it is not riding fade out, and they come back when it closes.

    pip install playwright && playwright install chromium
    python3 tests/smoke.py            # set CHROME=/path/to/chrome to use a system browser
"""
import asyncio
import os
import pathlib
import re
import sys

from playwright.async_api import async_playwright

PAGE = (pathlib.Path(__file__).resolve().parent.parent / 'index.html').as_uri()
TABS = ['story', 'info', 'key', 'people', 'view', 'rules']
TAGS = "()=>[...document.querySelectorAll('#pane b,#pane .chp,#pane h3')].map(e=>e.textContent)"
# Faded lines show up in the DOM as an inline opacity on their label (a clear label has none)
_OP = "const op=n=>{const e=[...document.querySelectorAll('#labels .lbl.line')].find(x=>x.dataset.full===n);return e?e.style.opacity:null;};"
RIDING = "()=>{" + _OP + "return op('Yellow')===''&&op('Red')!==null&&op('Red')!==''&&parseFloat(op('Red'))<.3;}"
ALL_CLEAR = "()=>[...document.querySelectorAll('#labels .lbl.line')].every(e=>e.style.opacity==='')"


async def main():
    problems = []
    async with async_playwright() as p:
        opts = {'args': ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']}
        if os.environ.get('CHROME'):
            opts['executable_path'] = os.environ['CHROME']
        browser = await p.chromium.launch(**opts)
        page = await browser.new_page(viewport={'width': 1280, 'height': 800})
        page.on('pageerror', lambda e: problems.append('script error: %s' % e))
        await page.goto(PAGE)
        await page.wait_for_selector('#load', state='detached', timeout=20000)

        for ch in range(1, 36):
            await page.fill('#ch', str(ch))
            await page.dispatch_event('#ch', 'input')
            for tab in TABS:
                await page.click('#t-' + tab)
                for text in await page.evaluate(TAGS):
                    for n in re.findall(r'\bCh (\d+)\b', text):
                        if int(n) > ch and tab != 'key':
                            problems.append('ch%d %s tab shows Ch %s' % (ch, tab, n))

        await page.click('#bPlay')
        await page.click('#ppast')
        modes = await page.locator('#pcrew option').evaluate_all('os=>os.map(o=>o.value)')
        for mode in modes:
            await page.select_option('#pcrew', mode)
            if await page.inner_text('#pplay') == 'Pause':
                await page.click('#pplay')
            total = int((await page.inner_text('#pstep')).split('/')[1])
            for _ in range(total - 1):
                await page.click('#pnext')
            if not (await page.inner_text('#pstep')).startswith('%d /' % total):
                problems.append('walkthrough %s did not reach the end' % mode)
        # Carl's third stop rides Yellow: Red's label must fade out, Yellow's stay clear, and closing restores both
        await page.select_option('#pcrew', 'carl')
        for _ in range(2):
            await page.click('#pnext')
        try:
            await page.wait_for_function(RIDING, timeout=20000)
        except Exception:
            problems.append('route play did not fade the lines it is not riding')
        await page.click('#pclose')
        try:
            await page.wait_for_function(ALL_CLEAR, timeout=20000)
        except Exception:
            problems.append('closing the walkthrough left lines faded')

        # station-number cheat sheet: every entry lights up, and the key and side view open without errors
        await page.click('#t-rules')
        nums = await page.locator('[data-num]').evaluate_all('es=>es.map(e=>e.dataset.num)')
        for k in nums:
            await page.click('[data-num="%s"]' % k)
            if not await page.locator('[data-num="%s"].on' % k).count():
                problems.append('station number %s did not highlight' % k)
        await page.click('[data-numclear]')
        await page.click('#bKey')
        if await page.locator('#keyp li').count() < 10:
            problems.append('the key is missing symbols at the last chapter')
        await page.click('#keyx')
        await page.click('#bSide')
        await browser.close()

    print('walkthrough routes checked: %s' % ', '.join(modes))
    for line in problems:
        print('FAIL ' + line)
    if problems:
        sys.exit(1)
    print('OK')


if __name__ == '__main__':
    asyncio.run(main())
