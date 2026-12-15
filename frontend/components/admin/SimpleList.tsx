'use client';
import { useState } from 'react';
import DateRangeFilter, { presetRange } from './DateRangeFilter';
import { DownloadBtn, Empty, ErrorNote, Loading, PageHeader, Pager, SearchBox, Table, Tabs, useCan, useList } from './kit';

/** Read-only paged list with optional search, status tabs and CSV export. */
export default function SimpleList({ title, sub, path, head, row, tabs, tabKey = 'status', search, exportPath, module, extra, initial, banner, dated = true }: {
  title: string; sub?: string; path: string; head: string[]; row: (r: any, reload: () => void) => React.ReactNode; tabs?: [string, string][]; tabKey?: string;
  search?: boolean; exportPath?: string; module?: string; extra?: React.ReactNode; initial?: Record<string, any>; banner?: React.ReactNode;
  /** Show the date-range box (filters by created date). On by default. */ dated?: boolean;
}) {
  const can = useCan();
  const list = useList(path, { ...(tabs ? { [tabKey]: '' } : {}), ...(initial || {}) });
  const d = list.data;
  const [range, setRange] = useState(() => presetRange('all'));
  return (
    <div>
      <PageHeader title={title} sub={sub}>
        {search && <SearchBox value={list.params.q || ''} onChange={(q) => list.set({ q })} />}
        {dated && <DateRangeFilter allowAll value={range} onChange={(r) => { setRange(r); list.set({ from: r.from, to: r.to }); }} />}
        {tabs && <Tabs tabs={tabs} value={list.params[tabKey] || ''} onChange={(v) => list.set({ [tabKey]: v })} />}
        {exportPath && (!module || can(module, 'export')) && <DownloadBtn path={exportPath} name={`${title.toLowerCase().replace(/\s+/g, '-')}.csv`} />}
        {extra}
      </PageHeader>
      {banner}
      <ErrorNote msg={list.err} />
      <div className="card">
        {!d ? <Loading /> : d.items.length === 0 ? <Empty /> : (
          <>
            <Table head={head}>{d.items.map((r: any) => row(r, list.load))}</Table>
            <Pager page={d.page} size={d.size} total={d.total} onPage={list.setPage} />
          </>
        )}
      </div>
    </div>
  );
}
