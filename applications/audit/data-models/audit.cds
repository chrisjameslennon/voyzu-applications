type AuditAction : String enum { INSERT; UPDATE; DELETE; };
type ActorType : String enum { APP; API; SYSTEM; };

/** Permanent database mutation history, populated by a row-level trigger. */
@simplecdl.transport.deny.write
entity Audit {
  @simplecdl.persistence.identity key id : Integer not null;
  code : String(45) not null;
  appName : String;
  actorType : ActorType not null;
  userId : String;
  userName : String;
  userCode : String;
  action : AuditAction not null;
  entityName : String not null;
  entityId : String;
  entityCode : String;
  mutationId : UUID not null;
  creationDate : Timestamp not null default current_timestamp;
  changes : Map not null;
}
