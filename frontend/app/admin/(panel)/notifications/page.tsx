'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChannelLogo } from '@/components/admin/ChannelLogo';
import { Bell, Briefcase, CheckCircle2, Mail, MessageCircle, MessageSquare, Save, Send, Smartphone, XCircle, Info } from 'lucide-react';
import { adminApi } from '@/lib/api';
import { ErrorNote, Loading, PageHeader, useCan, L } from '@/components/admin/kit';

const EVENTS: Record<string, { label: string; when: string; icon: any; tone: string }> = {
  enquiry_new: { label: 'New enquiry', when: 'When someone sends the contact form', icon: MessageSquare, tone: 'bg-violet-50 text-violet-600' },
  application_new: { label: 'New job application', when: 'When a candidate applies for a job', icon: Briefcase, tone: 'bg-amber-50 text-amber-600' },
};
const pretty = (e: string) => e.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());

const CHANNELS = [['inApp', 'In-app bell', Bell], ['email', 'Email', Mail], ['whatsapp', 'WhatsApp', MessageCircle], ['push', 'Mobile app push', Smartphone]] as const;

const STATUS: Record<string, { label: string; cls: string; dot: string; hint: string }> = {
  SENT: { label: 'Sent', cls: 'bg-green-50 text-green-700', dot: 'bg-green-500', hint: 'Delivered through the channel' },
  FAILED: { label: 'Failed', cls: 'bg-red-50 text-red-600', dot: 'bg-red-500', hint: 'The channel returned an error' },
  LOGGED: { label: 'Logged only', cls: 'bg-gray-100 text-neutral-600', dot: 'bg-neutral-400', hint: 'Recorded here, but the channel is not set up so nothing was sent' },
};

export default function Notifications() {
  const can = useCan();
  const [settings, setSettings] = useState<any[] | null>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [feed, setFeed] = useState<any[]>([]);
  const [err, setErr] = useState('');
  const [saved, setSaved] = useState('');
  const [busy, setBusy] = useState('');
  const load = () => {
    adminApi('/admin/notification-settings').then(setSettings).catch((e) => setErr(e.message));
    adminApi('/admin/message-logs').then(setLogs).catch(() => {});
    adminApi('/admin/notifications').then((r) => setFeed(r.items)).catch(() => {});
  };
  useEffect(load, []);
  if (!settings) return err ? <ErrorNote msg={err} /> : <Loading />;
  const ro = !can('notifications', 'edit');
  const upd = (event: string, patch: any) => setSettings(settings.map((s) => (s.event === event ? { ...s, ...patch } : s)));
  async function save(s: any) {
    setBusy(s.event);
    try { await adminApi(`/admin/notification-settings/${s.event}`, { method: 'PUT', body: s }); setSaved(s.event); setTimeout(() => setSaved(''), 2000); } catch (e: any) { setErr(e.message); }
    setBusy('');
  }
  const count = (st: string) => logs.filter((l) => l.status === st).length;

  return (
    <div>
      <PageHeader title="Notifications" sub="Choose how you hear about each event on the website: the bell, email or WhatsApp. Every message is recorded in the log below." />
      <ErrorNote msg={err} />

      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        {([['SENT', CheckCircle2], ['LOGGED', Info], ['FAILED', XCircle]] as const).map(([k, Icon]) => (
          <div key={k} className="card flex items-center gap-3 p-4">
            <span className={`grid h-11 w-11 place-items-center rounded-xl ${STATUS[k].cls}`}><Icon size={20} /></span>
            <div><div className="text-2xl font-semibold leading-none">{count(k)}</div><div className="mt-1 text-xs text-muted">{STATUS[k].label} <span className="text-neutral-400">(latest 30+)</span></div></div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {settings.map((s) => {
          const ev = EVENTS[s.event] || { label: pretty(s.event), when: 'When this event happens', icon: Bell, tone: 'bg-gray-100 text-neutral-600' };
          const on = CHANNELS.filter(([k]) => s[k]).length;
          return (
            <div key={s.event} className="card flex flex-col p-5">
              <div className="flex items-start gap-3">
                <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${ev.tone}`}><ev.icon size={20} strokeWidth={1.8} /></span>
                <div className="min-w-0 flex-1"><div className="font-semibold">{ev.label}</div><div className="text-xs text-muted">{ev.when}</div></div>
                {saved === s.event && <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-xs font-bold text-green-700"><CheckCircle2 size={13} /> Saved</span>}
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {CHANNELS.map(([k, label]) => {
                  const active = !!s[k];
                  return (
                    <button key={k} type="button" disabled={ro} aria-pressed={active} onClick={() => upd(s.event, { [k]: !active })}
                      className={`group flex flex-col items-start gap-3 rounded-2xl border p-3.5 text-left transition disabled:cursor-not-allowed disabled:opacity-60 ${active ? 'border-slate-200 bg-white shadow-[0_6px_18px_-12px_rgba(15,23,42,.35)]' : 'border-dashed border-slate-200 bg-slate-50/60 hover:border-slate-300'}`}>
                      <span className="flex w-full items-start justify-between">
                        <ChannelLogo k={k} size={34} muted={!active} />
                        <span className={`relative mt-0.5 h-[18px] w-8 shrink-0 rounded-full transition ${active ? 'bg-emerald-500' : 'bg-slate-300'}`}>
                          <span className={`absolute top-[3px] h-3 w-3 rounded-full bg-white shadow transition-all ${active ? 'left-[17px]' : 'left-[3px]'}`} />
                        </span>
                      </span>
                      <span>
                        <span className={`block text-[13px] font-semibold ${active ? 'text-slate-900' : 'text-slate-500'}`}>{label}</span>
                        <span className={`block text-[11px] ${active ? 'text-emerald-600' : 'text-slate-400'}`}>{active ? 'Enabled' : 'Off'}</span>
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 space-y-3">
                {s.email && <div><L>Email recipients (comma separated; empty = company email)</L><input disabled={ro} className="input" placeholder="sales@company.com, owner@company.com" value={(s.emails || []).join(', ')} onChange={(e) => upd(s.event, { emails: e.target.value.split(',').map((x: string) => x.trim()).filter(Boolean) })} /></div>}
                {s.whatsapp && <div><L>WhatsApp numbers (with country code, comma separated)</L><input disabled={ro} className="input" placeholder="919876543210" value={(s.whatsappNumbers || []).join(', ')} onChange={(e) => upd(s.event, { whatsappNumbers: e.target.value.split(',').map((x: string) => x.trim()).filter(Boolean) })} /></div>}
                {!s.email && !s.whatsapp && <p className="rounded-lg bg-gray-50 px-3 py-2 text-xs text-muted">{on ? 'Only the in-app bell and app push can be on here. Turn on Email or WhatsApp to add recipients.' : 'Everything is off for this event. You will not be told when it happens.'}</p>}
              </div>

              {!ro && <button disabled={busy === s.event} className="btn-primary mt-4 inline-flex items-center justify-center gap-2 self-start rounded-lg px-5 py-2 text-sm font-semibold" onClick={() => save(s)}><Save size={14} />{busy === s.event ? 'Saving...' : 'Save'}</button>}
            </div>
          );
        })}
      </div>

      <div className="card mt-5 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-4">
          <div className="flex items-center gap-2 font-semibold"><Send size={16} className="text-neutral-400" /> Message log</div>
          <div className="flex flex-wrap gap-3 text-[11px] text-muted">{Object.entries(STATUS).map(([k, v]) => <span key={k} className="flex items-center gap-1" title={v.hint}><i className={`h-2 w-2 rounded-full ${v.dot}`} />{v.label}: {v.hint}</span>)}</div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px]">
            <thead className="border-b border-slate-900/[0.06]"><tr>{['When', 'Channel', 'To', 'Subject / text', 'Status'].map((h) => <th key={h} className="th">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-slate-900/[0.05] [&>tr]:transition-colors [&>tr:hover]:bg-slate-50/70">
              {logs.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-sm text-muted">No messages yet</td></tr>}
              {logs.slice(0, 30).map((l) => {
                const st = STATUS[l.status] || STATUS.LOGGED, d = new Date(l.createdAt);
                return (
                  <tr key={l.id} className="transition-colors hover:bg-gray-50">
                    <td className="td whitespace-nowrap"><div className="font-medium">{d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</div><div className="text-xs text-muted">{d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</div></td>
                    <td className="td"><span className="inline-flex items-center gap-2 text-xs font-semibold capitalize text-neutral-700"><ChannelLogo k={String(l.channel).toLowerCase()} size={20} />{String(l.channel).toLowerCase()}</span></td>
                    <td className="td text-sm">{l.recipient}</td>
                    <td className="td max-w-sm"><div className="truncate text-sm" title={l.subject || l.body}>{l.subject || l.body}</div></td>
                    <td className="td"><span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${st.cls}`}><i className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />{st.label}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      <div className="mt-4 text-xs text-muted">Recent in-app items: {feed.length}. <Link href="/admin" className="text-brand">Open the bell in the header to see them.</Link></div>
    </div>
  );
}
