/**
 * 플랫폼 감지 및 사전 요구사항 체크
 */

const os = require('os');
const { execSync } = require('child_process');

function detectPlatform() {
  const platform = os.platform();
  const arch = os.arch();

  if (platform === 'darwin') {
    const isAppleSilicon = arch === 'arm64';
    return {
      name: 'macos',
      label: `macOS ${isAppleSilicon ? '(Apple Silicon)' : '(Intel)'}`,
      isAppleSilicon,
      brewPath: isAppleSilicon ? '/opt/homebrew/bin/brew' : '/usr/local/bin/brew',
    };
  }

  if (platform === 'win32') {
    return {
      name: 'windows',
      label: `Windows ${os.release()}`,
    };
  }

  return {
    name: 'unsupported',
    label: `${platform} ${arch}`,
  };
}

async function checkPrerequisites(platform) {
  if (platform.name !== 'macos') {
    return { ok: true };
  }

  // Homebrew 설치 여부 확인
  try {
    execSync('which brew', { stdio: 'pipe' });
    return { ok: true, brewInstalled: true };
  } catch (e) {
    return {
      ok: false,
      message: 'Homebrew가 설치되어 있지 않습니다. 일부 도구는 수동 설치가 필요합니다.\n  설치 방법: https://brew.sh',
      brewInstalled: false,
    };
  }
}

function hasCommand(cmd) {
  try {
    execSync(`which ${cmd}`, { stdio: 'pipe' });
    return true;
  } catch {
    return false;
  }
}

module.exports = {
  detectPlatform,
  checkPrerequisites,
  hasCommand,
};
