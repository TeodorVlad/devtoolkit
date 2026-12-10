import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'

import {
  copyBase64,
  downloadBase64,
} from '../tools/base64/base64.utils'

import {
  copyHash,
  downloadHashes,
  generateHash,
} from '../tools/hash/hash.utils'

import {
  copyUuid,
  downloadUuids,
} from '../tools/uuid/uuid.utils'

import {
  copyTimestamp,
  downloadTimestamp,
  convertTimestamp,
} from '../tools/timestamp/timestamp.utils'

import {
  runRegex,
} from '../tools/regex/regex.utils'

import type {
  RegexResult,
} from '../tools/regex/regex.utils'

describe('Browser clipboard integration', () => {
  const writeText = vi.fn(
    async (_value: string): Promise<void> => {}
  )

  beforeEach(() => {
    writeText.mockReset()
    writeText.mockResolvedValue(undefined)

    vi.stubGlobal('navigator', {
      clipboard: {
        writeText,
      },
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('copies Base64 output', async () => {
    await copyBase64('aGVsbG8=')

    expect(writeText).toHaveBeenCalledWith(
      'aGVsbG8='
    )
  })

  it('copies hash output', async () => {
    await copyHash('abc123')

    expect(writeText).toHaveBeenCalledWith(
      'abc123'
    )
  })

  it('copies UUID output', async () => {
    const uuid =
      '550e8400-e29b-41d4-a716-446655440000'

    await copyUuid(uuid)

    expect(writeText).toHaveBeenCalledWith(uuid)
  })

  it('copies timestamp output', async () => {
    await copyTimestamp('1700000000')

    expect(writeText).toHaveBeenCalledWith(
      '1700000000'
    )
  })

  it('preserves Unicode clipboard content', async () => {
    const text = 'Espa\u00f1a \u{1F600}'

    await copyBase64(text)

    expect(writeText).toHaveBeenCalledWith(text)
  })

  it('propagates clipboard permission errors', async () => {
    writeText.mockRejectedValueOnce(
      new Error('Permission denied')
    )

    await expect(
      copyBase64('hello')
    ).rejects.toThrow('Permission denied')
  })
})

describe('Browser download integration', () => {
  let downloadedBlob: Blob | undefined

  const link = {
    href: '',
    download: '',
    click: vi.fn(),
    remove: vi.fn(),
  }

  const appendChild = vi.fn()
  const removeChild = vi.fn()

  const createObjectURL = vi.fn(
    (object: Blob | MediaSource): string => {
      if (object instanceof Blob) {
        downloadedBlob = object
      }

      return 'blob:devtoolkit-test'
    }
  )

  const revokeObjectURL = vi.fn(
    (_url: string): void => {}
  )

  async function getDownloadedText(): Promise<string> {
    expect(downloadedBlob).toBeInstanceOf(Blob)

    if (!downloadedBlob) {
      throw new Error('No download Blob was created.')
    }

    return downloadedBlob.text()
  }

  beforeEach(() => {
    vi.useFakeTimers()

    downloadedBlob = undefined

    link.href = ''
    link.download = ''

    link.click.mockClear()
    link.remove.mockClear()
    appendChild.mockClear()
    removeChild.mockClear()
    createObjectURL.mockClear()
    revokeObjectURL.mockClear()

    vi.stubGlobal('document', {
      createElement: vi.fn(() => link),
      body: {
        appendChild,
        removeChild,
      },
    })

    vi.spyOn(
      URL,
      'createObjectURL'
    ).mockImplementation(createObjectURL)

    vi.spyOn(
      URL,
      'revokeObjectURL'
    ).mockImplementation(revokeObjectURL)
  })

  afterEach(() => {
    vi.clearAllTimers()
    vi.useRealTimers()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('downloads encoded Base64 text', async () => {
    downloadBase64('aGVsbG8=', 'encode')

    expect(link.download).toMatch(/\.txt$/i)

    expect(
      await getDownloadedText()
    ).toBe('aGVsbG8=')
  })

  it('downloads decoded Base64 text', async () => {
    downloadBase64('hello', 'decode')

    expect(link.download).toMatch(/\.txt$/i)

    expect(
      await getDownloadedText()
    ).toBe('hello')
  })

  it('downloads hexadecimal hashes', async () => {
    const result = await generateHash(
      'abc',
      'SHA-256'
    )

    downloadHashes([result], 'hex', false)

    expect(link.download).toMatch(/\.txt$/i)

    const text = await getDownloadedText()

    expect(text).toContain(result.hex)
    expect(text).toContain('SHA-256')
  })

  it('downloads uppercase hashes', async () => {
    const result = await generateHash(
      'abc',
      'SHA-256'
    )

    downloadHashes([result], 'hex', true)

    expect(
      await getDownloadedText()
    ).toContain(result.hex.toUpperCase())
  })

  it('downloads Base64 hashes', async () => {
    const result = await generateHash(
      'abc',
      'SHA-256'
    )

    downloadHashes([result], 'base64', false)

    expect(
      await getDownloadedText()
    ).toContain(result.base64)
  })

  it('downloads UUIDs as plain text', async () => {
    downloadUuids(
      ['uuid-one', 'uuid-two'],
      'txt'
    )

    expect(link.download).toMatch(/\.txt$/i)

    const text = await getDownloadedText()

    expect(text.trim().split(/\r?\n/)).toEqual([
      'uuid-one',
      'uuid-two',
    ])
  })

  it('downloads UUIDs as JSON', async () => {
    const values = ['uuid-one', 'uuid-two']

    downloadUuids(values, 'json')

    expect(link.download).toMatch(/\.json$/i)

    const parsed: unknown = JSON.parse(
      await getDownloadedText()
    )

    expect(JSON.stringify(parsed)).toContain(
      'uuid-one'
    )

    expect(JSON.stringify(parsed)).toContain(
      'uuid-two'
    )
  })

  it('downloads UUIDs as CSV', async () => {
    downloadUuids(
      ['uuid-one', 'uuid-two'],
      'csv'
    )

    expect(link.download).toMatch(/\.csv$/i)

    const text = await getDownloadedText()

    expect(text).toContain('uuid-one')
    expect(text).toContain('uuid-two')
  })

  it('downloads timestamp conversion results', async () => {
    const result = convertTimestamp(
      '1700000000',
      'seconds'
    )

    downloadTimestamp(result)

    expect(link.download).toMatch(/\.json$/i)

    const parsed: unknown = JSON.parse(
      await getDownloadedText()
    )

    expect(JSON.stringify(parsed)).toContain(
      result.seconds
    )

    expect(JSON.stringify(parsed)).toContain(
      result.iso
    )
  })

  it('creates a temporary download link', () => {
    downloadBase64('hello', 'decode')

    expect(link.href).toBe(
      'blob:devtoolkit-test'
    )

    expect(link.download.length).toBeGreaterThan(0)

    expect(link.click).toHaveBeenCalledTimes(1)

    const removalCount =
      link.remove.mock.calls.length +
      removeChild.mock.calls.length

    expect(removalCount).toBeGreaterThanOrEqual(1)
  })

  it('revokes temporary object URLs', () => {
    downloadBase64('hello', 'decode')

    vi.runAllTimers()

    expect(revokeObjectURL).toHaveBeenCalledWith(
      'blob:devtoolkit-test'
    )
  })
})

describe('Regex Web Worker lifecycle', () => {
  class MockWorker {
    static latest: MockWorker

    onmessage:
      | ((event: { data: RegexResult }) => void)
      | null = null

    onerror: (() => void) | null = null

    terminate = vi.fn()
    postMessage = vi.fn()

    constructor() {
      MockWorker.latest = this
    }
  }

  beforeEach(() => {
    vi.useFakeTimers()
    vi.stubGlobal('Worker', MockWorker)
  })

  afterEach(() => {
    vi.clearAllTimers()
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('sends input to the worker', async () => {
    const pending = runRegex('a', 'g', 'abc')

    expect(
      MockWorker.latest.postMessage
    ).toHaveBeenCalledWith(
      expect.objectContaining({
        pattern: 'a',
        flags: 'g',
        text: 'abc',
      })
    )

    MockWorker.latest.onmessage?.({
      data: {
        success: true,
        matches: [],
        truncated: false,
      },
    })

    await pending
  })

  it('returns worker results', async () => {
    const pending = runRegex('a', 'g', 'abc')

    const result: RegexResult = {
      success: true,
      matches: [{
        value: 'a',
        index: 0,
        end: 1,
        groups: [],
        namedGroups: {},
      }],
      truncated: false,
    }

    MockWorker.latest.onmessage?.({
      data: result,
    })

    expect(await pending).toEqual(result)

    expect(
      MockWorker.latest.terminate
    ).toHaveBeenCalledTimes(1)
  })

  it('handles worker execution errors', async () => {
    const pending = runRegex('a', 'g', 'abc')

    MockWorker.latest.onerror?.()

    const result = await pending

    expect(result.success).toBe(false)
    expect(result.matches).toEqual([])
    expect(result.truncated).toBe(false)
    expect(result.error).toEqual(expect.any(String))
    expect(result.error?.length).toBeGreaterThan(0)

    expect(
      MockWorker.latest.terminate
    ).toHaveBeenCalledTimes(1)
  })

  it('terminates workers after the timeout', async () => {
    const pending = runRegex('a', 'g', 'abc')

    vi.advanceTimersByTime(2000)

    const result = await pending

    expect(result.success).toBe(false)
    expect(result.matches).toEqual([])
    expect(result.truncated).toBe(false)

    expect(result.error).toMatch(
      /timeout|timed out|time limit/i
    )

    expect(
      MockWorker.latest.terminate
    ).toHaveBeenCalledTimes(1)
  })

  it('clears the timeout after successful execution', async () => {
    const pending = runRegex('a', 'g', 'abc')

    MockWorker.latest.onmessage?.({
      data: {
        success: true,
        matches: [],
        truncated: false,
      },
    })

    await pending

    vi.advanceTimersByTime(3000)

    expect(
      MockWorker.latest.terminate
    ).toHaveBeenCalledTimes(1)
  })
})
