import type { DbExecutor } from '@voyzu/toolkit/db';
import type { AuditEventDto, AuditListDto, AuditQueryDto } from '../../audit.contracts';

const columns = `e.id::integer, e.code, e."appName" AS "appName", 
 e."actorType" AS "actorType", e."userId" AS "userId", e.action, e."entityName" AS "entityName", e."entityId" AS "entityId",
 e."entityCode" AS "entityCode", e."mutationId" AS "mutationId",
 to_char(e."creationDate", 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS "creationDate",
 e.changes, e."userCode" AS "userCode", e."userName" AS "userName"`;
const source = 'FROM "Audit" e';
export class AuditRepo {
  constructor(private readonly db: DbExecutor) {}
  private filters(query: AuditQueryDto) {
    const conditions: string[] = [], values: unknown[] = [];
    for (const key of ['appName','entityName','entityId','entityCode','mutationId'] as const) {
      if(query[key]) { values.push(query[key]); conditions.push(`e."${key}"=$${values.length}`); }
    }
    if(query.userId) { values.push(query.userId); conditions.push(`(e."userId"=$${values.length} OR e."userCode"=$${values.length})`); }
    if(query.dateFrom) { values.push(query.dateFrom); conditions.push(`e."creationDate" >= $${values.length}::date`); }
    if(query.dateTo) { values.push(query.dateTo); conditions.push(`e."creationDate" < $${values.length}::date + interval '1 day'`); }
    if(query.search) {
      values.push('%'+query.search+'%'); const p='$'+values.length;
      conditions.push(`(e.code ILIKE ${p} OR e."appName" ILIKE ${p} OR e."entityName" ILIKE ${p} OR e."entityCode" ILIKE ${p} OR e."userId" ILIKE ${p} OR e."userCode" ILIKE ${p} OR e."userName" ILIKE ${p})`);
    }
    return { conditions, values };
  }
  async count(query: AuditQueryDto): Promise<number> {
    const {conditions,values}=this.filters(query);
    const {rows}=await this.db.query(`SELECT count(*)::int AS count ${source} ${conditions.length?'WHERE '+conditions.join(' AND '):''}`,values);
    return Number(rows[0].count);
  }
  async list(query: AuditQueryDto): Promise<AuditListDto> {
    const totalMatching=await this.count(query);
    const {conditions,values}=this.filters(query);
    if(query.cursor) {values.push(query.cursor);conditions.push(`e.id < $${values.length}::bigint`);}
    const {rows}=await this.db.query(`SELECT ${columns} ${source} ${conditions.length?'WHERE '+conditions.join(' AND '):''} ORDER BY e.id DESC LIMIT 101`,values);
    const items=rows.slice(0,100) as unknown as AuditEventDto[];
    return {items,totalMatching,nextCursor:rows.length>100?String(items[items.length-1].id):null};
  }
  async export(query: AuditQueryDto): Promise<AuditEventDto[]> {
    const {conditions,values}=this.filters(query);
    const {rows}=await this.db.query(`SELECT ${columns} ${source} ${conditions.length?'WHERE '+conditions.join(' AND '):''} ORDER BY e.id DESC`,values);
    return rows as unknown as AuditEventDto[];
  }
  async get(id: string): Promise<AuditEventDto | null> {
    const {rows}=await this.db.query(`SELECT ${columns} ${source} WHERE e.id=$1`,[id]);
    if(!rows.length)return null;
    return rows[0] as AuditEventDto;
  }
}
