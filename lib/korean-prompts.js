/**
 * 한국어 개발자용 커스텀 프롬프트 자동 적용
 *
 * Superwhisper / VoiceInk의 커스텀 모드에 한국어 개발자가
 * 자주 쓰는 구두 표현 → 기호 변환 규칙을 주입한다.
 */

const fs = require('fs');
const path = require('path');
const os = require('os');
const chalk = require('chalk');

// 한국 개발자가 구두로 자주 쓰는 표현 → 기호/문자 매핑
const KOREAN_DEV_PROMPT = `당신은 한국어 개발자의 음성을 텍스트로 변환하는 조수입니다.
다음 규칙을 적용해 주세요:

기호 변환:
- "골뱅이" → "@"
- "샵" 또는 "우물 정" → "#"
- "달러" → "$"
- "퍼센트" → "%"
- "슬래시" → "/"
- "백슬래시" → "\\\\"
- "언더바" 또는 "언더스코어" → "_"
- "하이픈" 또는 "대시" → "-"
- "플러스" → "+"
- "이퀄" 또는 "등호" → "="
- "콜론" → ":"
- "세미콜론" → ";"
- "점" 또는 "닷" → "."
- "쉼표" → ","
- "물음표" → "?"
- "느낌표" → "!"

괄호/따옴표:
- "소괄호 열기/닫기" → "(" / ")"
- "중괄호 열기/닫기" → "{" / "}"
- "대괄호 열기/닫기" → "[" / "]"
- "꺾쇠 열기/닫기" → "<" / ">"
- "따옴표" → "\\""
- "홑따옴표" → "'"
- "백틱" → "\\\`"

개발 용어는 영어로 유지:
- 한국어로 발음한 영어 기술 용어(예: "깃허브", "도커", "리액트")는 영어 원어로 변환
  (예: GitHub, Docker, React, Next.js, TypeScript, Tailwind, Supabase, Hono, Vercel)

출력 규칙:
- 군더더기(어, 음, 그) 제거
- 불필요한 반복 제거
- 자연스러운 문장 부호 보완
- 코드·경로·커맨드가 음성으로 포함된 경우 정확히 텍스트화
`;

async function applyKoreanPrompts(toolId) {
  console.log(chalk.bold(`\n▶ ${toolId}에 한국어 커스텀 프롬프트 적용 중...\n`));

  if (toolId === 'superwhisper') {
    return applyToSuperwhisper();
  }
  if (toolId === 'voiceink') {
    return applyToVoiceInk();
  }

  console.log(chalk.gray(`  (${toolId}는 커스텀 프롬프트 자동 주입을 지원하지 않습니다)`));
  return { success: false };
}

function applyToSuperwhisper() {
  const modesDir = path.join(os.homedir(), 'Documents', 'superwhisper', 'modes');

  try {
    if (!fs.existsSync(modesDir)) {
      fs.mkdirSync(modesDir, { recursive: true });
    }

    const modeConfig = {
      name: 'Korean Developer (claude-voice-setup)',
      description: '한국 개발자용 Claude Code 프롬프트 모드',
      prompt: KOREAN_DEV_PROMPT,
      language: 'ko',
      model: 'large-v3',
      autoPunctuation: true,
      removeFillers: true,
      createdBy: 'claude-voice-setup',
      createdAt: new Date().toISOString(),
    };

    const filePath = path.join(modesDir, 'korean-dev-claude-code.json');
    fs.writeFileSync(filePath, JSON.stringify(modeConfig, null, 2), 'utf8');

    console.log(chalk.green(`✓ Superwhisper 모드 파일 생성됨:`));
    console.log(`  ${chalk.gray(filePath)}`);
    console.log(chalk.gray(`\n  Superwhisper 앱을 재시작하면 "Korean Developer" 모드를 선택할 수 있습니다.`));
    return { success: true, path: filePath };
  } catch (e) {
    console.log(chalk.red(`✗ 실패: ${e.message}`));
    console.log(chalk.gray(`  Superwhisper가 설치되지 않았거나 경로가 다를 수 있습니다.`));
    console.log(chalk.gray(`  앱 실행 후 설정에서 수동으로 프롬프트를 복사해 넣으세요.`));
    saveFallbackPromptFile('superwhisper');
    return { success: false, error: e.message };
  }
}

function applyToVoiceInk() {
  // VoiceInk는 앱 내부 설정을 쓰므로 수동 복사용 프롬프트 파일 제공
  console.log(chalk.yellow(`  VoiceInk는 앱 내부 GUI에서 프롬프트를 설정합니다.`));
  console.log(chalk.gray(`  프롬프트 내용을 파일로 저장해 드리니, 앱에서 복사-붙여넣기 해주세요.\n`));
  return saveFallbackPromptFile('voiceink');
}

function saveFallbackPromptFile(toolId) {
  const outputDir = path.join(os.homedir(), '.claude-voice-setup');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  const filePath = path.join(outputDir, `${toolId}-korean-prompt.txt`);
  fs.writeFileSync(filePath, KOREAN_DEV_PROMPT, 'utf8');

  console.log(chalk.green(`✓ 프롬프트 파일 저장됨:`));
  console.log(`  ${chalk.gray(filePath)}`);
  console.log(chalk.gray(`\n  파일을 열어 내용을 복사한 뒤, ${toolId} 앱의 커스텀 프롬프트 란에 붙여넣으세요.`));

  return { success: true, path: filePath, manual: true };
}

module.exports = {
  applyKoreanPrompts,
  KOREAN_DEV_PROMPT,
};
