import { readSync } from 'node:fs'

/**
 * Read standard input until it ends, however late it arrives.
 *
 * `readFileSync(0)` throws `EAGAIN` on a non-blocking pipe with nothing in it yet. A pipe turns
 * non-blocking as soon as anything reads `process.stdin`, which importing `node:process` as a module
 * does, so this waits and reads again.
 */
export function readStdin(fd = 0, read: (fd: number, buffer: Buffer) => number = readSync): string {
	const chunks: Buffer[] = []
	const buffer = Buffer.alloc(65536)
	const pause = new Int32Array(new SharedArrayBuffer(4))
	for (;;) {
		let count: number
		try {
			count = read(fd, buffer)
		} catch (error) {
			const code = (error as NodeJS.ErrnoException).code
			// Windows reports the end of a pipe as an error.
			if (code === 'EOF') break
			if (code !== 'EAGAIN') throw error
			Atomics.wait(pause, 0, 0, 10)
			continue
		}
		if (count === 0) break
		chunks.push(Buffer.from(buffer.subarray(0, count)))
	}
	return Buffer.concat(chunks).toString('utf8')
}
