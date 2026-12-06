#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const OWNER = process.env.GITHUB_REPOSITORY_OWNER || 'MeksWo';
const TOKEN = process.env.GITHUB_TOKEN || '';
const ROOT_DIR = process.cwd();
const ASSETS_DIR = path.resolve(ROOT_DIR, 'assets');
const CARDS_DIR = path.resolve(ASSETS_DIR, 'cards');
const README_PATH = path.resolve(ROOT_DIR, 'README.md');
const MAX_CARDS = 6;

const headers = {
  'Accept': 'application/vnd.github+json',
  'User-Agent': `${OWNER}-profile-stats`,
  ...(TOKEN ? { 'Authorization': `Bearer ${TOKEN}` } : {}),
};

async function ghFetch(url) {
  const res = await fetch(url, { headers });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`GitHub API ${res.status} on ${url}: ${body.slice(0, 200)}`);
  }
  return res.json();
}

function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function truncate(str, maxLen) {
  const clean = String(str ?? '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const slice = clean.slice(0, maxLen - 1);
  const lastSpace = slice.lastIndexOf(' ');
  const cut = lastSpace > maxLen * 0.55 ? slice.slice(0, lastSpace) : slice;
  return cut.replace(/[,;:\-–—]+$/, '').trimEnd() + '…';
}

function wrapLines(str, maxCharsPerLine, maxLines = 2) {
  const words = String(str ?? '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  if (words.length === 0) return ['Public repository on GitHub.'];
  const lines = [];
  let current = '';

  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const next = current ? `${current} ${w}` : w;
    if (next.length <= maxCharsPerLine) {
      current = next;
    } else {
      if (lines.length === maxLines - 1) {
        const rest = [current, ...words.slice(i)].filter(Boolean).join(' ');
        lines.push(truncate(rest, maxCharsPerLine));
        return lines;
      }
      if (current) lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(truncate(current, maxCharsPerLine));
  return lines.slice(0, maxLines);
}

function formatBytes(bytes) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  if (bytes >= 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${bytes} B`;
}

function formatMonthYear(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
}

function getTheme(mode) {
  if (mode === 'dark') {
    return {
      isDark: true,
      bg0: '#071426',
      bg1: '#0E2A4D',
      card0: '#08172B',
      card1: '#0F2C52',
      border: 'rgba(184,222,250,0.16)',
      eyebrow: '#7ABBF3',
      muted: '#89ACC9',
      title: '#F8FBFF',
      sub: '#9BC0E0',
      pct: '#CBE6FD',
      divider: 'rgba(184,222,250,0.14)',
      tileBg: 'rgba(184,222,250,0.06)',
      tileBorder: 'rgba(184,222,250,0.14)',
      pillBg: 'rgba(184,222,250,0.10)',
      pillBorder: 'rgba(184,222,250,0.24)',
      pillText: '#D9ECFE',
      ringTrack: 'rgba(184,222,250,0.08)',
      stackLabel: '#6E95BA',
      stackText: '#B8D8F5',
      palette: ['#1E6CC2', '#58AAEE', '#B4DCFB', '#F8FBFF'],
      barFill: ['#1E68B8', '#489CE6', '#89C8F9', '#D6ECFE'],
    };
  }
  return {
    isDark: false,
    bg0: '#FFFFFF',
    bg1: '#EFF7FE',
    card0: '#FFFFFF',
    card1: '#F1F8FE',
    border: '#C9E0F7',
    eyebrow: '#1D63B0',
    muted: '#5A7EA3',
    title: '#0B2242',
    sub: '#4E6E90',
    pct: '#1D63B0',
    divider: '#D2E6F8',
    tileBg: 'rgba(255,255,255,0.88)',
    tileBorder: '#D4E6F8',
    pillBg: 'rgba(29,99,176,0.08)',
    pillBorder: 'rgba(29,99,176,0.22)',
    pillText: '#144880',
    ringTrack: '#E0EFFC',
    stackLabel: '#1D63B0',
    stackText: '#2A4F78',
    palette: ['#0E3462', '#2B77C6', '#7AC0F7', '#C7E4FC'],
    barFill: ['#0E3462', '#1F66B4', '#5CA8EB', '#A5D5FA'],
  };
}

async function fetchAllPublicRepos(owner) {
  const all = [];
  let page = 1;
  while (true) {
    const batch = await ghFetch(
      `https://api.github.com/users/${encodeURIComponent(owner)}/repos?per_page=100&type=owner&sort=pushed&page=${page}`
    );
    if (!Array.isArray(batch) || batch.length === 0) break;
    all.push(...batch);
    if (batch.length < 100) break;
    page += 1;
  }
  return all.filter(
    (r) => !r.fork && !r.private && r.name.toLowerCase() !== owner.toLowerCase()
  );
}

function buildOverviewSvg(mode, data) {
  const t = getTheme(mode);
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  const ringSegments = data.topLanguages
    .map((lang, idx) => {
      const segLen = (lang.pct / 100) * circumference;
      const gap = data.topLanguages.length > 1 ? Math.min(2.6, segLen * 0.35) : 0;
      const dashLen = Math.max(2.5, segLen - gap);
      const color = t.palette[idx % t.palette.length];
      const svg = `    <circle r="${radius}" fill="none" stroke="${color}" stroke-width="16" stroke-dasharray="${dashLen.toFixed(1)} ${circumference.toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(1)}" transform="rotate(-90)"/>`;
      offset += segLen;
      return svg;
    })
    .join('\n');

  const legendRows = data.topLanguages
    .map((lang, idx) => {
      const y = 84 + idx * 44;
      const color = t.palette[idx % t.palette.length];
      const dotStroke = !t.isDark && idx === 3 ? ' stroke="#4A9CE2" stroke-width="0.9"' : '';
      const subLabel = lang.subLabel
        ? truncate(lang.subLabel, 38)
        : lang.repoCount === 1
          ? `1 repo · ${formatBytes(lang.bytes)}`
          : `${lang.repoCount} repos · ${formatBytes(lang.bytes)}`;
      return `  <g transform="translate(242, ${y})">
    <circle cx="5" cy="-4.5" r="4.5" fill="${color}"${dotStroke}/>
    <text x="18" y="0" class="sans" font-size="13.5" font-weight="600" fill="${t.title}">${escapeXml(lang.name)}</text>
    <text x="292" y="0" text-anchor="end" class="mono" font-size="12.5" fill="${t.pct}">${lang.pct.toFixed(1)}%</text>
    <text x="18" y="16.5" class="sans" font-size="11.2" fill="${t.sub}">${escapeXml(subLabel)}</text>
  </g>`;
    })
    .join('\n');

  // Right panel: 3 live KPI tiles + visual horizontal size distribution of top 4 repos
  const topBySize = data.reposBySize.slice(0, 4);
  const maxRepoBytes = Math.max(1, ...topBySize.map((r) => r.totalBytes));
  const barRows = topBySize
    .map((r, idx) => {
      const y = 148 + idx * 25;
      const maxW = 290;
      const w = Math.max(12, Math.round((r.totalBytes / maxRepoBytes) * maxW));
      const fill = t.barFill[idx % t.barFill.length];
      return `  <g transform="translate(608, ${y})">
    <text x="0" y="10" class="mono" font-size="11.2" fill="${t.title}">${escapeXml(truncate(r.name, 22))}</text>
    <rect x="176" y="1" width="${maxW}" height="9" rx="4.5" fill="${t.ringTrack}"/>
    <rect x="176" y="1" width="${w}" height="9" rx="4.5" fill="${fill}"/>
    <text x="548" y="10" text-anchor="end" class="mono" font-size="10.8" fill="${t.muted}">${escapeXml(formatBytes(r.totalBytes))}</text>
  </g>`;
    })
    .join('\n');

  const kpiTiles = [
    { label: 'PUBLIC REPOS', value: String(data.repoCount) },
    { label: 'LANGUAGES', value: String(data.languageCount) },
    { label: 'LATEST PUSH', value: data.latestPushLabel || '—' },
  ]
    .map((kpi, idx) => {
      const x = 608 + idx * 188;
      return `  <g transform="translate(${x}, 58)">
    <rect width="172" height="64" rx="10" fill="${t.tileBg}" stroke="${t.tileBorder}" stroke-width="1"/>
    <text x="16" y="24" class="mono" font-size="10" font-weight="600" letter-spacing="0.08em" fill="${t.eyebrow}">${kpi.label}</text>
    <text x="16" y="49" class="sans" font-size="20" font-weight="700" fill="${t.title}">${escapeXml(kpi.value)}</text>
  </g>`;
    })
    .join('\n');

  const langStrip = data.allLanguages.join('  ·  ');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 306" width="1200" height="306" role="img" aria-label="Live Repository Snapshot — ${escapeXml(OWNER)}">
  <defs>
    <linearGradient id="cardBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${t.bg0}"/>
      <stop offset="100%" stop-color="${t.bg1}"/>
    </linearGradient>
    <style>
      .sans { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, Helvetica, Arial, sans-serif; }
      .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
    </style>
  </defs>

  <rect width="1200" height="306" rx="16" fill="url(#cardBg)"/>
  <rect x="0.75" y="0.75" width="1198.5" height="304.5" rx="15.25" fill="none" stroke="${t.border}" stroke-width="1.2"/>

  <!-- LEFT: Language Donut -->
  <text x="44" y="38" class="mono" font-size="11.2" font-weight="600" letter-spacing="0.12em" fill="${t.eyebrow}">LANGUAGE FOOTPRINT</text>
  <text x="534" y="38" text-anchor="end" class="mono" font-size="11" fill="${t.muted}">across all public repos</text>

  <g transform="translate(138, 146)">
    <circle r="${radius}" fill="none" stroke="${t.ringTrack}" stroke-width="16"/>
${ringSegments}
    <text x="0" y="-2" text-anchor="middle" class="sans" font-size="19.5" font-weight="700" fill="${t.title}">${escapeXml(formatBytes(data.totalBytes))}</text>
    <text x="0" y="16" text-anchor="middle" class="mono" font-size="10.5" fill="${t.muted}">source code</text>
  </g>

${legendRows}

  <!-- Divider -->
  <line x1="572" y1="26" x2="572" y2="240" stroke="${t.divider}" stroke-width="1"/>

  <!-- RIGHT: General Account Snapshot + Largest Codebases -->
  <text x="608" y="38" class="mono" font-size="11.2" font-weight="600" letter-spacing="0.12em" fill="${t.eyebrow}">LIVE SNAPSHOT</text>
  <text x="1156" y="38" text-anchor="end" class="mono" font-size="11" fill="${t.muted}">auto-synced via GitHub Actions</text>

${kpiTiles}

  <text x="608" y="138" class="mono" font-size="10" font-weight="600" letter-spacing="0.10em" fill="${t.muted}">CODEBASE WEIGHT</text>
${barRows}

  <!-- Bottom Dynamic Languages Strip -->
  <line x1="44" y1="258" x2="1156" y2="258" stroke="${t.divider}" stroke-width="1"/>
  <text x="44" y="284" class="mono" font-size="10.8" font-weight="600" letter-spacing="0.10em" fill="${t.stackLabel}">LANGUAGES</text>
  <text x="132" y="284" class="mono" font-size="11.5" fill="${t.stackText}">${escapeXml(truncate(langStrip, 118))}</text>
</svg>
`;
}

function buildRepoCardSvg(mode, repo, idx) {
  const t = getTheme(mode);
  const accent = t.barFill[idx % t.barFill.length];
  const lang = repo.language || 'Repository';
  const pillW = Math.max(66, Math.round(lang.length * 7.2 + 22));
  const pillX = 560 - pillW;
  const descLines = wrapLines(repo.description || 'Public repository on GitHub.', 66, 2);

  const metaParts = [];
  if (repo.stars > 0) metaParts.push(`★ ${repo.stars}`);
  if (repo.totalBytes > 0) metaParts.push(formatBytes(repo.totalBytes));
  const pushedLabel = formatMonthYear(repo.pushedAt);
  if (pushedLabel) metaParts.push(`Updated ${pushedLabel}`);
  const footerLeft = metaParts.join('  ·  ');

  const descSvg = descLines
    .map(
      (line, i) =>
        `  <text x="26" y="${66 + i * 20}" class="sans" font-size="13" fill="${t.sub}">${escapeXml(line)}</text>`
    )
    .join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 584 140" width="584" height="140" role="img" aria-label="${escapeXml(repo.name)}">
  <defs>
    <linearGradient id="cbg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${t.card0}"/>
      <stop offset="100%" stop-color="${t.card1}"/>
    </linearGradient>
    <style>
      .sans { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, Helvetica, Arial, sans-serif; }
      .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
    </style>
  </defs>

  <rect width="584" height="140" rx="14" fill="url(#cbg)"/>
  <rect x="0.75" y="0.75" width="582.5" height="138.5" rx="13.25" fill="none" stroke="${t.border}" stroke-width="1.2"/>
  <rect x="0" y="18" width="4" height="104" rx="2" fill="${accent}"/>

  <!-- Title & Language Pill -->
  <text x="26" y="38" class="sans" font-size="16.5" font-weight="700" fill="${t.title}">${escapeXml(truncate(repo.name, 30))}</text>
  <g transform="translate(${pillX}, 20)">
    <rect width="${pillW}" height="24" rx="12" fill="${t.pillBg}" stroke="${t.pillBorder}" stroke-width="1"/>
    <text x="${pillW / 2}" y="15.8" text-anchor="middle" class="mono" font-size="11" fill="${t.pillText}">${escapeXml(lang)}</text>
  </g>

  <!-- Description (2 wrapped lines) -->
${descSvg}

  <!-- Bottom Meta -->
  <text x="26" y="119" class="mono" font-size="11" fill="${t.muted}">${escapeXml(footerLeft)}</text>
  <text x="558" y="119" text-anchor="end" class="mono" font-size="11" fill="${t.eyebrow}">github.com/${escapeXml(OWNER)}/${escapeXml(truncate(repo.name, 22))}</text>
</svg>
`;
}

function buildCardsMarkdown(cards) {
  const rows = [];
  for (let i = 0; i < cards.length; i += 2) {
    const left = cards[i];
    const right = cards[i + 1];
    const leftCell = `    <td width="50%">
      <a href="${left.url}">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="assets/cards/repo-${i + 1}-dark.svg" />
          <source media="(prefers-color-scheme: light)" srcset="assets/cards/repo-${i + 1}-light.svg" />
          <img src="assets/cards/repo-${i + 1}-dark.svg" alt="${escapeXml(left.name)}" width="100%" />
        </picture>
      </a>
    </td>`;
    const rightCell = right
      ? `    <td width="50%">
      <a href="${right.url}">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="assets/cards/repo-${i + 2}-dark.svg" />
          <source media="(prefers-color-scheme: light)" srcset="assets/cards/repo-${i + 2}-light.svg" />
          <img src="assets/cards/repo-${i + 2}-dark.svg" alt="${escapeXml(right.name)}" width="100%" />
        </picture>
      </a>
    </td>`
      : `    <td width="50%"></td>`;
    rows.push(`  <tr>\n${leftCell}\n${rightCell}\n  </tr>`);
  }
  return `<table>\n${rows.join('\n')}\n</table>`;
}

function updateReadmeCards(cards) {
  if (!fs.existsSync(README_PATH)) return;
  const startMarker = '<!-- REPO-CARDS:START -->';
  const endMarker = '<!-- REPO-CARDS:END -->';
  const raw = fs.readFileSync(README_PATH, 'utf8');
  const startIdx = raw.indexOf(startMarker);
  const endIdx = raw.indexOf(endMarker);
  if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) return;

  const replacement = `${startMarker}\n${buildCardsMarkdown(cards)}\n${endMarker}`;
  const updated = raw.slice(0, startIdx) + replacement + raw.slice(endIdx + endMarker.length);
  if (updated !== raw) {
    fs.writeFileSync(README_PATH, updated, 'utf8');
  }
}

async function main() {
  const repos = await fetchAllPublicRepos(OWNER);
  const langBytes = new Map();
  const langRepos = new Map();
  const enrichedRepos = [];

  for (const repo of repos) {
    const langs = await ghFetch(repo.languages_url);
    let repoTotal = 0;
    for (const [lang, bytes] of Object.entries(langs)) {
      if (!bytes) continue;
      repoTotal += bytes;
      langBytes.set(lang, (langBytes.get(lang) || 0) + bytes);
      if (!langRepos.has(lang)) langRepos.set(lang, new Set());
      langRepos.get(lang).add(repo.name);
    }
    enrichedRepos.push({
      name: repo.name,
      url: repo.html_url,
      language: repo.language,
      description: repo.description,
      stars: repo.stargazers_count || 0,
      pushedAt: repo.pushed_at,
      totalBytes: repoTotal,
    });
  }

  const totalBytes = [...langBytes.values()].reduce((a, b) => a + b, 0);
  const sortedLangs = [...langBytes.entries()]
    .map(([name, bytes]) => ({
      name,
      bytes,
      pct: totalBytes > 0 ? (bytes / totalBytes) * 100 : 0,
      repoCount: langRepos.get(name)?.size || 1,
    }))
    .sort((a, b) => b.bytes - a.bytes);

  let topLanguages = sortedLangs.slice(0, 4);
  if (sortedLangs.length > 4) {
    const rest = sortedLangs.slice(3);
    const otherBytes = rest.reduce((s, l) => s + l.bytes, 0);
    const otherRepoSet = new Set();
    for (const l of rest) {
      for (const r of langRepos.get(l.name) || []) otherRepoSet.add(r);
    }
    topLanguages = [
      ...sortedLangs.slice(0, 3),
      {
        name: 'Other',
        bytes: otherBytes,
        pct: totalBytes > 0 ? (otherBytes / totalBytes) * 100 : 0,
        repoCount: otherRepoSet.size,
        subLabel: rest.map((l) => l.name).join(', '),
      },
    ];
  }

  const recentRepos = [...enrichedRepos].sort(
    (a, b) => new Date(b.pushedAt) - new Date(a.pushedAt)
  );
  const reposBySize = [...enrichedRepos].sort((a, b) => b.totalBytes - a.totalBytes);
  const cardRepos = recentRepos.slice(0, MAX_CARDS);

  const data = {
    repoCount: enrichedRepos.length,
    totalBytes,
    languageCount: sortedLangs.length,
    latestPushLabel: recentRepos[0] ? formatMonthYear(recentRepos[0].pushedAt) : '—',
    topLanguages,
    reposBySize,
    allLanguages: sortedLangs.map((l) => l.name),
  };

  fs.mkdirSync(CARDS_DIR, { recursive: true });
  fs.writeFileSync(path.join(ASSETS_DIR, 'repos-overview-dark.svg'), buildOverviewSvg('dark', data), 'utf8');
  fs.writeFileSync(path.join(ASSETS_DIR, 'repos-overview-light.svg'), buildOverviewSvg('light', data), 'utf8');

  // Clean stale extra cards if repo count drops
  for (const existing of fs.readdirSync(CARDS_DIR)) {
    if (existing.endsWith('.svg')) fs.unlinkSync(path.join(CARDS_DIR, existing));
  }
  cardRepos.forEach((repo, idx) => {
    fs.writeFileSync(
      path.join(CARDS_DIR, `repo-${idx + 1}-dark.svg`),
      buildRepoCardSvg('dark', repo, idx),
      'utf8'
    );
    fs.writeFileSync(
      path.join(CARDS_DIR, `repo-${idx + 1}-light.svg`),
      buildRepoCardSvg('light', repo, idx),
      'utf8'
    );
  });

  updateReadmeCards(cardRepos);

  console.log(
    `Updated profile for ${OWNER}: ${data.repoCount} repos, ${formatBytes(data.totalBytes)}, ${cardRepos.length} dynamic cards`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
