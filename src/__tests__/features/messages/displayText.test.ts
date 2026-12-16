import {
  getMessageDisplayText,
  stripAssistantTags,
} from '@/features/messages/displayText'

describe('返答の表示用テキスト', () => {
  it.each([
    ['[shy] ありがとう！', 'ありがとう！'],
    ['[HAPPY][motion:wave]やあ！[ShY] えへへ。', 'やあ！えへへ。'],
    [
      '[crossed_arms]考え中。\n[think][motion:custom]どうかな？',
      '考え中。\nどうかな？',
    ],
    ['[emotion:shy][mouth_cover]照れます。', '照れます。'],
    [
      '[iTL] [案内] [1] [shy](https://example.org)',
      '[iTL] [案内] [1] [shy](https://example.org)',
    ],
  ])('タグだけを除く %s', (source, expected) => {
    expect(stripAssistantTags(source)).toBe(expected)
  })

  it('分割されたタグは受信中も見せず、通常の括弧は残す', () => {
    for (const tag of ['[shy]', '[happy]', '[motion:wave]']) {
      for (let i = 1; i <= tag.length; i++) {
        expect(stripAssistantTags('あっ' + tag.slice(0, i), true)).toBe('あっ')
      }
    }
    expect(stripAssistantTags('説明 [sheet', true)).toBe('説明 [sheet')
    expect(stripAssistantTags('説明 [sh')).toBe('説明 [sh')
  })

  it.each(['user', 'code'])('返答以外の文字列を変更しない %s', (role) => {
    expect(getMessageDisplayText({ role, content: '[shy][happy]' }, true)).toBe(
      '[shy][happy]'
    )
  })

  it('画像付きの返答も元データを変更せずに表示する', () => {
    const text = { type: 'text' as const, text: '[shy]どうぞ！' }
    expect(
      getMessageDisplayText({
        role: 'assistant',
        content: [text, { type: 'image', image: 'image.png' }],
      })
    ).toBe('どうぞ！')
    expect(text.text).toBe('[shy]どうぞ！')
  })
})
