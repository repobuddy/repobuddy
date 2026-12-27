import { closeSync, mkdtempSync, openSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from '@jest/globals'
import { readStdin } from './read-stdin.js'

const fail = (code: string) => Object.assign(new Error(code), { code })

/** A reader that plays the steps in turn: text to deliver, or an error code to throw. */
function reader(...steps: (Buffer | string)[]) {
	return (_fd: number, buffer: Buffer) => {
		const step = steps.shift()
		if (typeof step === 'string') throw fail(step)
		return step ? step.copy(buffer) : 0
	}
}

describe('readStdin()', () => {
	it('reads a descriptor to its end', () => {
		const file = join(mkdtempSync(join(tmpdir(), 'read-stdin-')), 'input')
		const text = 'x'.repeat(200_000)
		writeFileSync(file, text)
		const fd = openSync(file, 'r')
		try {
			expect(readStdin(fd)).toBe(text)
		} finally {
			closeSync(fd)
		}
	})

	it('reads again when nothing has arrived yet', () => {
		const text = Buffer.from('é')

		expect(readStdin(undefined, reader('EAGAIN', text.subarray(0, 1), 'EAGAIN', text.subarray(1)))).toBe('é')
	})

	it('takes an EOF error as the end of the input', () => {
		expect(readStdin(undefined, reader(Buffer.from('all'), 'EOF'))).toBe('all')
	})

	it('throws any other error', () => {
		expect(() => readStdin(undefined, reader('EBADF'))).toThrow('EBADF')
	})
})
