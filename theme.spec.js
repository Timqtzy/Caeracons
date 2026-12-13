import {test,expect} from '@playwright/test'

test('theme follows the system until overridden and persists across pages',async({page})=>{
  await page.emulateMedia({colorScheme:'dark'})
  await page.goto('/')
  const root=page.locator('html')
  await expect(root).toHaveAttribute('data-theme','dark')
  await expect(page.locator('.tile svg').first()).toHaveCSS('color','rgb(250, 250, 250)')
  await page.screenshot({path:'test-results/dark.png'})
  await page.getByLabel('Play Bell',{exact:true}).click()
  await expect(page.getByLabel('Include background in exports')).not.toBeChecked()
  await page.keyboard.press('Escape')
  await page.emulateMedia({colorScheme:'light'})
  await expect(root).toHaveAttribute('data-theme','light')
  await page.getByLabel('Preview colors',{exact:true}).click()
  await page.getByLabel('Icon hex').fill('#12ab34')
  await page.getByLabel('Switch to dark mode').click()
  await expect(page.getByLabel('Icon hex')).toHaveValue('#12AB34')
  await expect(page.locator('.tile').first()).toHaveCSS('background-color','rgb(255, 255, 255)')
  await page.getByText('Reset colors',{exact:true}).click()
  await expect(page.locator('.tile').first()).toHaveCSS('background-color','rgb(21, 21, 21)')
  await page.goto('/docs/')
  await expect(root).toHaveAttribute('data-theme','dark')
  await page.getByLabel('Switch to light mode').click()
  await page.reload()
  await expect(root).toHaveAttribute('data-theme','light')
})

test('theme controls fit small screens on both pages',async({page})=>{
  await page.emulateMedia({colorScheme:'dark'})
  for(const path of ['/','/docs/']){
    await page.goto(path)
    for(const width of [320,360,390,430,601]){
      await page.setViewportSize({width,height:800})
      await expect(page.locator('.theme-toggle')).toBeInViewport()
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width)
      const clipped=await page.locator('header button,header a').evaluateAll(els=>els.filter(e=>e.offsetHeight>40||e.scrollWidth>e.clientWidth+1).map(e=>e.outerHTML.slice(0,60)))
      expect(clipped,path+width).toEqual([])
    }
  }
})
