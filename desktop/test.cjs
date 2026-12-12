// Ejecutar desde desktop con playwright instalado y ELECTRON apuntando a Electron 45.
const { _electron } = require('playwright')
const assert = require('node:assert/strict')
const { test } = require('node:test')
const fs = require('node:fs/promises')
const os = require('node:os')
const path = require('node:path')

test('Morfi de escritorio conserva el tamaño y abre los dos juegos', async t => {
  const profile = await fs.mkdtemp(path.join(os.tmpdir(),'morfi-desktop-'))
  t.after(()=>fs.rm(profile,{recursive:true,force:true}))
  const electron = await _electron.launch({
    executablePath:process.env.ELECTRON,
    args:[path.resolve('dist/app'),'--user-data-dir='+profile]
  })
  try {
    const page = await electron.firstWindow()
    const pet = page.locator('#morfi')
    await page.click('#activate')
    await page.waitForFunction(()=>!document.body.classList.contains('capture'))
    const width = await pet.evaluate(el=>el.offsetWidth)
    async function open() {
      await electron.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].webContents.send('action','menu'))
      await page.waitForSelector('.hand')
    }
    await open()
    await page.click('[aria-label="Aumentar tamaño"]')
    assert.equal(await page.locator('.sizing output').textContent(),'110%')
    assert.ok(await pet.evaluate(el=>el.offsetWidth)>width)
    for (const game of ['Laberinto','Vuelo de Morfi']) {
      await page.getByText(game,{exact:true}).click()
      await page.waitForSelector('#flight[data-state=ready]')
      await page.waitForSelector('.hand',{state:'detached'})
      await page.keyboard.press(game==='Laberinto'?'ArrowLeft':'Space')
      await page.waitForSelector('#flight[data-state=live]')
      await page.keyboard.press('p')
      await page.waitForSelector('#flight[data-state=paused]')
      await page.keyboard.press('Escape')
      await page.waitForFunction(()=>!document.body.classList.contains('capture'))
      assert.equal(await page.locator('#flight').count(),0)
      await open()
    }
    await page.reload()
    await page.waitForFunction(()=>!document.body.classList.contains('capture'))
    assert.ok(await pet.evaluate(el=>el.offsetWidth)>width)
    assert.equal(await page.locator('dialog[open]').count(),0)
  } finally {
    await electron.close()
  }
})
