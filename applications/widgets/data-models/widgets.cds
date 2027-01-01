/** Widget lifecycle status */
type WidgetStatus : String enum { ACTIVE; INACTIVE; };

@assert.unique.code: [code]
/** A small widget catalogue. */
entity Widgets {
  /** Unique system-generated widget identifier. */
  @simplecdl.persistence.identity key id : Integer not null;
  /** Unique business code identifying the widget. */
  @assert.format: '^[A-Z0-9][A-Z0-9_-]*$'
  @simplecdl.transport.mandatory.onCreate
  @simplecdl.transport.deny.update
  @simplecdl.transport.deny.delete
  code : String(255) not null;
  /** Display name of the widget. */
  @simplecdl.transport.mandatory.onCreateAndUpdate
  @simplecdl.transport.deny.delete
  name : LargeString not null;
  /** Additional information about the widget. */
  description : LargeString;
  /** Colour of the widget. */
  colour : String(255);
  /** Unit price of the widget. */
  @simplecdl.transport.mandatory.onCreateAndUpdate
  price : Double;
  /** Widget lifecycle status */
  @simplecdl.transport.deny.write
  status : WidgetStatus not null default 'ACTIVE';
}
