// Uploads a few re-recorded clips (<dir>/<mode>/<key>.mp3) and adds their keys to manifest.json and
// manifest-next.json. Uses the temporary uploader guest (temporary uid-scoped storage policies).
globalThis.WebSocket = globalThis.WebSocket || class {}
import { createClient } from '@supabase/supabase-js'
import { readFileSync, readdirSync } from 'node:fs'
const env = Object.fromEntries(readFileSync('.env.online', 'utf8').split('\n').filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).trim()]))
const sb = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY, { auth: { persistSession: false } })
const u = JSON.parse(readFileSync('/tmp/narr/uploader.json', 'utf8'))
const { data: s, error: e1 } = await sb.auth.refreshSession({ refresh_token: u.refresh })
if (e1) { console.log('refresh failed', e1.message); process.exit(2) }
console.log('signed in as', s.user.id)
const dir = process.argv[2]
const getJson = async (name) => JSON.parse(await (await fetch(`${env.VITE_SUPABASE_URL}/storage/v1/object/public/narration/${name}?nc=${Date.now()}`)).text())
const man = await getJson('manifest.json')
let n = 0
for (const mode of readdirSync(dir)) {
  for (const f of readdirSync(`${dir}/${mode}`).filter((x) => x.endsWith('.mp3'))) {
    const key = f.slice(0, -4)
    const { error } = await sb.storage.from('narration').upload(`${mode}/${key}.mp3`, readFileSync(`${dir}/${mode}/${f}`), { contentType: 'audio/mpeg', cacheControl: '31536000', upsert: true })
    if (error) { console.log('upload failed', mode, key, error.message); process.exit(1) }
    const m = man.modes[mode]; if (!m.clips.includes(key)) { m.clips.push(key); m.clips.sort() }
    n++
  }
}
console.log('uploaded', n)
for (const name of ['manifest-next.json', 'manifest.json']) {
  const { error } = await sb.storage.from('narration').upload(name, JSON.stringify(man), { contentType: 'application/json', cacheControl: '60', upsert: true })
  console.log(name, error ? error.message : 'ok')
}
