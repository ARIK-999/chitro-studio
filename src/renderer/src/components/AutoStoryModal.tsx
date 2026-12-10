import { useEffect, useState } from 'react'
import {
  CHARACTER_RIGS, ENVIRONMENT_DEFS, buildAutoStoryProject,
  type Asset, type StoryChrome
} from '@core/index'
import type { LibraryItem } from '@core/node'
import { useStore } from '../store'

const SAMPLE_SCRIPT = `ফয়সালের বাসার সিঁড়িতে স্টেপ আছে ১৪টা। কিন্তু সেই রাতে সে পা রাখলো ১৫ নম্বর স্টেপে।
ফয়সাল সিঁড়ি গোনে। শুধু রাতে নয়, ওঠার সময়ও, নামার সময়ও। এক, দুই, তিন... ১৪।
সেদিন রাত প্রায় একটা। অফিসের চাপে ক্লান্ত ফয়সাল সিঁড়ি দিয়ে উঠছে। সিঁড়ির লাইটটা টিমটিম করছে।
সে উঠছে আর গুনছে—১২, ১৩, ১৪। তারপর অভ্যাসমতো আরেকটা পা তুললো। পা পড়লো ১৫ নম্বর স্টেপে!
চোখ খুলে দেখে—দরজা নেই, শুধু ঠান্ডা সিমেন্টের দেয়াল।`

export function AutoStoryModal(props: { open: boolean; onClose: () => void }) {
  const { lang, setProject, setExportOpen, showToast } = useStore()
  const [storyTitle, setStoryTitle] = useState('সিঁড়ি')
  const [authorName, setAuthorName] = useState('ইশরাক আহমেদ')
  const [badgeIcon, setBadgeIcon] = useState<StoryChrome['badgeIcon']>('stairs')
  const [aspect, setAspect] = useState<'9:16' | '16:9' | '1:1'>('9:16')
  const [fps, setFps] = useState(60)
  const [primaryChar, setPrimaryChar] = useState('auto')
  const [secondaryChar, setSecondaryChar] = useState('auto')
  const [defaultEnv, setDefaultEnv] = useState('auto')
  const [voicePath, setVoicePath] = useState('')
  const [bgmPath, setBgmPath] = useState('')
  const [bgmList, setBgmList] = useState<LibraryItem[]>([])
  const [sfxList, setSfxList] = useState<LibraryItem[]>([])
  const [atmosphere, setAtmosphere] = useState<'auto' | NonNullable<StoryChrome['atmosphere']>>('auto')
  const [script, setScript] = useState(SAMPLE_SCRIPT)
  const [elevenKey, setElevenKey] = useState('')
  const [elevenVoiceId, setElevenVoiceId] = useState('pNInz6obpgDQGcFmaJgB')
  const [showTts, setShowTts] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const refreshBgm = () => {
    window.chitro.library.scan().then((items: LibraryItem[]) => {
      const audios = items.filter((i) => i.category === 'audio')
      const sfxs = items.filter((i) => i.category === 'sfx')
      setBgmList(audios)
      setSfxList(sfxs)
      setBgmPath((prev) => {
        if (prev && (prev === 'none' || audios.some((a) => a.path === prev))) return prev
        const susp = audios.find((a) => a.name.includes('suspense')) ?? audios[0]
        return susp ? susp.path : 'none'
      })
    })
  }

  useEffect(() => {
    if (!props.open) return
    refreshBgm()
    window.chitro.settings.get().then((s: { elevenLabsKey?: string }) => {
      if (s.elevenLabsKey) setElevenKey(s.elevenLabsKey)
    })
    const unsub = window.chitro.library.onChanged(refreshBgm)
    return unsub
  }, [props.open])

  if (!props.open) return null

  const pickVoiceFile = async () => {
    const p = await window.chitro.media.pickAudio()
    if (p) setVoicePath(p)
  }

  const generateElevenVoice = async () => {
    if (!script.trim()) return
    setBusy(true)
    setError(null)
    try {
      const audioFile = await window.chitro.media.ttsElevenLabs({
        text: script.trim(),
        voiceId: elevenVoiceId.trim() || undefined,
        apiKey: elevenKey.trim() || undefined
      })
      setVoicePath(audioFile)
      showToast(lang === 'bn' ? 'ElevenLabs ভয়েস তৈরি হয়েছে!' : 'ElevenLabs voiceover generated!')
    } catch (e) {
      setError(String(e))
    } finally {
      setBusy(false)
    }
  }

  const buildStory = async (openExportAfter = false) => {
    if (!script.trim()) {
      setError(lang === 'bn' ? 'দয়া করে গল্পের স্ক্রিপ্ট লিখুন।' : 'Please enter a story script.')
      return
    }
    setBusy(true)
    setError(null)
    try {
      let voiceAsset: Asset | undefined
      let voicePeaks: number[] | undefined
      if (voicePath.trim()) {
        voiceAsset = await window.chitro.media.asset(voicePath.trim(), 'imported')
        voicePeaks = await window.chitro.media.peaks(voicePath.trim())
      }
      let bgmAsset: Asset | undefined
      if (bgmPath.trim() && bgmPath !== 'none') {
        bgmAsset = await window.chitro.media.asset(bgmPath.trim(), 'audio')
      }

      const sfxAssets: Asset[] = []
      for (const sItem of sfxList.slice(0, 20)) {
        try {
          const sa = await window.chitro.media.asset(sItem.path, 'sfx')
          if (sa) sfxAssets.push(sa)
        } catch { /* ignore */ }
      }

      const proj = buildAutoStoryProject({
        storyTitle: storyTitle.trim() || 'গল্প',
        authorName: authorName.trim(),
        badgeIcon,
        script,
        aspect,
        fps,
        voiceAsset,
        voicePeaks,
        bgmAsset,
        bgmVolume: 0.20,
        sfxAssets,
        atmosphere: atmosphere === 'auto' ? undefined : atmosphere,
        primaryCharacterId: primaryChar,
        secondaryCharacterId: secondaryChar,
        defaultEnvId: defaultEnv
      })

      setProject(proj, null, true)
      props.onClose()
      showToast(
        lang === 'bn'
          ? 'অটো স্টোরি ভিডিও টাইমলাইনে তৈরি হয়ে গেছে!'
          : 'Auto Story Video generated on timeline!'
      )
      if (openExportAfter) {
        setTimeout(() => setExportOpen(true), 120)
      }
    } catch (e) {
      setError(String(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="modal-back" onMouseDown={(e) => { if (!busy && e.target === e.currentTarget) props.onClose() }}>
      <div className="modal" style={{ width: 680, maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
        <div className="modal-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>
            {lang === 'bn'
              ? 'অটো স্টোরি ভিডিও মেকার (Voiceover + Script → সম্পূর্ণ ভিডিও)'
              : 'Auto Story Video Maker (Voiceover + Script → Complete Reel)'}
          </span>
          <span className="tag">সিঁড়ি / নানু / মুনি স্টাইল</span>
        </div>

        <div className="modal-body" style={{ overflowY: 'auto', flex: 1 }}>
          {/* Row 1: Story Title, Author, Badge Icon */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 140px', gap: 8 }}>
            <div>
              <div style={{ color: 'var(--text-2)', marginBottom: 4, fontSize: 11.5 }}>
                {lang === 'bn' ? 'গল্পের নাম (Top Badge)' : 'Story Title'}
              </div>
              <input className="input" value={storyTitle} onChange={(e) => setStoryTitle(e.target.value)} placeholder="সিঁড়ি / নানু / মুনি" />
            </div>
            <div>
              <div style={{ color: 'var(--text-2)', marginBottom: 4, fontSize: 11.5 }}>
                {lang === 'bn' ? 'লেখকের নাম' : 'Author Name'}
              </div>
              <input className="input" value={authorName} onChange={(e) => setAuthorName(e.target.value)} placeholder="ইশরাক আহমেদ" />
            </div>
            <div>
              <div style={{ color: 'var(--text-2)', marginBottom: 4, fontSize: 11.5 }}>
                {lang === 'bn' ? 'ব্যাজ আইকন' : 'Badge Icon'}
              </div>
              <select className="input" value={badgeIcon} onChange={(e) => setBadgeIcon(e.target.value as StoryChrome['badgeIcon'])}>
                <option value="stairs">সিঁড়ি (Stairs)</option>
                <option value="letter">চিঠি (Letter)</option>
                <option value="paw">বিড়াল (Paw)</option>
                <option value="moon">রাত (Moon)</option>
                <option value="book">বই (Book)</option>
              </select>
            </div>
          </div>

          {/* Row 2: Voiceover file picker + optional ElevenLabs */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
              <span style={{ color: 'var(--text-2)', fontSize: 11.5 }}>
                {lang === 'bn' ? 'তোমার ভয়েসওভার ফাইল (.wav / .mp3 / .m4a) — অটো লিপ-সিঙ্ক ও সাবটাইটেল টাইমিং হবে' : 'Your Voiceover Audio (.wav / .mp3) — drives lip-sync & subtitle timing'}
              </span>
              <button className="btn ghost" style={{ height: 22, fontSize: 11 }} onClick={() => setShowTts(!showTts)}>
                {showTts ? 'Hide ElevenLabs TTS' : 'ElevenLabs AI Voice'}
              </button>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <input
                className="input"
                value={voicePath}
                onChange={(e) => setVoicePath(e.target.value)}
                placeholder={lang === 'bn' ? 'ভয়েস ফাইল সিলেক্ট করো (না দিলে স্ক্রিপ্টের মাপে অটো টাইমিং হবে)…' : 'Select voiceover file (optional)…'}
              />
              <button className="btn" onClick={pickVoiceFile} disabled={busy}>
                {lang === 'bn' ? 'ভয়েস বাছুন…' : 'Browse Voice…'}
              </button>
            </div>

            {showTts && (
              <div style={{ marginTop: 8, padding: 8, border: '1px solid var(--border)', borderRadius: 6, background: 'var(--panel-2)', display: 'grid', gridTemplateColumns: '1fr 170px auto', gap: 6 }}>
                <input className="input" type="password" value={elevenKey} onChange={(e) => setElevenKey(e.target.value)} placeholder="ElevenLabs API Key (xi-...)" />
                <input className="input" value={elevenVoiceId} onChange={(e) => setElevenVoiceId(e.target.value)} placeholder="Voice ID" />
                <button className="btn" disabled={busy} onClick={generateElevenVoice}>Generate TTS</button>
              </div>
            )}
          </div>

          {/* Row 3: Character Cast & Environment */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
            <div>
              <div style={{ color: 'var(--text-2)', marginBottom: 4, fontSize: 11.5 }}>
                {lang === 'bn' ? 'প্রধান ক্যারেক্টার (ছেলে/মেয়ে)' : 'Main Character'}
              </div>
              <select className="input" value={primaryChar} onChange={(e) => setPrimaryChar(e.target.value)}>
                <option value="auto">{lang === 'bn' ? 'স্ক্রিপ্ট বুঝে অটো সিলেক্ট' : 'Auto from Script'}</option>
                {CHARACTER_RIGS.map((c) => (
                  <option key={c.id} value={c.id}>{lang === 'bn' ? c.nameBn : c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <div style={{ color: 'var(--text-2)', marginBottom: 4, fontSize: 11.5 }}>
                {lang === 'bn' ? 'সহ-ক্যারেক্টার (ঐচ্ছিক)' : 'Secondary Character'}
              </div>
              <select className="input" value={secondaryChar} onChange={(e) => setSecondaryChar(e.target.value)}>
                <option value="auto">{lang === 'bn' ? 'স্ক্রিপ্ট বুঝে অটো' : 'Auto'}</option>
                {CHARACTER_RIGS.map((c) => (
                  <option key={c.id} value={c.id}>{lang === 'bn' ? c.nameBn : c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <div style={{ color: 'var(--text-2)', marginBottom: 4, fontSize: 11.5 }}>
                {lang === 'bn' ? 'প্রধান এনভায়রনমেন্ট' : 'Main Environment'}
              </div>
              <select className="input" value={defaultEnv} onChange={(e) => setDefaultEnv(e.target.value)}>
                <option value="auto">{lang === 'bn' ? 'স্ক্রিপ্ট বুঝে অটো চেঞ্জ হবে' : 'Auto Scene Switching'}</option>
                {ENVIRONMENT_DEFS.map((env) => (
                  <option key={env.id} value={env.id}>{lang === 'bn' ? env.nameBn : env.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 4: Format, FPS, Atmosphere & Background Music */}
          <div style={{ display: 'grid', gridTemplateColumns: '150px 85px 125px 1fr', gap: 8 }}>
            <div>
              <div style={{ color: 'var(--text-2)', marginBottom: 4, fontSize: 11.5 }}>Format</div>
              <select className="input" value={aspect} onChange={(e) => setAspect(e.target.value as '9:16' | '16:9' | '1:1')}>
                <option value="9:16">9:16 Reel</option>
                <option value="16:9">16:9 YouTube</option>
                <option value="1:1">1:1 Square</option>
              </select>
            </div>
            <div>
              <div style={{ color: 'var(--text-2)', marginBottom: 4, fontSize: 11.5 }}>FPS</div>
              <select className="input" value={fps} onChange={(e) => setFps(Number(e.target.value))}>
                <option value={60}>60 fps</option>
                <option value={30}>30 fps</option>
              </select>
            </div>
            <div>
              <div style={{ color: 'var(--text-2)', marginBottom: 4, fontSize: 11.5 }}>
                {lang === 'bn' ? 'আবহাওয়া / কণা' : 'Weather FX'}
              </div>
              <select className="input" value={atmosphere} onChange={(e) => setAtmosphere(e.target.value as typeof atmosphere)}>
                <option value="auto">{lang === 'bn' ? 'অটো' : 'Auto'}</option>
                <option value="none">{lang === 'bn' ? 'বন্ধ' : 'None'}</option>
                <option value="rain">{lang === 'bn' ? 'বৃষ্টি' : 'Rain'}</option>
                <option value="fireflies">{lang === 'bn' ? 'জোনাকি' : 'Fireflies'}</option>
                <option value="dust">{lang === 'bn' ? 'ধূলিকণা' : 'Dust Motes'}</option>
                <option value="embers">{lang === 'bn' ? 'আগুনের ফুলকি' : 'Embers'}</option>
              </select>
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <span style={{ color: 'var(--text-2)', fontSize: 11.5 }}>
                  {lang === 'bn' ? 'ব্যাকগ্রাউন্ড মিউজিক (BGM)' : 'Background Music'}
                </span>
                <button
                  type="button"
                  className="btn ghost sm"
                  style={{ height: 20, padding: '0 6px', fontSize: 11 }}
                  onClick={() => window.chitro.library.openFolder('audio')}
                >
                  {lang === 'bn' ? 'Music ফোল্ডার' : 'Open Folder'}
                </button>
              </div>
              <select className="input" value={bgmPath} onChange={(e) => setBgmPath(e.target.value)}>
                <option value="none">{lang === 'bn' ? 'কোনো মিউজিক নয়' : 'None'}</option>
                {bgmList.map((b) => (
                  <option key={b.path} value={b.path}>{b.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 5: Story Script */}
          <div>
            <div style={{ color: 'var(--text-2)', marginBottom: 4, fontSize: 11.5 }}>
              {lang === 'bn'
                ? 'গল্পের স্ক্রিপ্ট (বাংলা বা English — এর থেকেই শট, ক্যারেক্টার এক্সপ্রেশন ও ক্যারাওকে সাবটাইটেল তৈরি হবে)'
                : 'Story Script (Bangla or English — drives shots, expressions & karaoke captions)'}
            </div>
            <textarea
              className="input"
              style={{ minHeight: 170, fontFamily: '"Hind Siliguri", "Inter", sans-serif', fontSize: 14 }}
              value={script}
              onChange={(e) => setScript(e.target.value)}
              placeholder="তোমার গল্পের স্ক্রিপ্ট এখানে পেস্ট করো..."
            />
          </div>

          {error && <div className="err">{error}</div>}
        </div>

        <div className="modal-foot">
          <button className="btn" disabled={busy} onClick={props.onClose}>
            {lang === 'bn' ? 'বন্ধ' : 'Close'}
          </button>
          <button className="btn" disabled={busy} onClick={() => buildStory(false)}>
            {busy
              ? (lang === 'bn' ? 'তৈরি হচ্ছে…' : 'Building…')
              : (lang === 'bn' ? 'টাইমলাইনে ভিডিও সাজান' : 'Generate on Timeline')}
          </button>
          <button className="btn primary" disabled={busy} onClick={() => buildStory(true)}>
            {lang === 'bn' ? 'তৈরি করে সরাসরি রেন্ডার (NVENC)' : 'Generate & Export MP4'}
          </button>
        </div>
      </div>
    </div>
  )
}
