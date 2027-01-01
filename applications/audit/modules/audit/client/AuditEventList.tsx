"use client";
import { Fragment, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Badge, Breadcrumbs, Button, DataTable, DatePicker, DropdownMenu, Input, Typeahead, ValidationAlert, type DataTableColumn } from '@voyzu/components';
import { DetailBackButton } from '@voyzu/ui-surface/back-button';
import type { ErrorResponseBaseDto } from '@voyzu/toolkit/errors/schemas';
import type { AuditEventDto, AuditListDto, AuditQueryDto } from '../audit.contracts';
import { getAuditActionColor } from './colors';
import styles from './audit-event-list.module.css';
import layout from '@voyzu/layout/css-modules/list.layout.module.css';
import listStyles from '@voyzu/layout/css-modules/list.module.css';
import typography from '@voyzu/style/typography.module.css';

const columns: DataTableColumn<AuditEventDto>[] = [
 {key:'code',label:'Code',width:130},
 {key:'appName',label:'Application',width:180},
 {key:'creationDate',label:'Timestamp',width:190,render:e=>new Date(e.creationDate).toLocaleString()},
 {key:'entityName',label:'Entity Name',width:140}, {key:'entityCode',label:'Entity Code',width:150},
 {key:'entityId',label:'Entity ID',width:120},
 {key:'action',label:'Action',width:100,render:e=><Badge variant="soft" size="small" color={getAuditActionColor(e.action)}>{e.action}</Badge>},
 {key:'actorType',label:'Actor Type',width:100},
 {key:'userName',label:'User',width:180,render:e=><>{e.userName??e.userId??'System'} {e.userCode&&<Badge variant="soft" size="x-small" color="neutral">{e.userCode}</Badge>}</>},
];
const queryFields=['appName','entityName','entityCode','entityId','mutationId','userId','dateFrom','dateTo','search'] as const;
const datePresets = [
 {value:'this-month',label:'Month to date'},
 {value:'last-month',label:'Previous month'},
 {value:'previous-2-complete-months',label:'Previous 2 full months'},
 {value:'previous-3-complete-months',label:'Previous 3 full months'},
 {value:'previous-6-complete-months',label:'Previous 6 full months'},
 {value:'previous-90-days',label:'Previous 90 days'},
] as const;
function toIso(date: Date): string {
 return date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0');
}
function rangeForPreset(value: typeof datePresets[number]['value']): Pick<AuditQueryDto,'dateFrom'|'dateTo'> {
 const today=new Date(),year=today.getFullYear(),month=today.getMonth();
 if(value==='this-month')return {dateFrom:toIso(new Date(year,month,1)),dateTo:toIso(today)};
 if(value==='previous-90-days')return {dateFrom:toIso(new Date(year,month,today.getDate()-90)),dateTo:toIso(today)};
 const months=value==='last-month'?1:Number(value.split('-')[1]);
 return {dateFrom:toIso(new Date(year,month-months,1)),dateTo:toIso(new Date(year,month,0))};
}
function dateRangeLabel(query: AuditQueryDto): string {
 if(!query.dateFrom&&!query.dateTo)return 'All dates';
 return datePresets.find(preset=>{
  const range=rangeForPreset(preset.value);
  return range.dateFrom===query.dateFrom&&range.dateTo===query.dateTo;
 })?.label??'Custom';
}
const chipFields = [
 ['appName','Application'],['entityName','Entity Name'],['entityCode','Entity Code'],['entityId','Entity ID'],
 ['mutationId','Mutation ID'],['userId','User'],['search','Search'],
] as const;
function queryString(query: AuditQueryDto) {
 const result=new URLSearchParams();
 for(const [key,value] of Object.entries(query))if(value)result.set(key,value);
 return result.toString();
}
export function AuditEventList({ applicationNames }: { applicationNames: string[] }) {
 const router=useRouter(),searchParams=useSearchParams();
 const [filters,setFilters]=useState<AuditQueryDto>(()=>Object.fromEntries(queryFields.flatMap(key=>searchParams.get(key)?[[key,searchParams.get(key)!]]:[])));
 const [query,setQuery]=useState(filters), [page,setPage]=useState(1), [cursors,setCursors]=useState<string[]>(['']);
 const [data,setData]=useState<AuditListDto>({items:[],nextCursor:null,totalMatching:0});
 const [selected,setSelected]=useState<Set<AuditEventDto['id']>>(new Set()),[loading,setLoading]=useState(false),[error,setError]=useState(''),[refresh,setRefresh]=useState(0);
 const backHref: string | undefined = undefined;
 const encoded=queryString({...query,...(cursors[page-1]?{cursor:cursors[page-1]}:{})});
 useEffect(()=>{
  const abort=new AbortController();setLoading(true);setError('');
  fetch('/api/app/settings/audit?'+encoded,{signal:abort.signal,cache:'no-store'}).then(async response=>{
    if(!response.ok){const body=await response.json() as ErrorResponseBaseDto;throw new Error(body.message);}
    return response.json() as Promise<AuditListDto>;
  }).then(result=>{if(!abort.signal.aborted){setData(result);setSelected(new Set());}}).catch(reason=>{if(!abort.signal.aborted)setError(reason instanceof Error?reason.message:'Unable to load audit events.');}).finally(()=>{if(!abort.signal.aborted)setLoading(false);});
  return ()=>abort.abort();
 },[encoded,refresh]);
 function apply(next=filters){setQuery(next);setFilters(next);setPage(1);setCursors(['']);const url=new URLSearchParams(queryString(next));if(backHref)url.set('returnTo',backHref);window.history.replaceState({},'', '/settings/audit'+(url.size?'?'+url:''));}
 function update(key:keyof AuditQueryDto,value:string){apply({...filters,[key]:value||undefined});}
 function changePage(next:number){if(next===page+1&&data.nextCursor){setCursors(previous=>[...previous.slice(0,page),data.nextCursor!]);setPage(next);}else if(next>=1&&next<page)setPage(next);}
 function download(rows:AuditEventDto[]){
  const keys=['code','appName','creationDate','entityName','entityCode','entityId','action','actorType','userId','userCode','userName','mutationId'] as const;
  const escape=(value:unknown)=>'"'+String(value??'').replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"';
  const csv=[keys.map(escape).join(','),...rows.map(row=>keys.map(key=>escape(row[key])).join(','))].join('\r\n');
  const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='audit.csv';a.click();URL.revokeObjectURL(url);
 }
 async function exportAll(){try{const response=await fetch('/api/app/settings/audit/export?'+queryString(query));if(!response.ok){const body=await response.json() as ErrorResponseBaseDto;throw new Error(body.message);}download(await response.json() as AuditEventDto[]);}catch(reason){setError(reason instanceof Error?reason.message:'Unable to export.');}}
 const activeChips=chipFields.flatMap(([key,label])=>query[key]?[{
  key:String(key),label:String(label),value:query[key],
  clear:()=>apply({...query,[key]:undefined}),
 }]:[]);
 if(query.dateFrom||query.dateTo)activeChips.push({
  key:'date',label:query.dateFrom&&query.dateTo?'Date':query.dateFrom?'Date from':'Date to',
  value:query.dateFrom&&query.dateTo?query.dateFrom+' - '+query.dateTo:(query.dateFrom??query.dateTo)!,
  clear:()=>apply({...query,dateFrom:undefined,dateTo:undefined}),
 });
 const allSelected=data.items.length>0&&data.items.every(e=>selected.has(e.id));
 return <div className={styles.page}>
  <div className={styles.topRow}><Breadcrumbs items={[{ label: 'Settings' }, { label: 'Audit' }, { label: 'Audit Log' }]} /></div>
  <div className={styles.titleRow}><div className={layout.slotTitle}><div className={listStyles.titleIcon}><span className={`material-symbols-outlined ${listStyles.titleIconSymbol}`} aria-hidden="true">history</span></div><h1 className={`${typography.pageTitle} ${layout.pageTitleResponsive}`}>Audit Log</h1><div className={layout.slotTitleByline}><p className={typography.headingByline}>Database changes, actors and field history across applications.</p></div></div><div className={styles.titleActions}>{backHref&&<DetailBackButton href={backHref}/>}</div></div>
  <div className={styles.scopeRow}>
   <div className={styles.dateRangeGroup}><span className={styles.filterLabel}>Date Range</span><div className={styles.dateRangeControls}>
    <DropdownMenu trigger={<Button variant="secondary" icon="date_range">{dateRangeLabel(filters)}</Button>} items={[{value:'all-dates',label:'All dates',onSelect:()=>apply({...filters,dateFrom:undefined,dateTo:undefined})},...datePresets.map(preset=>({...preset,onSelect:()=>apply({...filters,...rangeForPreset(preset.value)})}))]}/>
    <DatePicker value={filters.dateFrom??''} onChange={value=>update('dateFrom',value)} placeholder="Any date"/><span>–</span><DatePicker value={filters.dateTo??''} onChange={value=>update('dateTo',value)} placeholder="Any date"/>
   </div></div>
  </div>
  <form onSubmit={event=>{event.preventDefault();apply();}} className={styles.filterSearchRow}>
   <div className={`${styles.filterField} ${styles.applicationFilter}`}>
    <label htmlFor="audit-application-filter" className={styles.filterLabel}>Application</label>
    <div className={styles.filterSelect}>
     <Typeahead id="audit-application-filter" value={filters.appName??''} onChange={value=>update('appName',value)} options={applicationNames.map(name=>({value:name,label:name}))} placeholder="" clearable/>
    </div>
   </div>
   {(['entityName','entityCode','entityId','userId','mutationId'] as const).map(key=><label key={key} className={styles.filterField}><span className={styles.filterLabel}>{{entityName:'Entity Name',entityCode:'Entity Code',entityId:'Entity ID',mutationId:'Mutation ID',userId:'User'}[key]}</span><Input containerClassName={styles.filterInput} value={filters[key]??''} onChange={event=>update(key,event.target.value)}/></label>)}
   <div className={styles.searchWrap}><Input search placeholder="Search audit log..." value={filters.search??''} onChange={event=>update('search',event.target.value)} />
   </div>
  </form>
  <div className={styles.chipsRow}><div className={styles.chipsLeft}>{activeChips.map((chip,index)=><Fragment key={chip.key}>
   {index>0&&<span className={styles.chipAnd}>and</span>}
   <span className={styles.chip}><span className={styles.chipLabel}>{chip.label}:</span><span className={styles.chipValue}>{chip.value}</span>
    <button type="button" className={styles.chipRemove} onClick={chip.clear} aria-label={'Remove '+chip.label+' filter'}><span className="material-symbols-outlined" style={{fontSize:14}}>close</span></button>
   </span>
  </Fragment>)}{activeChips.length>0&&<button type="button" className={styles.clearAll} onClick={()=>apply({})}>Clear all</button>}</div><div className={styles.chipsRight}>
   <Button variant="secondary" icon="refresh" aria-label="Refresh" disabled={loading} onClick={()=>setRefresh(v=>v+1)} />
   <DropdownMenu alignment="right" width={260} trigger={<Button variant="secondary" icon="file_download" aria-label="Export" />} items={[{value:'selected',label:'Selected ('+selected.size+')',icon:'check_box',disabled:!selected.size,onSelect:()=>download(data.items.filter(e=>selected.has(e.id)))},{value:'page',label:'Current page',icon:'visibility',onSelect:()=>download(data.items)},{value:'all',label:'Full dataset ('+data.totalMatching+')',icon:'database',onSelect:()=>{void exportAll();}}]}/>
  </div></div>
  {error&&<ValidationAlert errors={[error]} visible onDismiss={()=>setError('')}/>}
  {loading&&<p role="status">Loading audit events…</p>}
  <DataTable<AuditEventDto,AuditEventDto['id']> columns={columns} rows={data.items} selectedIds={selected} isAllSelected={allSelected} isSomeSelected={selected.size>0&&!allSelected}
   onSelectAll={()=>setSelected(allSelected?new Set():new Set(data.items.map(e=>e.id)))} onSelectOne={id=>setSelected(previous=>{const next=new Set(previous);if(next.has(id))next.delete(id);else next.add(id);return next;})}
   onRowClick={event=>{const params=new URLSearchParams(queryString(query));if(backHref)params.set('returnTo',backHref);router.push('/settings/audit/'+event.id+'?'+params.toString());}}
   currentPage={page} totalPages={Math.max(1,Math.ceil(data.totalMatching/100))} onPageChange={changePage} totalCount={data.totalMatching} filteredCount={data.totalMatching} itemLabel="audit events" hasData={data.items.length>0} emptyIcon="history" emptyTitle="No audit events" emptyText="Database changes will appear here." emptyFilterText="Try adjusting your filters." />
 </div>;
}
