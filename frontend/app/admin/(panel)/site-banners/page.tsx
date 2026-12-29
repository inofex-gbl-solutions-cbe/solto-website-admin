'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Crop, Film, GripVertical, ImageIcon, Images, Sparkles, Pencil, Plus, Trash2, UploadCloud, X } from 'lucide-react';
import { adminApi, img, upload } from '@/lib/api';
import { askCrop, askCropUrl, canCropUrl } from '@/lib/crop';
import { toast } from '@/lib/toast';
import { Empty, ErrorNote, L, Loading, Modal, PageHeader, Pill, Toggle, WhereShown, useCan, useConfirm } from '@/components/admin/kit';

/** Hero slide on the engineering website (eng-website). */
type SB = {
  id: number; mediaType: 'image' | 'video'; media: string; mobileMedia?: string | null; poster?: string | null;
  heading?: string | null; subHeading?: string | null; buttonText?: string | null; buttonLink?: string | null; sortOrder: number; active: boolean;
};
const PATH = '/admin/site-banners';
/** What the home page hero shows: the default video, the banners below, or the cinematic photo-and-word hero. */
type Mode = 'video' | 'banners' | 'cinematic';
/** Hero settings (empty files = the website's built-in ones). */
type HeroMode = {
  mode?: Mode; useDefaultVideo: boolean; video?: string | null; mobileVideo?: string | null; poster?: string | null;
  cinematicImage?: string | null; cinematicWord?: string | null;
};
const MODES: { id: Mode; title: string; text: string; icon: typeof Film }[] = [
  { id: 'video', title: 'Video animation', text: 'A full-screen video plays behind the heading, with a see-through header.', icon: Film },
  { id: 'banners', title: 'Banners', text: 'Your images and videos below play one after another, with a solid header.', icon: Images },
  { id: 'cinematic', title: 'Cinematic', text: 'A product photo drives in and settles in front of a giant word, then the page opens around it.', icon: Sparkles },
];
const VIDEO_MAX_MB = 50;
/** The engineering website, for previewing its built-in hero video (eng-website: public/img/hero.mp4). */
const ENG_SITE = (process.env.NEXT_PUBLIC_ENG_WEBSITE_URL || 'https://igs-cbe-demo-web.vercel.app').replace(/\/+$/, '');
const BUILTIN_VIDEO = `${ENG_SITE}/img/hero.mp4`;
const BUILTIN_CINEMATIC = `${ENG_SITE}/img/cinematic-machine.webp`;

async function uploadVideo(file: File): Promise<string> {
  if (file.size > VIDEO_MAX_MB * 1024 * 1024) throw new Error(`Video is larger than ${VIDEO_MAX_MB} MB. Please compress it and try again.`);
  const f = new FormData(); f.append('file', file);
  return (await adminApi<{ url: string }>('/admin/upload-video', { form: f })).url;
}

/**
 * Shrinks a photo in the browser before upload (longest side 2560 px, WebP/JPEG ~85%), so large camera or AI-generated
 * images (often 8-15 MB PNGs) fit the 5 MB limit and load fast on the website. GIFs and already-small files are left alone.
 */
async function shrinkImage(file: File): Promise<File> {
  if (!file.type.startsWith('image/') || file.type === 'image/gif' || file.size < 900 * 1024) return file;
  const MAX = 2560;
  const bmp = await createImageBitmap(file).catch(() => null);
  if (!bmp) return file;
  const k = Math.min(1, MAX / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close();
  const toBlob = (type: string, q: number) => new Promise<Blob | null>((res) => c.toBlob(res, type, q));
  let blob = await toBlob('image/webp', 0.85);
  let ext = 'webp';
  if (!blob || blob.type !== 'image/webp') { blob = await toBlob('image/jpeg', 0.85); ext = 'jpg'; }
  for (let q = 0.75; blob && blob.size > 4.8 * 1024 * 1024 && q >= 0.45; q -= 0.15) blob = await toBlob(ext === 'webp' ? 'image/webp' : 'image/jpeg', q);
  if (!blob || blob.size >= file.size) return file;
  return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.' + ext, { type: blob.type });
}
async function uploadImage(file: File): Promise<string> {
  const f = await shrinkImage(file);
  if (f.size > 5 * 1024 * 1024) throw new Error('Image is larger than 5 MB even after compressing. Please use a smaller image.');
  return upload(f);
}
const uploadAny = (file: File) => (file.type.startsWith('video/') ? uploadVideo(file) : uploadImage(file));

/** Small preview: the image, or the video muted and looping. */
function Media({ type, src, poster, className = '' }: { type: 'image' | 'video'; src?: string | null; poster?: string | null; className?: string }) {
  if (!src) return <div className={`grid place-items-center bg-gray-100 text-muted ${className}`}><ImageIcon size={20} /></div>;
  return type === 'video'
    ? <video src={img(src)} poster={poster ? img(poster) : undefined} muted loop autoPlay playsInline className={`bg-black object-cover ${className}`} />
    : <img src={img(src)} alt="" className={`object-cover ${className}`} />;
}

/** Upload box for one image or video. */
function MediaInput({ label, help, kind, value, onChange, poster, onMany, fallback }: {
  label: string; help?: string; kind: 'image' | 'video'; value?: string | null; onChange: (v: string) => void; poster?: string | null;
  /** Shown (marked "Built-in") when nothing is uploaded: what the website uses today. Upload replaces it. */
  fallback?: string;
  /** When set, several files can be picked at once; they are handed over here instead of being uploaded into this box. */
  onMany?: (files: File[]) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  async function pick(list: FileList | null) {
    const files = Array.from(list || []);
    if (!files.length) return;
    if (files.length > 1 && onMany) { onMany(files); return; }
    setErr('');
    const file = kind === 'image' ? await askCrop(files[0]) : files[0];
    if (!file) return;
    setBusy(true);
    try { onChange(kind === 'video' ? await uploadVideo(file) : await uploadImage(file)); }
    catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  }
  async function adjust() {
    setBusy(true); setErr('');
    try { const file = await askCropUrl(value!); if (file) onChange(await uploadImage(file)); }
    catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  }
  return (
    <div>
      <L>{label}</L>
      {value ? (
        <div className="relative w-full max-w-sm overflow-hidden rounded-xl border border-line">
          <Media type={kind} src={value} poster={poster} className="aspect-video w-full" />
          <button type="button" onClick={() => onChange('')} aria-label="Remove" className="absolute right-2 top-2 rounded-full bg-black/60 p-1 text-white hover:bg-black/80"><X size={14} /></button>
          {kind === 'image' && canCropUrl(value) && (
            <button type="button" disabled={busy} onClick={adjust} className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-lg bg-white/90 px-2.5 py-1 text-xs font-semibold text-ink shadow hover:bg-white disabled:opacity-70"><Crop size={14} /> {busy ? 'Please wait…' : 'Adjust'}</button>
          )}
        </div>
      ) : fallback ? (
        <div className="relative w-full max-w-sm overflow-hidden rounded-xl border border-line">
          {kind === 'video'
            ? <video src={fallback} muted loop autoPlay playsInline className="aspect-video w-full bg-black object-cover" />
            : <img src={fallback} alt="" className="aspect-video w-full object-cover" />}
          <span className="absolute left-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-[11px] font-semibold text-white">Built-in · playing now</span>
          <label className={`absolute bottom-2 right-2 inline-flex cursor-pointer items-center gap-1 rounded-lg bg-white/90 px-2.5 py-1 text-xs font-semibold text-ink shadow hover:bg-white ${busy ? 'pointer-events-none opacity-70' : ''}`}>
            {busy ? <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-brand border-t-transparent" /> : <UploadCloud size={14} />}
            {busy ? 'Uploading…' : 'Replace'}
            <input type="file" hidden accept={kind === 'video' ? 'video/mp4,video/webm,video/quicktime' : 'image/png,image/jpeg,image/webp,image/gif'} onChange={(e) => { pick(e.target.files); e.target.value = ''; }} />
          </label>
        </div>
      ) : (
        <label className={`flex aspect-video w-full max-w-sm cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-line text-sm text-muted transition hover:border-brand hover:text-brand ${busy ? 'pointer-events-none opacity-70' : ''}`}>
          {busy ? <span className="h-6 w-6 animate-spin rounded-full border-2 border-brand border-t-transparent" /> : <UploadCloud size={24} />}
          <span className="px-3 text-center font-medium">{busy ? 'Uploading…' : kind === 'video' ? `Choose ${onMany ? 'videos' : 'a video'} (MP4 / WebM, up to ${VIDEO_MAX_MB} MB)` : `Choose ${onMany ? 'images' : 'an image'} (JPG / PNG / WebP)`}</span>
          {onMany && !busy && <span className="text-xs">You can select several at once: each becomes its own banner</span>}
          <input type="file" hidden multiple={!!onMany} accept={kind === 'video' ? 'video/mp4,video/webm,video/quicktime' : 'image/png,image/jpeg,image/webp,image/gif'} onChange={(e) => { pick(e.target.files); e.target.value = ''; }} />
        </label>
      )}
      {help && <p className="mt-1 text-xs text-muted">{help}</p>}
      {err && <p className="mt-1 text-xs text-red-600">{err}</p>}
    </div>
  );
}

function Editor({ row, nextOrder, onClose, onSaved }: { row: Partial<SB> | null; nextOrder: number; onClose: () => void; onSaved: () => void }) {
  const [f, setF] = useState<Partial<SB>>(() => row?.id ? { ...row } : { mediaType: 'image', active: true, sortOrder: nextOrder });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const upd = (p: Partial<SB>) => setF((c) => ({ ...c, ...p }));
  const type = f.mediaType || 'image';
  const [bulk, setBulk] = useState<{ done: number; total: number; failed: string[] } | null>(null);

  /** Several files picked: upload each one and add it as its own banner, in the order picked, after the existing ones. */
  async function addMany(files: File[]) {
    setErr(''); setBulk({ done: 0, total: files.length, failed: [] });
    const failed: string[] = [];
    for (let k = 0; k < files.length; k++) {
      const file = files[k];
      try {
        const media = await uploadAny(file);
        await adminApi(PATH, { body: {
          mediaType: file.type.startsWith('video/') ? 'video' : 'image', media, heading: f.heading || '', subHeading: f.subHeading || '',
          buttonText: f.buttonText || '', buttonLink: f.buttonLink || '', sortOrder: nextOrder + k, active: f.active !== false,
        } });
      } catch (e: any) { failed.push(`${file.name}: ${e.message}`); }
      setBulk({ done: k + 1, total: files.length, failed: [...failed] });
    }
    if (!failed.length) onSaved();
  }

  async function save() {
    if (!f.media) { setErr(type === 'video' ? 'Upload the video first.' : 'Upload the image first.'); return; }
    setBusy(true); setErr('');
    const body = {
      mediaType: type, media: f.media, mobileMedia: f.mobileMedia || '', poster: type === 'video' ? f.poster || '' : '',
      heading: f.heading || '', subHeading: f.subHeading || '', buttonText: f.buttonText || '', buttonLink: f.buttonLink || '',
      sortOrder: f.sortOrder ?? nextOrder, active: f.active !== false,
    };
    try {
      if (f.id) await adminApi(`${PATH}/${f.id}`, { method: 'PUT', body });
      else await adminApi(PATH, { body });
      onSaved();
    } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  }

  return (
    <Modal title={f.id ? 'Edit website banner' : 'Add website banner'} onClose={onClose} wide>
      <div className="space-y-5">
        <div>
          <L>Banner type</L>
          <div className="inline-flex rounded-xl border border-line bg-gray-50 p-1">
            {([['image', 'Image', ImageIcon], ['video', 'Video', Film]] as const).map(([k, label, Icon]) => (
              <button key={k} type="button" onClick={() => k !== type && upd({ mediaType: k, media: '', mobileMedia: '', poster: '' })}
                className={`flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-sm font-medium transition ${type === k ? 'bg-white text-brand shadow-sm' : 'text-muted hover:text-ink'}`}>
                <Icon size={15} /> {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <MediaInput label={type === 'video' ? 'Video (laptop / desktop)' : 'Image (laptop / desktop)'} kind={type} value={f.media} poster={f.poster} onChange={(v) => upd({ media: v })} onMany={f.id ? undefined : addMany}
            help={type === 'video' ? 'Plays muted and on loop. Landscape 1920 × 1080, under 20 MB loads fastest.' : 'Wide landscape, about 1920 × 1080 px.'} />
          <MediaInput label="Phone version (optional)" kind={type} value={f.mobileMedia} poster={f.poster} onChange={(v) => upd({ mobileMedia: v })}
            help="Shown on phones. Leave empty to use the main one." />
          {type === 'video' && (
            <MediaInput label="Cover image (optional)" kind="image" value={f.poster} onChange={(v) => upd({ poster: v })}
              help="Shown while the video is loading, and on phones that block autoplay." />
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><L>Heading (optional)</L><input className="input" value={f.heading || ''} onChange={(e) => upd({ heading: e.target.value })} placeholder="Machines that work as hard as you do." /></div>
          <div className="sm:col-span-2"><L>Sub-heading (optional)</L><input className="input" value={f.subHeading || ''} onChange={(e) => upd({ subHeading: e.target.value })} placeholder="Weeders | Milking Machines | Milk Coolers | Construction" /></div>
          <div><L>Button text (optional)</L><input className="input" value={f.buttonText || ''} onChange={(e) => upd({ buttonText: e.target.value })} placeholder="View Products" /></div>
          <div><L>Button link</L><input className="input" value={f.buttonLink || ''} onChange={(e) => upd({ buttonLink: e.target.value })} placeholder="/product or https://…" /></div>
          <div className="flex items-center gap-3 sm:col-span-2"><Toggle checked={f.active !== false} onChange={(v) => upd({ active: v })} /><span className="text-sm">Show on the website</span></div>
        </div>
        <p className="text-xs text-muted">Leave the heading empty if the image already has its text on it. If the image has its own button drawn on it, leave Button text empty and fill in Button link: the whole banner then opens that link when clicked.</p>

        {bulk && (
          <div className="rounded-xl border border-line bg-gray-50 p-3 text-sm">
            <div className="mb-2 flex justify-between font-medium"><span>{bulk.done < bulk.total ? 'Uploading banners…' : 'Finished'}</span><span>{bulk.done} / {bulk.total}</span></div>
            <div className="h-2 overflow-hidden rounded-full bg-gray-200"><div className="h-full rounded-full bg-brand transition-all" style={{ width: `${(bulk.done / bulk.total) * 100}%` }} /></div>
            {bulk.failed.length > 0 && <ul className="mt-2 list-disc pl-5 text-xs text-red-600">{bulk.failed.map((m) => <li key={m}>{m}</li>)}</ul>}
            {bulk.done === bulk.total && bulk.failed.length > 0 && <button className="btn-outline btn-sm mt-2" onClick={onSaved}>Close and see the added banners</button>}
          </div>
        )}
        <ErrorNote msg={err} />
        <div className="flex justify-end gap-2 border-t border-line pt-4">
          <button className="btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={save} disabled={busy || !!bulk}>{busy ? 'Saving…' : f.id ? 'Save changes' : 'Add banner'}</button>
        </div>
      </div>
    </Modal>
  );
}

export default function Page() {
  const can = useCan();
  const confirm = useConfirm();
  const [rows, setRows] = useState<SB[] | null>(null);
  const [err, setErr] = useState('');
  const [edit, setEdit] = useState<Partial<SB> | null | undefined>(undefined);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const drag = useRef<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const canEdit = can('banners', 'edit');
  // Hero settings are edited as a draft: picking a box, swapping a file or typing the word changes only this page.
  // The website keeps the saved version (hero) until Save changes is pressed.
  const [hero, setHero] = useState<HeroMode | null>(null);
  const [draft, setDraft] = useState<HeroMode | null>(null);
  const [modeBusy, setModeBusy] = useState(false);
  const modeOf = (h: HeroMode | null): Mode | null => (h ? (h.mode || (h.useDefaultVideo ? 'video' : 'banners')) : null);
  const liveMode = modeOf(hero);   // what the website shows now
  const mode = modeOf(draft);      // what is picked on this page
  const useVideo = liveMode === null ? null : liveMode !== 'banners';
  useEffect(() => {
    adminApi<HeroMode>(`${PATH}/hero-mode`).then((m) => m || { useDefaultVideo: false }).catch(() => ({ useDefaultVideo: false }))
      .then((m) => { setHero(m); setDraft(m); });
  }, []);
  const editHero = (patch: Partial<HeroMode>) => setDraft((d) => ({ ...(d || { useDefaultVideo: false }), ...patch }));
  const setMode = (m: Mode) => editHero({ mode: m, useDefaultVideo: m === 'video' });
  const HERO_FIELDS = ['video', 'mobileVideo', 'poster', 'cinematicImage', 'cinematicWord'] as const;
  const heroDirty = !!hero && !!draft && (liveMode !== mode || HERO_FIELDS.some((k) => (hero[k] || '').trim() !== (draft[k] || '').trim()));
  /** Publishes the whole draft (mode and files) in one go. */
  async function saveHero() {
    if (!draft || !mode) return;
    setModeBusy(true);
    try {
      const body: any = { mode, useDefaultVideo: mode === 'video' };
      for (const k of HERO_FIELDS) body[k] = (draft[k] || '').trim();
      const saved = await adminApi<HeroMode>(`${PATH}/hero-mode`, { method: 'PUT', body });
      setHero(saved); setDraft(saved);
    } catch { /* error toast shown by the API client; the draft stays so nothing is lost */ } finally { setModeBusy(false); }
  }
  // warn before leaving the page with unsaved hero changes
  useEffect(() => {
    if (!heroDirty) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [heroDirty]);
  const canPublish = can('banners', 'publish');

  const load = useCallback(async () => {
    try { setRows((await adminApi<{ items: SB[] }>(`${PATH}?size=100`)).items); setErr(''); setDirty(false); }
    catch (e: any) { setErr(e.message); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const move = (from: number, to: number) => {
    if (!rows || from === to || to < 0 || to >= rows.length) return;
    const next = [...rows]; const [it] = next.splice(from, 1); next.splice(to, 0, it);
    setRows(next); setDirty(true);
  };
  async function saveOrder() {
    if (!rows) return;
    setSaving(true);
    try { setRows(await adminApi<SB[]>(`${PATH}/reorder`, { body: { ids: rows.map((r) => r.id) } })); setDirty(false); }
    catch { /* error toast shown by the API client */ } finally { setSaving(false); }
  }
  async function toggle(r: SB, v: boolean) {
    setRows((c) => c?.map((x) => (x.id === r.id ? { ...x, active: v } : x)) || c);
    try { await adminApi(`${PATH}/${r.id}/toggle`, { method: 'PATCH', body: { field: 'active', value: v } }); }
    catch { load(); }
  }
  async function remove(r: SB) {
    if (!confirm(`Delete this ${r.mediaType}${r.heading ? ` "${r.heading}"` : ''}? It will disappear from the website.`)) return;
    try { await adminApi(`${PATH}/${r.id}`, { method: 'DELETE' }); load(); } catch {}
  }

  const live = rows?.filter((r) => r.active).length || 0;
  return (
    <div>
      <PageHeader title="Website banners" sub="Images and videos shown at the top of the company website's home page, in this order.">
        {dirty && <button className="btn-outline" onClick={load} disabled={saving}>Undo</button>}
        {dirty && <button className="btn-primary" onClick={saveOrder} disabled={saving}>{saving ? 'Saving…' : 'Save order'}</button>}
        {can('banners', 'create') && !dirty && <button className="btn-primary" onClick={() => setEdit(null)}><Plus size={16} /> Add banner</button>}
      </PageHeader>
      <WhereShown page="Company website" section="Home page hero slider" url="/" slot={0}
        note="Slides play one after another in the order below. Drag a row (or use the arrows) to change the order, then press Save order. Videos play muted and on loop." />
      <ErrorNote msg={err} />

      <div className="card mb-4 p-4">
        <div className="mb-3 font-medium">Home page hero</div>
        <div className="grid gap-3 md:grid-cols-3" role="radiogroup" aria-label="Home page hero">
          {MODES.map(({ id, title, text, icon: Icon }) => {
            const on = mode === id;
            const isLive = liveMode === id;
            return (
              <button key={id} type="button" role="radio" aria-checked={on} disabled={mode === null || modeBusy || !canPublish}
                onClick={() => !on && setMode(id)}
                className={`flex items-start gap-3 rounded-xl border p-3 text-left transition disabled:cursor-not-allowed ${on ? 'border-brand bg-brand-soft ring-2 ring-brand' : 'border-line hover:border-brand'}`}>
                <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${on ? 'bg-brand text-white' : 'bg-brand-soft text-brand'}`}><Icon size={18} /></span>
                <span className="min-w-0">
                  <span className="flex items-center gap-2 font-medium">{title}{isLive && <Pill tone="green">Live</Pill>}{on && !isLive && <Pill tone="amber">Selected, not saved</Pill>}</span>
                  <span className="mt-0.5 block text-sm text-muted">{text}</span>
                </span>
              </button>
            );
          })}
        </div>

        {draft && canPublish && mode === 'video' && (
          <div className="mt-4 grid gap-4 border-t border-line pt-4 md:grid-cols-3">
            <MediaInput label="Default video" kind="video" value={draft.video} poster={draft.poster} fallback={BUILTIN_VIDEO}
              onChange={(v) => editHero({ video: v })}
              help={draft.video ? 'Your video. Remove it (×) to go back to the built-in one.' : 'The website’s built-in video. Press Replace to upload your own.'} />
            <MediaInput label="Phone video (optional)" kind="video" value={draft.mobileVideo} poster={draft.poster}
              onChange={(v) => editHero({ mobileVideo: v })}
              help="A portrait version for phones. Leave empty to use the default video." />
            <MediaInput label="Cover image (optional)" kind="image" value={draft.poster}
              onChange={(v) => editHero({ poster: v })}
              help="Shown while the video loads." />
          </div>
        )}

        {draft && canPublish && mode === 'cinematic' && (
          <div className="mt-4 grid gap-4 border-t border-line pt-4 md:grid-cols-3">
            <MediaInput label="Product photo" kind="image" value={draft.cinematicImage} fallback={BUILTIN_CINEMATIC}
              onChange={(v) => editHero({ cinematicImage: v })}
              help="A cut-out photo on a plain white background (PNG or JPG, landscape). The white melts into the page; dark parts appear in front of the word." />
            <div className="md:col-span-2">
              <L>Giant word behind the photo</L>
              <input className="input" maxLength={16} value={draft.cinematicWord || ''} placeholder="Your company name"
                onChange={(e) => editHero({ cinematicWord: e.target.value })} />
              <p className="mt-1.5 text-sm text-muted">Short works best (up to 16 letters). Empty uses the first word of the company name. The heading, text and highlights come from Website content &gt; Company profile.</p>
            </div>
          </div>
        )}

        {mode === 'banners' && <p className="mt-3 text-sm text-muted">The banners below {liveMode === 'banners' ? 'are showing' : 'will show once you save'}. With none switched on, the website falls back to the default video.</p>}

        {canPublish && heroDirty && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
            <p className="text-sm text-amber-900"><b>Unsaved changes.</b> The website keeps showing the saved version until you press Save changes.</p>
            <div className="flex gap-2">
              <button type="button" className="btn-outline" onClick={() => setDraft(hero)} disabled={modeBusy}>Discard</button>
              <button type="button" className="btn-primary" onClick={saveHero} disabled={modeBusy}>{modeBusy ? 'Saving…' : 'Save changes'}</button>
            </div>
          </div>
        )}
      </div>

      {!rows ? <Loading /> : rows.length === 0 ? (
        <div className="card"><Empty text="No website banners yet. Add an image or a video to show it on the company website." /></div>
      ) : (
        <>
          <p className="mb-2 text-sm text-muted">{useVideo ? `${live} of ${rows.length} switched on (not showing: the hero is set to ${mode === 'cinematic' ? 'Cinematic' : 'Video animation'})` : `${live} of ${rows.length} showing on the website`}{dirty && <span className="ml-2 font-medium text-brand">· Order changed, press Save order</span>}</p>
          <ol className="space-y-2.5">
            {rows.map((r, i) => (
              <li key={r.id}
                draggable={canEdit}
                onDragStart={(e) => { drag.current = i; e.dataTransfer.effectAllowed = 'move'; }}
                onDragOver={(e) => { if (drag.current === null) return; e.preventDefault(); setOver(i); }}
                onDragLeave={() => setOver((o) => (o === i ? null : o))}
                onDrop={(e) => { e.preventDefault(); if (drag.current !== null) move(drag.current, i); drag.current = null; setOver(null); }}
                onDragEnd={() => { drag.current = null; setOver(null); }}
                className={`card flex items-center gap-3 p-2.5 transition sm:gap-4 sm:p-3 ${over === i ? 'ring-2 ring-brand' : ''} ${r.active ? '' : 'opacity-60'}`}>
                {canEdit && <GripVertical size={18} className="hidden shrink-0 cursor-grab text-muted sm:block" aria-hidden />}
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-soft text-sm font-bold text-brand">{i + 1}</span>
                <div className="relative h-16 w-28 shrink-0 overflow-hidden rounded-lg border border-line sm:h-20 sm:w-36">
                  <Media type={r.mediaType} src={r.media} poster={r.poster} className="h-full w-full" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Pill tone={r.mediaType === 'video' ? 'blue' : 'gray'}>{r.mediaType === 'video' ? 'Video' : 'Image'}</Pill>
                    {r.mobileMedia && <Pill>Phone version</Pill>}
                    {!r.active && <Pill tone="amber">Hidden</Pill>}
                  </div>
                  <div className="mt-1 truncate font-medium">{r.heading || <span className="text-muted">No heading</span>}</div>
                  {r.subHeading && <div className="truncate text-sm text-muted">{r.subHeading}</div>}
                </div>
                {canEdit && (
                  <div className="flex shrink-0 flex-col">
                    <button className="rounded p-1 text-muted hover:bg-gray-100 hover:text-ink disabled:opacity-30" disabled={i === 0} onClick={() => move(i, i - 1)} aria-label="Move up"><ArrowUp size={16} /></button>
                    <button className="rounded p-1 text-muted hover:bg-gray-100 hover:text-ink disabled:opacity-30" disabled={i === rows.length - 1} onClick={() => move(i, i + 1)} aria-label="Move down"><ArrowDown size={16} /></button>
                  </div>
                )}
                {can('banners', 'publish') && <Toggle checked={r.active} onChange={(v) => toggle(r, v)} disabled={dirty} />}
                <div className="flex shrink-0 items-center">
                  {canEdit && <button className="rounded-md p-2 text-muted hover:bg-gray-100 hover:text-ink" onClick={() => setEdit(r)} aria-label="Edit" disabled={dirty}><Pencil size={16} /></button>}
                  {can('banners', 'delete') && <button className="rounded-md p-2 text-muted hover:bg-red-50 hover:text-red-600" onClick={() => remove(r)} aria-label="Delete" disabled={dirty}><Trash2 size={16} /></button>}
                </div>
              </li>
            ))}
          </ol>
        </>
      )}

      {edit !== undefined && (
        <Editor row={edit} nextOrder={(rows?.reduce((m, r) => Math.max(m, r.sortOrder || 0), 0) || 0) + 1}
          onClose={() => setEdit(undefined)} onSaved={() => { setEdit(undefined); load(); }} />
      )}
    </div>
  );
}
