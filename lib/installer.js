/**
 * 도구별 설치 로직
 */

const { execSync, spawnSync } = require('child_process');
const chalk = require('chalk');
const ora = require('ora');
const { hasCommand } = require('./platform');

const TOOLS = {
  'macos-native': {
    name: 'macOS 기본 음성 입력',
    type: 'guide-only',
    supportsCustomPrompt: false,
  },
  'wispr-flow': {
    name: 'Wispr Flow',
    type: 'brew-cask',
    caskName: 'wispr-flow',
    fallbackUrl: 'https://wisprflow.ai/',
    supportsCustomPrompt: false, // 앱 내 설정만 지원, CLI 주입 불가
  },
  'superwhisper': {
    name: 'Superwhisper',
    type: 'brew-cask',
    caskName: 'superwhisper',
    fallbackUrl: 'https://superwhisper.com/',
    supportsCustomPrompt: true,
    configPath: '~/Documents/superwhisper/modes',
  },
  'voiceink': {
    name: 'VoiceInk',
    type: 'brew-cask',
    caskName: 'voiceink',
    fallbackUrl: 'https://github.com/Beingpax/VoiceInk',
    supportsCustomPrompt: true,
    configPath: '~/Library/Application Support/VoiceInk',
  },
};

async function installTool(toolId, platform) {
  const tool = TOOLS[toolId];
  if (!tool) {
    console.log(chalk.red(`✗ 알 수 없는 도구: ${toolId}`));
    return { success: false };
  }

  console.log(chalk.bold(`\n▶ ${tool.name} 설치 중...\n`));

  // 가이드 전용 (macOS 기본)
  if (tool.type === 'guide-only') {
    return installMacOSNative();
  }

  // Homebrew Cask 설치
  if (tool.type === 'brew-cask') {
    return installViaBrew(tool);
  }

  return { success: false };
}

function installMacOSNative() {
  console.log(chalk.gray('macOS 기본 음성 입력은 자동 설치할 수 없습니다. 아래 단계를 따라주세요:\n'));
  console.log('  1. ' + chalk.white('시스템 설정 → 키보드 → 받아쓰기'));
  console.log('  2. ' + chalk.white('받아쓰기 토글 ON'));
  console.log('  3. ' + chalk.white('언어에서 "한국어" 추가 (필요 시 영어도 함께)'));
  console.log('  4. ' + chalk.white('단축키를 fn 키 2번 누르기로 설정'));
  console.log('  5. ' + chalk.white('"향상된 받아쓰기" ON (오프라인 동작, 프라이버시 개선)\n'));

  // 시스템 설정 앱 자동 열기 시도
  try {
    execSync('open "x-apple.systempreferences:com.apple.Keyboard-Settings.extension"', {
      stdio: 'pipe',
    });
    console.log(chalk.green('✓ 시스템 설정을 열었습니다.'));
  } catch (e) {
    console.log(chalk.gray('  (시스템 설정을 수동으로 여세요)'));
  }

  return { success: true, guideOnly: true };
}

function installViaBrew(tool) {
  if (!hasCommand('brew')) {
    console.log(chalk.yellow(`⚠ Homebrew가 없어 자동 설치 불가.`));
    console.log(`  공식 사이트에서 직접 받으세요: ${chalk.cyan(tool.fallbackUrl)}`);
    return { success: false, manual: true };
  }

  // 이미 설치되어 있는지 확인
  try {
    const result = execSync(`brew list --cask ${tool.caskName} 2>/dev/null`, { encoding: 'utf8' });
    if (result.trim()) {
      console.log(chalk.green(`✓ ${tool.name}은(는) 이미 설치되어 있습니다.`));
      return { success: true, alreadyInstalled: true };
    }
  } catch (e) {
    // 설치되어 있지 않음 → 진행
  }

  const spinner = ora(`brew install --cask ${tool.caskName}`).start();

  const result = spawnSync('brew', ['install', '--cask', tool.caskName], {
    stdio: ['inherit', 'pipe', 'pipe'],
    encoding: 'utf8',
  });

  if (result.status === 0) {
    spinner.succeed(chalk.green(`${tool.name} 설치 완료`));
    return { success: true };
  } else {
    spinner.fail(chalk.red(`${tool.name} 설치 실패`));
    const errMsg = (result.stderr || '').toString();
    if (errMsg.includes('No available formula') || errMsg.includes('No available cask')) {
      console.log(chalk.yellow(`  ⚠ brew cask에서 ${tool.caskName}을(를) 찾지 못했습니다.`));
      console.log(`     공식 사이트에서 수동 설치: ${chalk.cyan(tool.fallbackUrl)}`);
    } else if (errMsg) {
      console.log(chalk.gray('  ' + errMsg.split('\n').slice(0, 3).join('\n  ')));
    }
    return { success: false, error: errMsg };
  }
}

module.exports = {
  TOOLS,
  installTool,
};
