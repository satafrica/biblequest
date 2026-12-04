// Lists the read-aloud parts of the given questions that have no clip in the live manifest.
// Input: /tmp/narr/fix/qs.json (rows exported from the database). Output: /tmp/narr/fix/missing.json
import jitiPkg from 'jiti'
const createJiti = jitiPkg.createJiti ?? jitiPkg
import { readFileSync, writeFileSync } from 'node:fs'
const jiti = createJiti(import.meta.url)
const { narrationKey } = await jiti.import('/home/user/workspace/biblequest/src/lib/speech.ts')
const { questionSpeechParts, feedbackSpeechParts } = await jiti.import('/home/user/workspace/biblequest/src/game/narration.ts')
const man = await (await fetch('https://zosmfpridatotdrvbqrx.supabase.co/storage/v1/object/public/narration/manifest.json?nc=' + Date.now())).json()
const qs = JSON.parse(readFileSync('/tmp/narr/fix/qs.json', 'utf8'))
const out = []
for (const q of qs) {
  const m = man.modes[q.game_mode]
  const keys = new Set(m.clips ?? Object.values(m.voices ?? {}).flat())
  const order = q.game_mode === 'sequence' ? [...q.options] : []
  const r = { correct_index: q.correct_index, reference: q.reference_label, verse_text: q.verse_text, explanation: q.explanation }
  const cl = q.clues?.length ?? 1
  const all = [...new Set([...questionSpeechParts(q, cl, order), ...feedbackSpeechParts(q, { ...r, correct: true }), ...feedbackSpeechParts(q, { ...r, correct: false })])]
  for (const t of all) if (!keys.has(narrationKey(t))) out.push({ id: q.id, mode: q.game_mode, voice: m.voice, key: narrationKey(t), text: t })
}
console.log(JSON.stringify(Object.keys(man.modes).map((k) => [k, man.modes[k].voice ?? Object.keys(man.modes[k].voices ?? {})])))
for (const o of out) console.log(o.id, o.mode, o.voice, o.key, '|', o.text.slice(0, 140), o.text.length)
writeFileSync('/tmp/narr/fix/missing.json', JSON.stringify(out, null, 1))
