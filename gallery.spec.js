import {test,expect} from '@playwright/test'

test('motion, stereo playback and mute',async({page})=>{
  await page.addInitScript(()=>{
    window.sounds=0
    const start=AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start=function(...args){
      if(this.buffer.numberOfChannels===2 && this.buffer.getChannelData(0).some(x=>Math.abs(x)>.001))window.sounds++
      return start.apply(this,args)
    }
  })
  await page.goto('/')
  await expect(page.locator('.tile svg')).toHaveCount(80)
  await page.screenshot({path:'test-results/desktop.png'})
  await page.locator('.tile').first().hover()
  expect(await page.evaluate(()=>document.getAnimations().length)).toBeGreaterThan(0)
  const count=()=>page.evaluate(()=>window.sounds)
  expect(await count()).toBe(0)
  await page.locator('.sound').click()
  await expect.poll(count).toBe(1)
  await page.getByLabel('Play Rocket',{exact:true}).hover()
  await expect.poll(count).toBe(2)
  await page.locator('.sound').click()
  await page.getByLabel('Play Bell').click()
  expect(await count()).toBe(2)
})

test('mobile search, styles and favorites',async({page})=>{
  await page.setViewportSize({width:390,height:844})
  await page.goto('/')
  await expect(page.locator('.tile svg')).toHaveCount(80)
  await page.screenshot({path:'test-results/mobile.png'})
  expect(await page.evaluate(()=>document.body.scrollWidth)).toBe(390)
  for(const variant of ['solid','duotone','glass','tonal','outline']){
    await page.getByLabel('Icon style').selectOption(variant)
    await expect(page.locator('[data-variant='+variant+']')).toHaveCount(80)
  }
  await page.getByPlaceholder('Search icons...').fill('Rocket')
  await expect(page.getByLabel('Play Rocket',{exact:true})).toBeVisible()
  await page.getByLabel('Save Rocket',{exact:true}).click()
  await page.reload()
  await page.getByText('Favorites').click()
  await expect(page.locator('.tile')).toHaveText('Rocket')
})

test('animation requires explicit opt-in and sound works alone', async ({page}) => {
  await page.route('**/animation-test', route => route.fulfill({
    contentType:'text/html',
    body:'<div id="root"></div><script type="module" src="/animation.fixture.jsx"></script>'
  }))
  await page.addInitScript(() => {
    window.motion = window.audio = 0
    const animate = Element.prototype.animate
    Element.prototype.animate = function(...args) {
      window.motion++
      return animate.apply(this,args)
    }
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function(...args) {
      window.audio++
      return start.apply(this,args)
    }
  })
  await page.goto('/animation-test')
  const counts = () => page.evaluate(()=>[window.motion,window.audio])
  await page.getByText('Default').hover()
  await page.getByText('Default').click()
  expect(await counts()).toEqual([0,0])
  await page.getByText('Sound only').click()
  await expect.poll(counts).toEqual([0,1])
  await page.getByText('Animated').hover()
  expect((await counts())[0]).toBeGreaterThan(0)
  expect((await counts())[1]).toBe(1)
  expect(await page.getByText('Animated').locator('svg').evaluate(el=>el.getAnimations()[0].effect.getTiming().duration)).toBe(750)
})

test('catalog loads one group initially and supports the last page',async({page})=>{
  const files = new Set()
  page.on('request',r=>{if(r.url().includes('/library/generated/')) files.add(r.url())})
  await page.goto('/')
  await expect(page.locator('.tile svg')).toHaveCount(80)
  expect(files.size).toBe(1)
  await page.getByRole('combobox',{name:'Page',exact:true}).first().selectOption('124')
  await expect(page.locator('.pager').first()).toContainText('9921–10000 of 10,000')
  await expect(page.locator('.tile svg')).toHaveCount(80)
  expect(files.size).toBe(2)
  await page.locator('.tile').first().click()
  expect(await page.evaluate(()=>document.querySelector('dialog .artboard svg').getAnimations().length)).toBeGreaterThan(0)
})

test('effect selector applies each preset and respects reduced motion',async({page})=>{
  await page.goto('/')
  const selector=page.getByLabel('Animation effect')
  const bell=page.locator('[data-icon="bell"]')
  await expect(bell).toBeVisible()
  const options=await selector.locator('option').evaluateAll(nodes=>nodes.map(n=>n.value))
  expect(options).toHaveLength(20)
  const preview=()=>bell.evaluate(svg=>{
    svg.closest('button').dispatchEvent(new PointerEvent('pointerover',{bubbles:true,pointerType:'mouse'}))
    return svg.getAnimations()[0]?.effect.getKeyframes().map(k=>k.transform)??[]
  })
  const sequences=new Set()
  for(const value of options.filter(v=>v!=='none'&&v!=='auto')){
    await selector.selectOption(value)
    const frames=await preview()
    expect(frames.length).toBeGreaterThan(1)
    sequences.add(JSON.stringify(frames))
  }
  expect(sequences.size).toBe(18)
  await selector.selectOption('none')
  expect(await preview()).toEqual([])
  await page.locator('.reset').click()
  await expect(selector).toHaveValue('auto')
  await page.emulateMedia({reducedMotion:'reduce'})
  expect(await preview()).toEqual([])
})

test('preview colors, swap, save and restore after reload',async({page})=>{
  await page.goto('/')
  const open=page.getByRole('button',{name:'Preview colors',exact:true})
  await open.click()
  const tile=page.locator('.tile').first()
  const svg=tile.locator('svg')
  const fg=page.getByLabel('Icon hex')
  const bg=page.getByLabel('Background hex')
  await fg.fill('#12ab34')
  await bg.fill('123')
  await bg.press('Enter')
  await tile.hover()
  await expect(svg).toHaveCSS('color','rgb(18, 171, 52)')
  await expect(tile).toHaveCSS('background-color','rgb(17, 34, 51)')
  await page.getByLabel('Swap colors').click()
  await expect(fg).toHaveValue('#112233')
  await page.getByText('Save pair',{exact:true}).click()
  await page.reload()
  await open.click()
  await page.getByLabel('#112233 on #12ab34').click()
  await expect(bg).toHaveValue('#12AB34')
  await page.getByText('Unsave pair').click()
  await expect(page.locator('.saved-pairs')).toHaveCount(0)
  await page.getByLabel('Midnight').click()
  await expect(tile).toHaveCSS('background-color','rgb(17, 17, 17)')
  await page.getByText('Reset colors').click()
  await expect(bg).toHaveValue('#FFFFFF')
  await fg.fill('ffffff')
  await expect(page.locator('.palette output')).toContainText('Low contrast')
  await page.getByLabel('Reset appearance and order').click()
  await expect(fg).toHaveValue('#111111')
  for(const width of [1280,390,320]){
    await page.setViewportSize({width,height:950})
    expect(await page.evaluate(()=>document.body.scrollWidth)).toBe(width)
    await page.screenshot({path:'test-results/colors-'+width+'.png'})
  }
})

test('glass colors, opacity, presets and reset are isolated from other styles',async({page})=>{
  await page.goto('/')
  const style=page.getByLabel('Icon style')
  const toggle=page.getByRole('button',{name:'Preview colors',exact:true})
  await toggle.click()
  await expect(page.locator('.palette')).toBeVisible()
  await style.selectOption('glass')
  await expect(toggle).toHaveCount(0)
  await expect(page.locator('.palette')).toHaveCount(0)
  await expect(page.getByLabel('Background hex')).toHaveCount(1)
  const bell=page.locator('[data-icon="bell"]')
  const top=bell.locator('stop').first(), base=bell.locator('stop').last()
  await expect(top).toHaveAttribute('stop-opacity','0.22')
  await page.getByLabel('Highlight hex').fill('#fa00aa')
  await page.getByLabel('Base hex').fill('010203')
  await page.getByLabel('Highlight opacity').press('End')
  await expect(top).toHaveAttribute('stop-color','#fa00aa')
  await expect(base).toHaveAttribute('stop-color','#010203')
  await expect(top).toHaveAttribute('stop-opacity','1')
  await page.getByLabel('Swap glass colors').click()
  await expect(top).toHaveAttribute('stop-color','#010203')
  const background=page.locator('.glass-panel').getByLabel('Background hex')
  await background.fill('#102030')
  await page.getByLabel('Glacier').click()
  await expect(page.locator('.tile').first()).toHaveCSS('background-color','rgb(16, 32, 48)')
  await expect(page.locator('.glass-chip')).toHaveCSS('background-color','rgb(16, 32, 48)')
  await style.selectOption('outline')
  const shared=page.locator('.palette').getByLabel('Background hex')
  await expect(shared).toHaveValue('#102030')
  await shared.fill('#192033')
  await style.selectOption('glass')
  await expect(background).toHaveValue('#192033')
  await expect(base).toHaveAttribute('stop-color','#111111')
  await expect(top).toHaveAttribute('stop-opacity','0.8')
  for(const width of [1280,390,320]){
    await page.setViewportSize({width,height:980})
    expect(await page.evaluate(()=>document.body.scrollWidth)).toBe(width)
    await page.screenshot({path:'test-results/glass-'+width+'.png'})
  }
  await style.selectOption('outline')
  await expect(page.locator('.glass-panel')).toHaveCount(0)
  await expect(bell).toHaveCSS('color','rgb(17, 17, 17)')
  await style.selectOption('glass')
  await expect(base).toHaveAttribute('stop-color','#111111')
  await page.getByText('Reset glass').click()
  await expect(base).toHaveAttribute('stop-color','currentColor')
  await expect(top).toHaveAttribute('stop-opacity','0.22')
})

test('configured icon exports match the preview',async({page,context})=>{
  await context.grantPermissions(['clipboard-read','clipboard-write'])
  await page.goto('/')
  await page.getByLabel('Icon style').selectOption('glass')
  await page.getByLabel('Glacier').click()
  await page.getByLabel('Background hex').fill('#192033')
  await page.getByLabel('Animation effect').selectOption('bounce')
  await page.locator('.sound').click()
  await page.getByLabel('Play Bell',{exact:true}).click()
  const dialog=page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await page.screenshot({path:'test-results/icon-detail.png'})
  const clipboard=()=>page.evaluate(()=>navigator.clipboard.readText())
  await dialog.getByRole('button',{name:'Copy install command'}).click()
  expect(await clipboard()).toBe('pnpm add @caeracons/react')
  await dialog.getByText('Copy JSX').click()
  const code=await clipboard()
  for(const text of ["import { Bell } from '@caeracons/react'",'variant="glass"','effect="bounce"','sound={true}','animation={true}','#192033','#111111','#dddddd','0.8'])expect(code).toContain(text)
  await dialog.getByLabel('Edit settings').click()
  await dialog.getByLabel('Size (px)').selectOption('64')
  await dialog.getByLabel('Trigger').selectOption('click')
  await dialog.getByText('JSX only').click()
  await dialog.getByText('Copy JSX').click()
  expect(await clipboard()).toMatch(/^<Bell[\s\S]+size=\{64\}[\s\S]+animate="click"/)
  await dialog.getByText('Copy SVG').click()
  const svg=await clipboard()
  expect(svg).toContain('width="64"')
  expect(svg).toContain('fill="#192033"')
  expect(svg).toContain('stop-color="#dddddd"')
  const more=dialog.getByLabel('More export options')
  await more.click()
  await dialog.getByText('Copy Data URL').click()
  expect(decodeURIComponent((await clipboard()).split(',')[1])).toBe(svg)
  for(const ext of ['SVG','PNG']){
    await more.click()
    const ready=page.waitForEvent('download')
    await dialog.getByText('Download '+ext).click()
    const file=await ready
    expect(file.suggestedFilename()).toBe('bell.'+ext.toLowerCase())
    const data=await (await import('node:fs/promises')).readFile(await file.path())
    if(ext==='PNG'){
      expect(data.readUInt32BE(16)).toBe(64)
      expect(data.readUInt32BE(20)).toBe(64)
    }else expect(data.toString()).toBe(svg)
  }
  await page.setViewportSize({width:360,height:800})
  await dialog.evaluate(el=>{el.scrollTop=0})
  expect(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true)
  await page.screenshot({path:'test-results/icon-detail-mobile.png'})
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await page.getByLabel('Play Music note 2',{exact:true}).click()
  await expect(page.locator('.snippet code')).toContainText('import { MusicNote2 }')
})

test('monochrome defaults, search shortcut and responsive toolbar',async({page})=>{
  await page.goto('/')
  await expect(page.locator('.tile svg').first()).toHaveCSS('color','rgb(17, 17, 17)')
  await page.keyboard.press('/')
  await expect(page.getByLabel('Search icons')).toBeFocused()
  for(const width of [320,390,430,600,640,768,1024,1050,1440]){
    await page.setViewportSize({width,height:860})
    expect(await page.evaluate(()=>document.documentElement.scrollWidth),String(width)).toBe(width)
    const clipped=await page.locator('.tools > *').evaluateAll(items=>items.filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.className))
    expect(clipped,String(width)).toEqual([])
    if(width===768)await page.screenshot({path:'test-results/tablet.png'})
  }
})
