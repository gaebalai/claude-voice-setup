/**
 * Claude Code 연동 가이드 출력
 */

const chalk = require('chalk');
const { TOOLS } = require('./installer');

function printIntegrationGuide(installedTools, platform) {
  console.log('\n' + chalk.cyan('═'.repeat(60)));
  console.log(chalk.bold.cyan('  Claude Code 연동 가이드'));
  console.log(chalk.cyan('═'.repeat(60)) + '\n');

  // 공통 원칙
  printCommonPrinciples();

  // 플랫폼별 가이드
  if (platform.name === 'macos') {
    printMacOSGuide(installedTools);
  } else if (platform.name === 'windows') {
    printWindowsGuide();
  }

  // 한국어 IME 주의사항
  printKoreanIMENotice();

  // 실전 워크플로
  printWorkflowExample();
}

function printCommonPrinciples() {
  console.log(chalk.bold('📌 음성 입력 3대 원칙\n'));
  console.log(`  ${chalk.green('1.')} ${chalk.bold('자연어는 음성, 코드·경로·커맨드는 키보드')}`);
  console.log(chalk.gray('     파일 경로 app/api/route.ts를 말로 읽는 건 비효율. @ 자동완성을 쓰세요.\n'));
  console.log(`  ${chalk.green('2.')} ${chalk.bold('긴 프롬프트일수록 음성이 효과적')}`);
  console.log(chalk.gray('     300자 이상 배경 설명은 말하는 편이 2~3배 빠릅니다.\n'));
  console.log(`  ${chalk.green('3.')} ${chalk.bold('전송 전 한 번 읽어보기')}`);
  console.log(chalk.gray('     오인식이 반드시 섞이므로, Enter 치기 전에 한 번 훑어보세요.\n'));
}

function printMacOSGuide(installedTools) {
  console.log(chalk.bold('🍎 macOS × Claude Code 연동\n'));

  console.log('  ' + chalk.bold('터미널 권한 설정:'));
  console.log(chalk.gray('    시스템 설정 → 개인정보 보호 및 보안 → 마이크에서'));
  console.log(chalk.gray('    터미널(또는 iTerm2, Warp)에 마이크 권한을 부여하세요.\n'));

  if (installedTools.includes('wispr-flow')) {
    console.log('  ' + chalk.bold.cyan('Wispr Flow:'));
    console.log(chalk.gray('    기본 단축키: fn 키 길게 누르기 → 말하기 → 떼면 자동 삽입'));
    console.log(chalk.gray('    설정에서 "자동 문장 정돈"을 켜면 Claude Code 친화적 출력이 됩니다.\n'));
  }

  if (installedTools.includes('superwhisper')) {
    console.log('  ' + chalk.bold.cyan('Superwhisper:'));
    console.log(chalk.gray('    상단 메뉴바 아이콘 → 모드 선택 → "Korean Developer" 선택'));
    console.log(chalk.gray('    기본 단축키: Right Option 키 2번 누르기'));
    console.log(chalk.gray('    Apple Silicon 기준 large-v3 모델 권장.\n'));
  }

  if (installedTools.includes('voiceink')) {
    console.log('  ' + chalk.bold.cyan('VoiceInk:'));
    console.log(chalk.gray('    앱 실행 후 Settings → Model에서 ggml-large-v3 다운로드 권장'));
    console.log(chalk.gray('    ~/.claude-voice-setup/voiceink-korean-prompt.txt를 앱 설정에 붙여넣기.\n'));
  }

  if (installedTools.includes('macos-native')) {
    console.log('  ' + chalk.bold.cyan('macOS 기본 받아쓰기:'));
    console.log(chalk.gray('    fn 키 2번 누르기 → 입력창에 커서 둔 상태로 말하기'));
    console.log(chalk.gray('    향상된 받아쓰기 ON 시 오프라인 동작.\n'));
  }
}

function printWindowsGuide() {
  console.log(chalk.bold('🪟 Windows × Claude Code 연동\n'));

  console.log('  ' + chalk.bold('Windows 기본 음성 입력 (Win + H):'));
  console.log(chalk.gray('    WSL2에서 Claude Code를 실행하는 경우에도'));
  console.log(chalk.gray('    호스트 Windows의 Win + H로 WSL 터미널에 음성 입력 가능.\n'));

  console.log('  ' + chalk.bold('Whispering (OSS):'));
  console.log(chalk.gray('    GitHub Releases에서 Windows 바이너리 다운로드'));
  console.log(chalk.gray('    https://github.com/braden-w/whispering\n'));

  console.log('  ' + chalk.bold('PowerToys + 음성 인식 조합:'));
  console.log(chalk.gray('    PowerToys의 "Text Extractor"와 Windows 음성 인식을 조합하면'));
  console.log(chalk.gray('    스크린 OCR + 음성 입력 워크플로가 가능.\n'));

  console.log('  ' + chalk.bold('WSL2 환경 팁:'));
  console.log(chalk.gray('    Claude Code를 WSL2에서 실행 중이라면:'));
  console.log(chalk.gray('    1) Windows Terminal을 사용 (음성 입력 친화적)'));
  console.log(chalk.gray('    2) 한/영 전환은 Shift+Space 또는 한/영 키 설정 확인'));
  console.log(chalk.gray('    3) Win + H로 터미널 커서에 직접 받아쓰기 삽입 가능.\n'));
}

function printKoreanIMENotice() {
  console.log(chalk.bold.yellow('⚠ 한국어 IME 사용자 필독\n'));
  console.log(chalk.gray('  Claude Code 프롬프트 입력 시 한국어 IME의 변환 확정 타이밍에서'));
  console.log(chalk.gray('  프롬프트가 조기 전송되는 사고가 자주 발생합니다.\n'));
  console.log('  ' + chalk.bold('해결책:'));
  console.log(chalk.gray('  - 음성 입력은 IME를 거치지 않으므로 이 문제가 자동 해결됩니다.'));
  console.log(chalk.gray('  - 한국어 IME를 꺼둔 채 음성 입력만으로 Claude Code 운용을 권장합니다.\n'));
}

function printWorkflowExample() {
  console.log(chalk.bold('🎯 권장 워크플로\n'));
  console.log(chalk.gray('  ┌─────────────────────────────────────────┐'));
  console.log(chalk.gray('  │  1. 터미널에서 Claude Code 실행          │'));
  console.log(chalk.gray('  │  2. 요구사항을 음성으로 30초 말하기      │'));
  console.log(chalk.gray('  │  3. 파일 경로는 @ 자동완성으로 추가       │'));
  console.log(chalk.gray('  │  4. Enter → Claude Code가 작업           │'));
  console.log(chalk.gray('  │  5. 리뷰 지시를 음성으로 다시 20초        │'));
  console.log(chalk.gray('  └─────────────────────────────────────────┘\n'));
}

module.exports = {
  printIntegrationGuide,
};
