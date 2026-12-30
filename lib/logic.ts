export const average = (a: number[]) => Math.round(a.reduce((x, y) => x + y, 0) / a.length)
export function compatibility(a: string, b: string) {
  const key = [a, b]
    .map((s) => s.trim().normalize().toLowerCase())
    .sort()
    .join('\0')
  return [...key].reduce((n, c) => (n * 31 + c.codePointAt(0)!) % 101, 7)
}
export function typing(prompt: string, value: string, seconds: number) {
  const correct = value.split('').filter((c, i) => prompt[i] === c).length
  return {
    wpm: Math.round((correct * 12) / seconds),
    errors: value.length - correct,
    accuracy: value.length ? Math.round((100 * correct) / value.length) : 0,
  }
}
export function shuffle<T>(a: T[]) {
  const out = [...a]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}
export const today = () => Math.floor(Date.now() / 86400000)
export function streak(last: number, count: number, day: number) {
  return last >= day ? count : last === day - 1 ? count + 1 : 1
}
export function puzzle(day: number) {
  const n = (Math.floor(day / 4) % 83) + 3
  switch (day % 4) {
    case 0:
      return [
        n + ' × 3 + 4 = ?',
        String(n * 3 + 4),
        String(n * 3 + 3),
        String(n * 4 + 3),
        'Multiply first|முதலில் பெருக்கு',
        n + ' × 3 = ' + n * 3,
      ]
    case 1:
      return [
        'A > B, B > C, C = ' + n + '. A?',
        '> ' + n,
        '< ' + n,
        '= ' + n,
        'Compare B and C|B, C ஐ ஒப்பிடு',
        'A > B > ' + n,
      ]
    case 2:
      return [
        [
          'I get wetter as I dry.|துடைக்கத் துடைக்க நனைவேன்.',
          'Towel|துண்டு',
          'Sun|சூரியன்',
          'Fan|விசிறி',
          'Bathroom|குளியலறை',
          'A towel absorbs water.|துண்டு நீரை உறிஞ்சும்.',
        ],
        [
          'I have hands but cannot clap.|கைகள் இருந்தும் தட்ட முடியாது.',
          'Clock|கடிகாரம்',
          'Glove|கையுறை',
          'Drum|மேளம்',
          'Time|நேரம்',
          'Clock hands point to the time.|முட்கள் நேரத்தைக் காட்டும்.',
        ],
        [
          'I shrink as I give light.|ஒளி தரும்போது குறைவேன்.',
          'Candle|மெழுகுவர்த்தி',
          'Mirror|கண்ணாடி',
          'Moon|நிலவு',
          'Heat|வெப்பம்',
          'Wax melts.|மெழுகு உருகும்.',
        ],
      ][n % 3]
    default:
      return [
        [n, n + 2, n + 6, n + 12, '?'].join(', '),
        String(n + 20),
        String(n + 18),
        String(n + 16),
        'Check gaps|இடைவெளியைக் கவனி',
        '+2, +4, +6, +8',
      ]
  }
}
