#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const OWNER = process.env.GITHUB_REPOSITORY_OWNER || 'MeksWo';
const TOKEN = process.env.GITHUB_TOKEN || '';
const OUT_DIR = path.resolve(process.cwd(), 'assets');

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
  const isDark = mode === 'dark';
  const theme = isDark
    ? {
        bg0: '#071426',
        bg1: '#0E2A4D',
        border: 'rgba(184,222,250,0.16)',
        eyebrow: '#7ABBF3',
        muted: '#89ACC9',
        title: '#F8FBFF',
        sub: '#8EB1D3',
        pct: '#CBE6FD',
        divider: 'rgba(184,222,250,0.14)',
        subCardBg: 'rgba(184,222,250,0.06)',
        subCardBorder: 'rgba(184,222,250,0.14)',
        ringTrack: 'rgba(184,222,250,0.08)',
        stackLabel: '#6E95BA',
        stackText: '#B8D8F5',
        palette: ['#1E6CC2', '#58AAEE', '#B4DCFB', '#F8FBFF'],
        bars: [
          ['#1E68B8', '#6CB9F7'],
          ['#3E8FD8', '#A6D6FC'],
          ['#7AC1F8', '#E4F3FF'],
        ],
      }
    : {
        bg0: '#FFFFFF',
        bg1: '#EFF7FE',
        border: '#C9E0F7',
        eyebrow: '#1D63B0',
        muted: '#5A7EA3',
        title: '#0B2242',
        sub: '#527294',
        pct: '#1D63B0',
        divider: '#D2E6F8',
        subCardBg: 'rgba(255,255,255,0.88)',
        subCardBorder: '#D4E6F8',
        ringTrack: '#E0EFFC',
        stackLabel: '#1D63B0',
        stackText: '#2A4F78',
        palette: ['#0E3462', '#2B77C6', '#7AC0F7', '#C7E4FC'],
        bars: [
          ['#0E3462', '#2B77C6'],
          ['#1E66B4', '#60AEED'],
          ['#4B9CE2', '#9BD0FA'],
        ],
      };

  const radius = 68;
  const circumference = 2 * Math.PI * radius; // 427.2566
  let offset = 0;

  const ringSegments = data.topLanguages
    .map((lang, idx) => {
      const segLen = (lang.pct / 100) * circumference;
      const gap = data.topLanguages.length > 1 ? Math.min(2.8, segLen * 0.35) : 0;
      const dashLen = Math.max(2.5, segLen - gap);
      const color = theme.palette[idx % theme.palette.length];
      const svg = `    <circle r="${radius}" fill="none" stroke="${color}" stroke-width="17" stroke-dasharray="${dashLen.toFixed(1)} ${circumference.toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(1)}" transform="rotate(-90)"/>`;
      offset += segLen;
      return svg;
    })
    .join('\n');

  const legendRows = data.topLanguages
    .map((lang, idx) => {
      const y = 86 + idx * 48;
      const color = theme.palette[idx % theme.palette.length];
      const dotStroke = !isDark && idx === 3 ? ' stroke="#4A9CE2" stroke-width="0.9"' : '';
      const repoLabel = lang.subLabel
        ? truncate(lang.subLabel, 38)
        : lang.repoCount === 1
          ? `1 repo · ${formatBytes(lang.bytes)}`
          : `${lang.repoCount} repos · ${formatBytes(lang.bytes)}`;
      return `  <g transform="translate(248, ${y})">
    <circle cx="5" cy="-4.5" r="4.5" fill="${color}"${dotStroke}/>
    <text x="18" y="0" class="sans" font-size="14" font-weight="600" fill="${theme.title}">${escapeXml(lang.name)}</text>
    <text x="288" y="0" text-anchor="end" class="mono" font-size="13" fill="${theme.pct}">${lang.pct.toFixed(1)}%</text>
    <text x="18" y="18" class="sans" font-size="11.5" fill="${theme.sub}">${escapeXml(repoLabel)}</text>
  </g>`;
    })
    .join('\n');

  const recentCards = data.recentRepos
    .map((repo, idx) => {
      const y = 60 + idx * 68;
      const meta = [repo.language || 'Project', formatMonthYear(repo.pushedAt)]
        .filter(Boolean)
        .join(' · ');
      const desc = truncate(repo.description || 'Public repository on GitHub.', 70);
      return `  <g transform="translate(608, ${y})">
    <rect width="548" height="58" rx="10" fill="${theme.subCardBg}" stroke="${theme.subCardBorder}" stroke-width="1"/>
    <rect x="0" y="10" width="3.5" height="38" rx="1.75" fill="url(#bar${idx + 1})"/>
    <text x="18" y="24" class="sans" font-size="14" font-weight="600" fill="${theme.title}">${escapeXml(truncate(repo.name, 30))}</text>
    <text x="532" y="24" text-anchor="end" class="mono" font-size="11.5" fill="${theme.eyebrow}">${escapeXml(meta)}</text>
    <text x="18" y="44" class="sans" font-size="12" fill="${theme.sub}">${escapeXml(desc)}</text>
  </g>`;
    })
    .join('\n');

  const footerItems = data.footerStrip.join('  ·  ');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 326" width="1200" height="326" role="img" aria-label="Live Repository Overview — ${escapeXml(OWNER)}">
  <defs>
    <linearGradient id="cardBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${theme.bg0}"/>
      <stop offset="100%" stop-color="${theme.bg1}"/>
    </linearGradient>
    <linearGradient id="bar1" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${theme.bars[0][0]}"/>
      <stop offset="100%" stop-color="${theme.bars[0][1]}"/>
    </linearGradient>
    <linearGradient id="bar2" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${theme.bars[1][0]}"/>
      <stop offset="100%" stop-color="${theme.bars[1][1]}"/>
    </linearGradient>
    <linearGradient id="bar3" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${theme.bars[2][0]}"/>
      <stop offset="100%" stop-color="${theme.bars[2][1]}"/>
    </linearGradient>
    <style>
      .sans { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, Helvetica, Arial, sans-serif; }
      .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
    </style>
  </defs>

  <rect width="1200" height="326" rx="16" fill="url(#cardBg)"/>
  <rect x="0.75" y="0.75" width="1198.5" height="324.5" rx="15.25" fill="none" stroke="${theme.border}" stroke-width="1.2"/>

  <!-- LEFT PANEL: Live Language Footprint -->
  <text x="44" y="40" class="mono" font-size="11.5" font-weight="600" letter-spacing="0.12em" fill="${theme.eyebrow}">LANGUAGE FOOTPRINT</text>
  <text x="536" y="40" text-anchor="end" class="mono" font-size="11.5" fill="${theme.muted}">${data.repoCount} public repos</text>

  <g transform="translate(142, 152)">
    <circle r="${radius}" fill="none" stroke="${theme.ringTrack}" stroke-width="17"/>
${ringSegments}
    <text x="0" y="-2" text-anchor="middle" class="sans" font-size="21" font-weight="700" fill="${theme.title}">${escapeXml(formatBytes(data.totalBytes))}</text>
    <text x="0" y="18" text-anchor="middle" class="mono" font-size="11" fill="${theme.muted}">${data.languageCount} languages</text>
  </g>

${legendRows}

  <!-- Vertical Divider -->
  <line x1="572" y1="28" x2="572" y2="254" stroke="${theme.divider}" stroke-width="1"/>

  <!-- RIGHT PANEL: Live Recently Active Repos -->
  <text x="608" y="40" class="mono" font-size="11.5" font-weight="600" letter-spacing="0.12em" fill="${theme.eyebrow}">RECENTLY ACTIVE</text>
  <text x="1156" y="40" text-anchor="end" class="mono" font-size="11.5" fill="${theme.muted}">auto-synced via GitHub Actions</text>

${recentCards}

  <!-- Bottom Dynamic Strip -->
  <line x1="44" y1="274" x2="1156" y2="274" stroke="${theme.divider}" stroke-width="1"/>
  <text x="44" y="302" class="mono" font-size="11" font-weight="600" letter-spacing="0.10em" fill="${theme.stackLabel}">LANGUAGES</text>
  <text x="132" y="302" class="mono" font-size="11.5" fill="${theme.stackText}">${escapeXml(truncate(footerItems, 118))}</text>
</svg>
`;
}

async function main() {
  const repos = await fetchAllPublicRepos(OWNER);
  const langBytes = new Map();
  const langRepos = new Map();
  const topicCounts = new Map();

  for (const repo of repos) {
    const langs = await ghFetch(repo.languages_url);
    for (const [lang, bytes] of Object.entries(langs)) {
      if (!bytes) continue;
      langBytes.set(lang, (langBytes.get(lang) || 0) + bytes);
      if (!langRepos.has(lang)) langRepos.set(lang, new Set());
      langRepos.get(lang).add(repo.name);
    }
    for (const topic of repo.topics || []) {
      topicCounts.set(topic, (topicCounts.get(topic) || 0) + 1);
    }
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

  // Show top 4 cleanly; fold 5th+ into "Other" so future languages never overflow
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

  const recentRepos = [...repos]
    .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at))
    .slice(0, 3)
    .map((r) => ({
      name: r.name,
      language: r.language,
      description: r.description,
      pushedAt: r.pushed_at,
    }));

  // Dynamic footer strip: all detected languages across public repos
  const allLangNames = sortedLangs.map((l) => l.name);

  const data = {
    repoCount: repos.length,
    totalBytes,
    languageCount: sortedLangs.length,
    topLanguages,
    recentRepos,
    footerStrip: allLangNames,
  };

  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(path.join(OUT_DIR, 'repos-overview-dark.svg'), buildOverviewSvg('dark', data), 'utf8');
  fs.writeFileSync(path.join(OUT_DIR, 'repos-overview-light.svg'), buildOverviewSvg('light', data), 'utf8');

  console.log(
    `Updated SVGs for ${OWNER}: ${data.repoCount} repos, ${formatBytes(data.totalBytes)}, ${data.languageCount} languages`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
