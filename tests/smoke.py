"""Smoke test for index.html.

Loads the page in headless Chromium and checks that:
  - it loads without script errors,
  - no tab ever shows a chapter tag later than the chapter slider (spoiler gate),
  - every walkthrough route plays to the end without errors.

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
        await page.click('#pclose')
        await browser.close()

    print('walkthrough routes checked: %s' % ', '.join(modes))
    for line in problems:
        print('FAIL ' + line)
    if problems:
        sys.exit(1)
    print('OK')


if __name__ == '__main__':
    asyncio.run(main())
