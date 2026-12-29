// Register the local faces immediately. Keep IBM's unicode-range subsets for
// machines without Plex SC, resolving their relative URLs against jsDelivr.

const BASE = 'https://cdn.jsdelivr.net/npm/@ibm/plex-sans-sc@1.1.0/fonts/split/woff2/hinted/';
const CDN = BASE + 'IBMPlexSansSC-';
const WEIGHTS = ['Regular', 'SemiBold', 'Bold'];
const STYLE_ID = 'lsaw-font-faces';
const SWAP = 'font-style: normal;\n        font-display: swap;';

// Plex SC's Windows descent leaves extra space below the visible glyphs.
// Center 12–16px labels beside the icons under a private family name so the
// document-level @font-face rules leave the site's typography alone.
const PLEX_SC = `font-family: "LSAW Plex SC";
  ascent-override: 95%;
  descent-override: 20%;
  line-gap-override: 0%;`;
const LOCAL_FACES = `
  @font-face { ${PLEX_SC} font-weight: 400; src: local("IBM Plex Sans SC"), local("IBMPlexSansSC"); }
  @font-face { ${PLEX_SC} font-weight: 600; src: local("IBM Plex Sans SC SmBld"), local("IBMPlexSansSC-SmBld"), local("IBM Plex Sans SC SemiBold"); }
  @font-face { ${PLEX_SC} font-weight: 700; src: local("IBM Plex Sans SC Bold"), local("IBMPlexSansSC-Bold"); }
`;

let loading = null;

function rewrite(css) {
  return css
    .replace(/font-family:\s*[^;]+;/g, PLEX_SC)
    .replace(/font-style:\s*normal;/g, SWAP)
    .replace(/url\("IBMPlexSansSC-/g, 'url("' + BASE + 'IBMPlexSansSC-');
}

export function loadFontFaces() {
  if (loading || document.getElementById(STYLE_ID)) return loading;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = LOCAL_FACES;
  (document.head || document.documentElement).appendChild(style);

  loading = Promise.all(WEIGHTS.map(function (weight) {
    return fetch(CDN + weight + '.css')
      .then(function (response) { return response.ok ? response.text() : ''; })
      .catch(function () { return ''; });
  })).then(function (sheets) {
    // Among otherwise matching @font-face rules the last one has priority.
    const remote = sheets.filter(Boolean).map(rewrite).join('\n');
    if (remote) style.prepend(remote + '\n');
  });
  return loading;
}
