import { spawnSync } from 'node:child_process'
import { hostKind, remoteHost } from '../git-host.js'
import { originName } from './list.js'

/**
 * How a branch is known to be merged. `merge-commit`: its tip came into the default branch through a
 * merge. `same-content`: merging it would not change the default branch, as after a squash merge.
 * `pull-request`: GitHub has a merged pull request for it.
 */
export type MergedBy = 'merge-commit' | 'same-content' | 'pull-request'

export interface MergedPullRequest {
	headRefOid: string
	mergedAt: string
	isCrossRepository: boolean
}

/** The merged pull requests of a head branch; `undefined` when the host cannot be asked. */
export type PullRequestLookup = (repo: string, branch: string) => MergedPullRequest[] | undefined

/* istanbul ignore next -- shells out to the real `gh` CLI; tests inject a lookup */
export const ghLookup: PullRequestLookup = (repo, branch) => {
	const r = spawnSync(
		'gh',
		// `--head=` keeps a branch name that starts with `-` from reading as a flag.
		[
			'pr',
			'list',
			`--repo=${repo}`,
			'--state=merged',
			`--head=${branch}`,
			'--json=headRefOid,mergedAt,isCrossRepository',
		],
		{ encoding: 'utf8', timeout: 15_000 },
	)
	if (r.status !== 0) return undefined
	try {
		return JSON.parse(r.stdout) as MergedPullRequest[]
	} catch {
		return undefined
	}
}

function git(root: string, args: string[]): string | undefined {
	const r = spawnSync('git', ['-C', root, ...args], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
	return r.status === 0 ? r.stdout.trim() : undefined
}

const commitOf = (root: string, ref: string) => git(root, ['rev-parse', '-q', '--verify', `${ref}^{commit}`])

const isAncestor = (root: string, a: string, b: string) =>
	git(root, ['merge-base', '--is-ancestor', a, b]) !== undefined

/** The default branch's name, and the refs that hold it: the local one and origin's. */
function defaultBranch(root: string): { name: string; refs: string[] } | undefined {
	const head = git(root, ['symbolic-ref', '-q', '--short', 'refs/remotes/origin/HEAD'])?.replace(/^origin\//, '')
	for (const name of head ? [head] : ['main', 'master']) {
		const refs = [`refs/remotes/origin/${name}`, `refs/heads/${name}`].filter((ref) => commitOf(root, ref))
		if (refs.length > 0) return { name, refs }
	}
	return undefined
}

function mergedInGit(root: string, tip: string, base: string): MergedBy | undefined {
	if (isAncestor(root, tip, base)) {
		// A tip on the first-parent line is a commit of the default branch itself, such as a branch with no
		// commit yet. That looks the same as a fast-forward merge, so neither counts.
		const line = git(root, ['rev-list', '--first-parent', base])?.split('\n')
		return line && !line.includes(tip) ? 'merge-commit' : undefined
	}
	const merged = git(root, ['merge-tree', '--write-tree', base, tip])
	return merged !== undefined && merged === git(root, ['rev-parse', `${base}^{tree}`]) ? 'same-content' : undefined
}

export interface BranchState {
	/** A checkout of the repo. */
	root: string
	branch: string
	/** The `commit` the checkpoint recorded, used when the branch is deleted. */
	commit?: string | undefined
	/** The checkpoint's `created`: a pull request merged before it belongs to an earlier use of the branch name. */
	created?: string | undefined
}

/**
 * Whether a checkpoint's branch is merged into the default branch, and how that is known. It asks git
 * first, then GitHub, since git alone misses a squash merge once the default branch changes the same
 * lines. A merged branch only makes its checkpoint worth a look: it never lets `prune` delete it.
 */
export function branchMerged(
	state: BranchState,
	lookup: PullRequestLookup = ghLookup,
): { by?: MergedBy | undefined; hostUnavailable?: boolean | undefined } {
	const { root, branch } = state
	if (branch === 'none') return {}
	const main = defaultBranch(root)
	if (!main || branch === main.name) return {}
	const ref = commitOf(root, `refs/heads/${branch}`) ?? commitOf(root, `refs/remotes/origin/${branch}`)
	const tip = ref ?? (state.commit && state.commit !== 'none' ? commitOf(root, state.commit) : undefined)
	if (tip) {
		for (const base of main.refs) {
			const by = mergedInGit(root, tip, base)
			if (by) return { by }
		}
	}

	const url = git(root, ['remote', 'get-url', 'origin'])
	const host = remoteHost(url)
	if (hostKind(host) !== 'github') return {}
	const name = originName(url as string)
	if (!name) return {}
	const prs = lookup(host === 'github.com' ? name : `${host}/${name}`, branch)
	if (!prs) return { hostUnavailable: true }
	const since = Date.parse(state.created ?? '')
	const merged = prs.some(
		(pr) =>
			!pr.isCrossRepository &&
			!(Date.parse(pr.mergedAt) < since) &&
			// A branch that still exists must have nothing the pull request did not.
			(!ref || ref === pr.headRefOid || isAncestor(root, ref, pr.headRefOid)),
	)
	return merged ? { by: 'pull-request' } : {}
}
