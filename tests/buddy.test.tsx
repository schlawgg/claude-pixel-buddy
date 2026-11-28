import { expect, test } from 'claude-code/testing'

test('the crab sits on the backdrop and types while Claude works', async ($, on) => {
  on('clock.now', () => ({ value: 1000 }) as never)
  on('clock.every', () => ({ value: { cancel() {} } }) as never)
  on('clock.after', () => ({ value: { cancel() {} } }) as never)
  on('theme.set', () => ({ value: { isDrawn: true } }) as never)
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('prompt.submit', (_, e) => e as never)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.prompt.submit({ text: 'hi' } as never)

  const ui = await $.ui.mount({
    plugin: 'pixel-buddy',
    component: 'Backdrop',
    surface: 'desktop',
    props: { scene: 'pixel-buddy', plugin: 'pixel-buddy', glass: false },
  } as never)
  const svg = (await ui.find({ type: 'Svg' } as never)) as unknown
  const src = JSON.stringify(svg)
  expect(src).toContain('tapL')
  expect(src).toContain('#d97757')
  await ui.unmount()

  const band = await $.ui.mount({
    plugin: 'pixel-buddy',
    component: 'AbovePrompt',
    surface: 'terminal',
    props: { hasSurvey: false, isCollapsed: false, isWorking: false },
  } as never)
  expect((await band.find({ type: 'Text', text: /▐▛/ }))?.text).toContain('▐▛')
  await band.unmount()
})

test('a stroll is one short move to a new spot', async ($, on) => {
  on('state.get', (_, e) => {
    const key = (e as { key?: string }).key
    const value = key === 'mood' ? 'idle' : key === 'gaze' ? 'none' : key === 'pos' ? { from: 0, to: 30 } : key === 'live' ? true : 'hi'
    return { value: { value, version: 1 } } as never
  })
  const ui = await $.ui.mount({
    plugin: 'pixel-buddy', component: 'Backdrop', surface: 'desktop',
    props: { scene: 'pixel-buddy', plugin: 'pixel-buddy', glass: false },
  } as never)
  const src = JSON.stringify(await ui.find({ type: 'Svg' } as never))
  expect(src).toContain('class=\\"walk\\"')
  expect(src).toContain('translate(30,0)')
  expect(src).toContain('@keyframes stroll')
  expect(src).not.toContain('infinite')
  await ui.unmount()
})

test('outside a burst the crab is a still picture with no animation at all', async ($, on) => {
  on('state.get', (_, e) => {
    const key = (e as { key?: string }).key
    const value = key === 'mood' ? 'love' : key === 'gaze' ? 'none' : key === 'pos' ? { from: 0, to: 12 } : key === 'live' ? false : 'hi'
    return { value: { value, version: 1 } } as never
  })
  const ui = await $.ui.mount({
    plugin: 'pixel-buddy', component: 'Backdrop', surface: 'desktop',
    props: { scene: 'pixel-buddy', plugin: 'pixel-buddy', glass: false },
  } as never)
  const src = JSON.stringify(await ui.find({ type: 'Svg' } as never))
  expect(src).toContain('class=\\"crab\\"')
  expect(src).toContain('translate(12,0)')
  expect(src).not.toContain('animation')
  expect(src).not.toContain('keyframes')
  expect(src).not.toContain('animate')
  await ui.unmount()
})
