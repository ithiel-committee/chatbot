import { KNOWN_MOTION_IDS } from '@/features/constants/motions'
import { EMOTIONS, type Message } from './messages'

// AIが [motion:shy] を [shy] と略す場合も、表示上は同じ制御タグとして扱う。
const tagNames = [...EMOTIONS, ...KNOWN_MOTION_IDS]
const tagPattern = new RegExp(
  String.raw`\[(?:${tagNames.join('|')}|(?:motion|emotion):[^\]\r\n]*)\](?!\()[ \t]*`,
  'gi'
)
const prefixes = [...tagNames, 'motion:', 'emotion:']

/** 表示専用。音声合成・表情制御・履歴に渡す元のメッセージは変更しない。 */
export function stripAssistantTags(text: string, streaming = false): string {
  // 分割受信中の「[sh」などが一瞬表示されるのを防ぐ。
  if (streaming) {
    const start = text.lastIndexOf('[')
    if (start > text.lastIndexOf(']')) {
      const partial = text.slice(start + 1).toLowerCase()
      if (
        prefixes.some((name) => name.startsWith(partial)) ||
        /^(motion|emotion):[^\r\n]*$/.test(partial)
      ) {
        text = text.slice(0, start)
      }
    }
  }
  return text.replace(tagPattern, '')
}

export function getMessageDisplayText(
  message: Message,
  streaming = false
): string {
  const { content, role } = message
  const text =
    typeof content === 'string' ? content : (content?.[0]?.text ?? '')
  return role === 'assistant' ? stripAssistantTags(text, streaming) : text
}
