import { expect, test } from 'claude-code/testing'

const MOODS = ['idle', 'working', 'done', 'sleepy', 'poked', 'dizzy', 'love', 'laugh', 'sad', 'shocked', 'proud', 'dance', 'bored', 'scared', 'celebrate', 'excited', 'angry', 'curious']

for (const mood of MOODS) {
  test(`the crab draws as ${mood} on desktop and terminal`, async ($, on) => {
    on('state.get', (_, e) => {
      const key = (e as { key?: string }).key
      const value = key === 'mood' ? mood : key === 'gaze' ? 'none' : key === 'pos' ? { from: 0, to: 0 } : key === 'live' ? true : `Репліка для ${mood} & <тест>`
      return { value: { value, version: 1 } } as never
    })
    const ui = await $.ui.mount({
      plugin: 'pixel-buddy', component: 'Backdrop', surface: 'desktop',
      props: { scene: 'pixel-buddy', plugin: 'pixel-buddy', glass: false },
    } as never)
    const src = JSON.stringify(await ui.find({ type: 'Svg' } as never))
    expect(src).toContain('class=\\"crab\\"')
    expect(src).toContain('&amp;')
    expect(src.length).toBeLessThan(120000)
    expect(src).not.toContain('infinite')
    await ui.unmount()

    const band = await $.ui.mount({
      plugin: 'pixel-buddy', component: 'AbovePrompt', surface: 'terminal',
      props: { hasSurvey: false, isCollapsed: false, isWorking: false },
    } as never)
    expect((await band.find({ type: 'Text', text: /▐▛/ }))?.text).toContain('▐▛')
    await band.unmount()
  })
}
