import { notFound } from 'next/navigation';
import { NotFoundError } from '@voyzu/toolkit/errors';
import type { PageProps } from '@voyzu/runtime/contracts/page-routing';
import { getAuditEvent } from '../lib/audit.service';
import { AuditEventDetail } from '../../client/AuditEventDetail';
export async function AuditEventDetailPage({context}:PageProps){
  try{return <AuditEventDetail event={await getAuditEvent(String(context.pathParams.id))}/>;}
  catch(error){if(error instanceof NotFoundError)notFound();throw error;}
}
