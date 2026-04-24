#!/usr/bin/env node
/**
 * claude-voice-setup
 * Claude Code 음성 입력 도구 설치 및 연동 자동화 CLI
 */

const { select, confirm, checkbox } = require('@inquirer/prompts');
const chalk = require('chalk');
const os = require('os');

const { detectPlatform, checkPrerequisites } = require('../lib/platform');
const { installTool, TOOLS } = require('../lib/installer');
const { printIntegrationGuide } = require('../lib/guide');
const { applyKoreanPrompts } = require('../lib/korean-prompts');

const BANNER = `
${chalk.cyan('╔════════════════════════════════════════════════════════╗')}
${chalk.cyan('║')}  ${chalk.bold.white('Claude Code Voice Setup')}                              ${chalk.cyan('║')}
${chalk.cyan('║')}  ${chalk.gray('음성 입력 도구 설치 + 연동 + 한국어 프롬프트 자동화')}  ${chalk.cyan('║')}
${chalk.cyan('╚════════════════════════════════════════════════════════╝')}
`;

async function main() {
  console.log(BANNER);

  // 1. 플랫폼 감지
  const platform = detectPlatform();
  console.log(chalk.gray(`감지된 플랫폼: ${chalk.white(platform.label)}\n`));

  if (platform.name === 'windows') {
    return handleWindows();
  }

  if (platform.name === 'unsupported') {
    console.log(chalk.red('✗ 지원하지 않는 플랫폼입니다. macOS 또는 Windows에서 실행하세요.'));
    process.exit(1);
  }

  // 2. 사전 요구사항 체크 (Homebrew 등)
  const prereq = await checkPrerequisites(platform);
  if (!prereq.ok) {
    console.log(chalk.yellow(`⚠ ${prereq.message}`));
    const proceed = await confirm({
      message: '계속 진행하시겠습니까? (수동 설치 모드로 전환됩니다)',
      default: true,
    });
    if (!proceed) process.exit(0);
  }

  // 3. 도구 선택
  const toolChoice = await select({
    message: '어떤 음성 입력 도구를 설치하시겠습니까?',
    choices: [
      {
        name: `${chalk.bold('macOS 기본 음성 입력')} ${chalk.gray('(무료 · 로컬 · 가이드만 제공)')}`,
        value: 'macos-native',
        description: '시스템 설정으로 안내합니다. 자동 설치는 불가능합니다.',
      },
      {
        name: `${chalk.bold('Wispr Flow')} ${chalk.gray('(프리미엄 · 클라우드 · 정확도 중시)')}`,
        value: 'wispr-flow',
        description: 'Homebrew로 자동 설치합니다. 한·영 혼용에 강합니다.',
      },
      {
        name: `${chalk.bold('Superwhisper')} ${chalk.gray('(유료 · 로컬 Whisper · 프라이버시)')}`,
        value: 'superwhisper',
        description: 'Homebrew로 자동 설치합니다. 사내 기밀 코드 작업에 권장.',
      },
      {
        name: `${chalk.bold('VoiceInk')} ${chalk.gray('(무료 OSS · 로컬 whisper.cpp)')}`,
        value: 'voiceink',
        description: 'Homebrew로 자동 설치합니다. 커스터마이징 선호자용.',
      },
      {
        name: `${chalk.bold('모두 설치')} ${chalk.gray('(Wispr Flow + Superwhisper + VoiceInk)')}`,
        value: 'all',
        description: '모든 도구를 설치해 비교해 봅니다.',
      },
    ],
  });

  // 4. 설치 실행
  const toolsToInstall = toolChoice === 'all'
    ? ['wispr-flow', 'superwhisper', 'voiceink']
    : [toolChoice];

  const installed = [];
  for (const toolId of toolsToInstall) {
    const result = await installTool(toolId, platform);
    if (result.success) installed.push(toolId);
  }

  if (installed.length === 0) {
    console.log(chalk.yellow('\n설치된 도구가 없습니다. 종료합니다.'));
    process.exit(0);
  }

  // 5. 한국어 커스텀 프롬프트 적용 여부
  const koreanCompatible = installed.filter(t => TOOLS[t].supportsCustomPrompt);
  if (koreanCompatible.length > 0) {
    console.log();
    const applyKorean = await confirm({
      message: `한국어 개발자용 커스텀 프롬프트(골뱅이→@, 슬래시→/ 등)를 적용하시겠습니까?`,
      default: true,
    });

    if (applyKorean) {
      for (const toolId of koreanCompatible) {
        await applyKoreanPrompts(toolId);
      }
    }
  }

  // 6. Claude Code 연동 가이드 출력
  console.log();
  const showGuide = await confirm({
    message: 'Claude Code 연동 가이드를 출력하시겠습니까?',
    default: true,
  });

  if (showGuide) {
    printIntegrationGuide(installed, platform);
  }

  // 7. 완료
  console.log(chalk.green('\n✓ 모든 작업이 완료되었습니다.'));
  console.log(chalk.gray('  문제가 있으면 https://github.com/gaebalai/claude-voice-setup/issues 에 알려주세요.\n'));
}

async function handleWindows() {
  console.log(chalk.yellow('⚠ Windows가 감지되었습니다.\n'));
  console.log('현재 Claude Code 음성 입력 도구 대부분은 macOS 전용입니다.');
  console.log('Windows에서는 아래 대체 도구를 권장합니다:\n');

  console.log(chalk.bold('  1. Windows 기본 음성 입력 ') + chalk.gray('(Win + H)'));
  console.log('     - 무료, OS 내장');
  console.log('     - 시스템 설정 → 접근성 → 음성 인식에서 활성화\n');

  console.log(chalk.bold('  2. Whispering ') + chalk.gray('(OSS, whisper.cpp 기반)'));
  console.log('     - https://github.com/braden-w/whispering');
  console.log('     - macOS VoiceInk의 Windows 대체재\n');

  console.log(chalk.bold('  3. Talon ') + chalk.gray('(고급 음성 제어)'));
  console.log('     - https://talonvoice.com/');
  console.log('     - 음성으로 코딩 전반을 제어하는 프로 툴\n');

  console.log(chalk.bold('  4. WSL2 + macOS 듀얼 환경 고려'));
  console.log('     - 음성 입력은 호스트 Windows에서, Claude Code는 WSL2에서 실행\n');

  const proceed = await confirm({
    message: 'Claude Code × Windows 음성 입력 연동 가이드를 보시겠습니까?',
    default: true,
  });

  if (proceed) {
    printIntegrationGuide([], { name: 'windows', label: 'Windows' });
  }
}

main().catch((err) => {
  if (err.name === 'ExitPromptError') {
    console.log(chalk.gray('\n사용자가 취소했습니다.'));
    process.exit(0);
  }
  console.error(chalk.red(`\n✗ 오류 발생: ${err.message}`));
  process.exit(1);
});
