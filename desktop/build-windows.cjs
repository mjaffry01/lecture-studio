const { Arch, build, Platform } = require('electron-builder');

const feed = process.env.LECTURE_STUDIO_RELEASE_REPO?.trim();
if (feed && (!/^[\w.-]+\/[\w.-]+$/.test(feed) || !process.env.WIN_CSC_LINK)) {
  throw new Error('A signed update build requires a valid release repository and a Windows signing certificate.');
}

const config = {
  appId: 'io.github.mjaffry01.lecture-studio',
  directories: { output: 'release' },
  files: ['dist/index.html', 'desktop/main.cjs', 'scripts/*.mjs', 'src/data/*.js'],
  win: { target: 'nsis' },
  nsis: {
    oneClick: false,
    createDesktopShortcut: false,
    shortcutName: 'Lecture Studio',
    artifactName: 'LectureStudio-Setup-${version}.${ext}',
  },
  forceCodeSigning: Boolean(feed),
  publish: feed ? {
    provider: 'generic',
    url: 'https://github.com/' + feed + '/releases/latest/download/',
    useMultipleRangeRequest: false,
  } : null,
};

build({ targets: Platform.WINDOWS.createTarget(['nsis'], Arch.x64), config, publish: 'never' }).catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
