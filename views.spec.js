import {test,expect} from '@playwright/test'

test('gallery and docs share a count and only record page loads',async({page})=>{
  const posts=[]
  page.on('request',req=>{if(req.url().endsWith('/api/viewers'))posts.push(req.method())})
  await page.goto('/')
  const views=page.locator('.page-views')
  const total=async()=>Number((await views.innerText()).replace(/\D/g,''))
  const initial=await total()
  expect(initial).toBeGreaterThan(0)
  await page.getByLabel('Search icons').fill('bell')
  await page.goto('/docs/')
  expect(await total()).toBeGreaterThan(initial)
  await page.reload()
  await expect(views).toBeVisible()
  expect(posts).toEqual(['POST','POST','POST'])
})

test('gallery works without a counter service',async({page})=>{
  await page.route('**/api/viewers',route=>route.fulfill({status:503}))
  await page.goto('/')
  await expect(page.locator('.tile svg')).toHaveCount(80)
  await expect(page.locator('.page-views')).toHaveCount(0)
})
