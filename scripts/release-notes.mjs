// Single-maintainer release notes: keep GitHub's generated PR list and
// changelog link, but drop per-PR author mentions and the contributors list.
const pullRequestLine =
  /^\* (?<title>.+?) by @[\w-]+(?:\[bot\])? in (?<url>https:\/\/github\.com\/[^/\s]+\/[^/\s]+\/pull\/(?<number>\d+))$/;

export function formatReleaseNotes(body) {
  const lines = [];
  let skipping = false;

  for (const line of body.replace(/\r\n/g, '\n').split('\n')) {
    if (line.startsWith('## '))
      skipping = line.trim() === '## New Contributors';
    if (line.startsWith('**Full Changelog**')) skipping = false;
    if (skipping) continue;

    const match = line.match(pullRequestLine);
    lines.push(
      match
        ? `* ${match.groups.title} ([#${match.groups.number}](${match.groups.url}))`
        : line,
    );
  }

  return (
    lines
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim() + '\n'
  );
}
