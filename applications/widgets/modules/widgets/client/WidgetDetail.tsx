"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Badge,
  Breadcrumbs,
  Button,
  ConfirmDialog,
  Input,
  SearchableSelect,
  Toast,
  ValidationAlert,
  required,
  useFormValidation,
} from "@voyzu/components";
import { DetailBackButton } from "@voyzu/ui-surface/back-button";
import layout from "@voyzu/layout/css-modules/detail.layout.module.css";
import detailStyles from "@voyzu/layout/css-modules/detail.module.css";
import typography from "@voyzu/style/typography.module.css";

import type {
  WidgetPatchRequestDto,
  WidgetResponseDto,
} from "../widget.data-contracts";
import styles from "./widgets.module.css";
import { WIDGET_COLOUR_OPTIONS } from "./widget-colours";

export function WidgetDetail({
  widget,
}: {
  widget: WidgetResponseDto;
}) {
  const router = useRouter();
  const [current, setCurrent] = useState(widget);
  const [name, setName] = useState(widget.name);
  const [description, setDescription] = useState(widget.description ?? "");
  const [colour, setColour] = useState(widget.colour ?? "");
  const [price, setPrice] = useState(widget.price == null ? "" : String(widget.price));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [saved, setSaved] = useState(false);
  const validation = useFormValidation(() => ({
    name: { label: "name", value: name, rules: [required()] },
    price: { label: "price", value: price, rules: [required()] },
  }));

  const request = async (path: string, init: RequestInit) => {
    setError("");
    let response: Response;
    try { response = await fetch(path, init); } catch (error) { setError(error instanceof Error ? error.message : "Network error"); return null; }
    if (!response.ok) {
      const body = await response.json().catch(() => null) as { message?: string } | null;
      setError(body?.message ?? "The operation could not be completed");
      return null;
    }
    return response;
  };

  const save = async () => {
    if (!validation.attempt()) return;
    setSaving(true);
    try {
      const payload: WidgetPatchRequestDto = {
        name: name.trim(),
        description: description.trim() || null,
        colour: colour.trim() || null,
        price: Number(price),
      };
      const response = await request(`/api/app/widgets/${encodeURIComponent(current.code)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response) return;
      const changed = await response.json() as WidgetResponseDto;
      setCurrent(changed);
      setSaved(true);
    } finally {
      setSaving(false);
    }
  };

  const transition = async (action: "activate" | "deactivate") => {
    const response = await request(
      `/api/app/widgets/${encodeURIComponent(current.code)}/activation`,
      { method: action === "activate" ? "PUT" : "DELETE" },
    );
    if (!response) return;
    setCurrent(await response.json() as WidgetResponseDto);
  };

  const remove = async () => {
    setShowDelete(false);
    const response = await request(`/api/app/widgets/${encodeURIComponent(current.code)}`, { method: "DELETE" });
    if (!response) return;
    sessionStorage.setItem("voyzu.widgets.deleted", current.code);
    router.push("/widgets");
    router.refresh();
  };

  return (
    <div className={`${layout.detailView} ${layout.detailViewWithStatusRail}`}>
      <header className={layout.detailHeader}>
        <div className={layout.slotBreadcrumb}><Breadcrumbs items={[{ label: 'Widgets', href: '/widgets' }]} /></div>
        <div className={layout.slotTitle}>
          <div className={detailStyles.title}>
            <div className={detailStyles.titleIcon}><span className={`material-symbols-outlined ${detailStyles.titleIconSymbol}`}>widget_menu</span></div>
            <h1 className={`${typography.pageTitle} ${layout.pageTitleResponsive}`}>{name}</h1>
          </div>
        </div>
        <div className={layout.slotActions}>
          <div className={detailStyles.headerActions}>
            <DetailBackButton href="/widgets" />
            <div className={detailStyles.headerActionSeparator} />
            <Button variant="secondary" icon="check_circle" disabled={current.status === "ACTIVE"} onClick={() => { void transition("activate"); }}>Activate</Button>
            <Button variant="secondary" icon="block" disabled={current.status === "INACTIVE"} onClick={() => { void transition("deactivate"); }}>Deactivate</Button>
            <div className={detailStyles.headerActionSeparator} />
            <Button variant="secondary-destructive" icon="delete" onClick={() => setShowDelete(true)} />
          </div>
        </div>
        <div className={layout.slotAlert}><ValidationAlert errors={[...validation.errors, ...(error ? [error] : [])]} visible={validation.showErrors || !!error} onDismiss={() => { validation.dismiss(); setError(""); }} /></div>
      </header>

      <aside className={layout.statusSection}>
        <div className={detailStyles.card}>
          <label className={typography.fieldLabel}>Status</label>
          <Badge variant="soft" size="x-large" color={current.status === "ACTIVE" ? "success" : "neutral"}>{current.status}</Badge>
        </div>
      </aside>

      <main className={layout.mainSection}>
        <section className={detailStyles.card}>
          <div className={detailStyles.cardHeader}>
            <h2 className={`${typography.sectionHeading} ${detailStyles.cardHeaderTitle}`}>Widget Details</h2>
            <div className={detailStyles.cardHeaderActions}>
              <Button variant="secondary" icon="save" disabled={saving} onClick={() => { void save(); }}>Save</Button>
            </div>
          </div>
          <div className={styles.detailFields}>
            <div className={styles.field}><label className={typography.fieldLabel}>Code</label><Input value={current.code} disabled /></div>
            <div className={styles.field}><label className={typography.fieldLabel}>Name</label><Input value={name} onChange={(event) => setName(event.target.value)} /></div>
            <div className={styles.field}><label className={typography.fieldLabel}>Description</label><Input value={description} onChange={event => setDescription(event.target.value)} /></div>
            <div className={styles.field}><label className={typography.fieldLabel} htmlFor="edit-widget-colour">Colour</label><SearchableSelect id="edit-widget-colour" options={WIDGET_COLOUR_OPTIONS} value={colour} onChange={setColour} searchable={false} clearable placeholder="Select a colour" /></div>
            <div className={styles.field}><label className={typography.fieldLabel} htmlFor="edit-widget-price">Price</label><Input id="edit-widget-price" type="number" step="any" required value={price} onChange={event => setPrice(event.target.value)} invalid={validation.hasError("price")} /></div>
          </div>
        </section>
      </main>

      <ConfirmDialog isOpen={showDelete} title="Delete Widget" message={`Permanently delete ${current.code} â€” ${current.name}?`} confirmLabel="Delete" confirmVariant="danger" onClose={() => setShowDelete(false)} onConfirm={() => { void remove(); }} />
      <Toast isVisible={saved} onClose={() => setSaved(false)} message={`Widget ${current.code} saved`} />
    </div>
  );
}
