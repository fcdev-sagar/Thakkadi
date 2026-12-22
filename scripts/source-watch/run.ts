import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { fetchBytes } from './http';
import { compare, hashSource, issueBody, issueTitle, problems, type FetchOutcome, type KnownHashes, type Source } from './lib';
import { getSources } from './sources';

const KNOWN_PATH = fileURLToPath(new URL('./known-hashes.json', import.meta.url));

async function check(source: Source): Promise<FetchOutcome> {
  try {
    return { ok: true, sha256: hashSource(source, await fetchBytes(source.url)) };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
}

async function checkAll(sources: readonly Source[]): Promise<Record<string, FetchOutcome>> {
  const entries = await Promise.all(sources.map(async (source) => [source.id, await check(source)] as const));
  return Object.fromEntries(entries);
}

function loadKnown(): KnownHashes {
  return JSON.parse(readFileSync(KNOWN_PATH, 'utf8')) as KnownHashes;
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const sources = getSources();
  const outcomes = await checkAll(sources);

  if (args.includes('--refresh')) {
    const failed = sources.filter((s) => !outcomes[s.id].ok);
    if (failed.length > 0) {
      for (const s of failed) console.error(`FAILED ${s.url}: ${(outcomes[s.id] as { error: string }).error}`);
      process.exit(1);
    }
    const next: KnownHashes = {
      updatedOn: new Date().toISOString().slice(0, 10),
      sources: Object.fromEntries(
        sources.map((s) => [s.id, { url: s.url, kind: s.kind, sha256: (outcomes[s.id] as { sha256: string }).sha256 }]),
      ),
    };
    writeFileSync(KNOWN_PATH, `${JSON.stringify(next, null, 2)}\n`);
    console.log(`Saved ${sources.length} hashes to scripts/source-watch/known-hashes.json. Review the diff, then commit it.`);
    return;
  }

  const findings = compare(loadKnown(), sources, outcomes);
  for (const f of findings) console.log(`${f.status.toUpperCase().padEnd(7)} ${f.source.url}${f.error ? `  (${f.error})` : ''}`);

  const bad = problems(findings);
  const outIndex = args.indexOf('--issue-out');
  if (outIndex !== -1 && bad.length > 0) {
    const runUrl = process.env.GITHUB_SERVER_URL && process.env.GITHUB_REPOSITORY && process.env.GITHUB_RUN_ID
      ? `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`
      : 'local run';
    writeFileSync(args[outIndex + 1], issueBody(findings, runUrl));
    writeFileSync(`${args[outIndex + 1]}.title`, issueTitle(findings));
  }
  // The workflow reads the issue files; a finding is not a workflow failure.
  console.log(bad.length === 0 ? 'All sources match the known hashes.' : `${bad.length} source(s) need review.`);
}

void main();
