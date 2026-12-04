import { describe, it, expect, vi, afterEach } from 'vitest'
import { ColorPicker, createColorPicker } from '../../src/picker/picker.js'
import type { Color } from '../../src/types.js'

function fakeContainer(): HTMLElement {
  return { dataset: {} as DOMStringMap } as unknown as HTMLElement
}

function pointerEvent(x: number, y: number): PointerEvent {
  return {
    clientX: x,
    clientY: y,
    currentTarget: { getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }) },
  } as unknown as PointerEvent
}

describe('ColorPicker lifecycle', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('mounts, remounts and unmounts a container', () => {
    const picker = new ColorPicker()
    const a = fakeContainer()
    const b = fakeContainer()
    picker.mount(a)
    expect(picker.isMounted()).toBe(true)
    expect(a.dataset.colorkit).toBe('picker')
    picker.mount(b)
    expect(a.dataset.colorkit).toBeUndefined()
    expect(b.dataset.colorkit).toBe('picker')
    picker.destroy()
    expect(picker.isMounted()).toBe(false)
    expect(b.dataset.colorkit).toBeUndefined()
  })

  it('removes listeners on destroy and via the returned unsubscribe functions', () => {
    const picker = createColorPicker({ value: '#ff0000' })
    const onChange = vi.fn()
    const onSubscribe = vi.fn()
    const off = picker.on('change', onChange)
    const unsubscribe = picker.subscribe(onSubscribe)
    picker.setHue(120)
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onSubscribe).toHaveBeenCalledTimes(1)
    off()
    unsubscribe()
    picker.setHue(200)
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onSubscribe).toHaveBeenCalledTimes(1)

    const again = vi.fn()
    picker.on('change', again)
    picker.destroy()
    picker.setHue(10)
    expect(again).not.toHaveBeenCalled()
  })

  it('sets hue and alpha from positions, clamping to [0, 1]', () => {
    const picker = createColorPicker({ value: '#ff0000' })
    picker.setFromPosition('hue', { x: 1 / 3, y: 0 })
    expect(picker.getState().hue).toBeCloseTo(120)
    expect(picker.getValue().toHex()).toBe('#00ff00')
    picker.setFromPosition('alpha', { x: 2, y: 0 })
    expect(picker.getState().alpha).toBe(1)
    picker.setFromPosition('alpha', { x: 0.25, y: -1 })
    expect(picker.getValue().alpha()).toBe(0.25)
  })

  it('reads and merges config', () => {
    const picker = createColorPicker({ value: '#ff0000', ariaLabel: 'a' })
    picker.setConfig({ ariaLabel: 'b' })
    expect(picker.getConfig()).toMatchObject({ value: '#ff0000', ariaLabel: 'b' })
  })

  it('exposes simple props getters', () => {
    const picker = createColorPicker({ value: '#ff0000' })
    const input = picker.getInputProps()
    expect(input.value).toBe('#ff0000')
    input.onChange({ target: { value: '#0000ff' } } as unknown as Event)
    expect(picker.getValue().toHex()).toBe('#0000ff')

    picker.getColorAreaProps().onPointerDown(pointerEvent(100, 0))
    expect(picker.getState().saturation).toBe(100)
    expect(picker.getState().brightness).toBe(100)

    const hue = picker.getHueSliderProps()
    expect(hue.value).toBe(240)
    hue.onChange(0)
    expect(picker.getValue().toHex()).toBe('#ff0000')
    expect(picker.getAlphaSliderProps().value).toBe(1)
  })

  it('pickFromScreen uses the EyeDropper API when available', async () => {
    const changes: Color[] = []
    const picker = createColorPicker({ value: '#ff0000', onChange: (c) => changes.push(c) })
    expect(await picker.pickFromScreen()).toBeNull()

    vi.stubGlobal('window', {
      EyeDropper: class {
        open() {
          return Promise.resolve({ sRGBHex: '#123456' })
        }
      },
    })
    expect(picker.isEyeDropperSupported()).toBe(true)
    const picked = await picker.pickFromScreen()
    expect(picked?.toHex()).toBe('#123456')
    expect(picker.getValue().toHex()).toBe('#123456')
    expect(changes).toHaveLength(1)
  })

  it('pickFromScreen resolves null when the user cancels or the result is invalid', async () => {
    const picker = createColorPicker({ value: '#ff0000' })
    vi.stubGlobal('window', {
      EyeDropper: class {
        open() {
          return Promise.reject(new Error('AbortError'))
        }
      },
    })
    expect(await picker.pickFromScreen()).toBeNull()

    vi.stubGlobal('window', {
      EyeDropper: class {
        open() {
          return Promise.resolve({ sRGBHex: 'not-a-color' })
        }
      },
    })
    expect(await picker.pickFromScreen()).toBeNull()
    expect(picker.getValue().toHex()).toBe('#ff0000')
  })

  it('throws a descriptive error for an invalid initial value', () => {
    expect(() => createColorPicker({ value: 'nope' })).toThrow('Invalid color: nope')
  })

  it('applies defaultAlpha to the initial color', () => {
    const picker = createColorPicker({ value: '#ff0000', defaultAlpha: 0.5, inputFormat: 'rgba' })
    expect(picker.getValue().alpha()).toBe(0.5)
    expect(picker.getState().inputValue).toBe('rgba(255, 0, 0, 0.5)')
    picker.setHue(120)
    expect(picker.getValue().alpha()).toBe(0.5)
  })

  it('does not call onChange for an EyeDropper pick that completes after destroy()', async () => {
    let release!: (result: { sRGBHex: string }) => void
    const opened = new Promise<{ sRGBHex: string }>((resolve) => {
      release = resolve
    })
    vi.stubGlobal('window', {
      EyeDropper: class {
        open() {
          return opened
        }
      },
    })
    const onChange = vi.fn()
    const picker = createColorPicker({ value: '#ff0000', onChange })
    const pick = picker.pickFromScreen()
    picker.destroy()
    release({ sRGBHex: '#123456' })
    await pick
    picker.setHue(120)
    expect(onChange).not.toHaveBeenCalled()
  })
})
