import { describe, expect, it } from '@jest/globals'
import { freshSession, handoffLines, worktreeMove } from './handoff.js'

describe('freshSession', () => {
	it.each([
		['claude-code', "cd /r && claude '<command> resume x'"],
		['codex', "codex -C /r '<command> resume x'"],
		['copilot', "copilot -C /r -i '<command> resume x'"],
		['gemini', "cd /r && gemini -i 'Use the checkpoint skill to resume x'"],
		['grok', "grok --cwd /r '<command> resume x'"],
		['cursor', "cd /r && cursor-agent '<command> resume x'"],
		['other', "cd /r, then start the harness with the prompt 'Use the checkpoint skill to resume x'"],
	])('gives the one command for %s', (harness, line) => {
		expect(freshSession(harness, '/r', 'x')).toBe(line)
	})

	it('quotes a path with a space', () => {
		expect(freshSession('codex', '/a b', 'x')).toBe("codex -C '/a b' '<command> resume x'")
	})
})

describe('handoffLines', () => {
	it.each(['claude-code', 'codex', 'copilot'])('gives %s the fresh session first, then its in-session move', (h) => {
		const lines = handoffLines(h, '/r', 'x')
		expect(lines[0]).toBe('give both of these, the fresh session first:')
		expect(lines[1]).toBe(`run: ${freshSession(h, '/r', 'x')}`)
		expect(lines.indexOf('type here: /cd /r')).toBeGreaterThan(1)
		expect(lines[lines.length - 1]).toBe('then type: <command> resume x')
	})

	it('has no in-session move for the others', () => {
		expect(handoffLines('grok', '/r', 'x')).toEqual(["run: grok --cwd /r '<command> resume x'"])
		expect(handoffLines('cursor', '/r', 'x')[1]).toContain('open /r as a folder')
	})
})

describe('worktreeMove', () => {
	it('leaves the approval to Claude Code for a worktree outside .claude/worktrees', () => {
		const move = worktreeMove('claude-code', '/w/side', '/w/app', 'x')
		expect(move.ask).toBeUndefined()
		expect(move.lines[0]).toBe('call EnterWorktree with path "/w/side", then run checkpoint resume x again')
		expect(move.lines.join('\n')).toContain('do not ask first')
	})

	it('asks first for a worktree inside .claude/worktrees', () => {
		const move = worktreeMove('claude-code', '/w/app/.claude/worktrees/side', '/w/app', 'x')
		expect(move.ask).toBe('Move this session into /w/app/.claude/worktrees/side?')
		expect(move.lines[0]).toMatch(/^on yes, call EnterWorktree/)
	})

	it('lets Copilot move when it has the tool, else one command', () => {
		const move = worktreeMove('copilot', '/w/side', '/w/app', 'x')
		expect(move.ask).toBeDefined()
		expect(move.lines[1]).toContain("copilot -C /w/side -i '<command> resume x'")
	})

	it.each(['codex', 'gemini', 'grok', 'cursor', 'other'])('gives %s one command and asks nothing', (harness) => {
		const move = worktreeMove(harness, '/w/side', '/w/app', 'x')
		expect(move.ask).toBeUndefined()
		expect(move.lines).toHaveLength(1)
		expect(move.lines[0]).toContain('/w/side')
	})
})
