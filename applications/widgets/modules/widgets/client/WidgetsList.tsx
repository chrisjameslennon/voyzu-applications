"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Badge,
  Button,
  ConfirmDialog,
  DataTable,
  DropdownMenu,
  FilterChips,
  FilterPanel,
  Input,
  SearchableSelect,
  Modal,
  Toast,
  ValidationAlert,
  required,
  pattern,
  useFormValidation,
  type DataTableColumn,
  type FilterState,
  type FilterTab,
} from "@voyzu/components";
import layout from "@voyzu/layout/css-modules/list.layout.module.css";
import listStyles from "@voyzu/layout/css-modules/list.module.css";
import typography from "@voyzu/style/typography.module.css";
import { toCsv } from '@voyzu/toolkit/export';

import type {
  WidgetCreateRequestDto,
  WidgetResponseDto,
} from "../widget.data-contracts";
import styles from "./widgets.module.css";
import { WIDGET_COLOUR_OPTIONS } from "./widget-colours";

const CODE_PATTERN = /^[A-Z0-9][A-Z0-9_-]*$/;
const columns: DataTableColumn<WidgetResponseDto>[] = [
  { key: "code", label: "Code", width: "12rem", render: (row) => <span className={listStyles.codeCell}>{row.code}</span> },
  { key: "name", label: "Name", width: "18rem", render: (row) => <span className={listStyles.nameCell}>{row.name}</span> },
  { key: "description", label: "Description", width: "18rem" },
  { key: "colour", label: "Colour", width: "10rem" },
  { key: "price", label: "Price", width: "8rem" },
  {
    key: "status",
    label: "Status",
    width: "8rem",
    align: "center",
    render: (row) => (
      <Badge variant="soft" size="x-small" color={row.status === "ACTIVE" ? "success" : "neutral"}>
        {row.status}
      </Badge>
    ),
  },
];

export function WidgetsList({
  widgets,
}: {
  widgets: WidgetResponseDto[];
}) {
  const router = useRouter();
  const [rows, setRows] = useState(widgets);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<FilterState>({});
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [showCreate, setShowCreate] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [colour, setColour] = useState("");
  const [price, setPrice] = useState("");
  const [toast, setToast] = useState({ message: "", id: 0 });
  const showToast = useCallback((message: string) => setToast(current => ({ message, id: current.id + 1 })), []);
  const closeToast = useCallback(() => setToast(current => ({ ...current, message: "" })), []);

  useEffect(() => {
    const deletedCode = sessionStorage.getItem("voyzu.widgets.deleted");
    if (deletedCode) {
      sessionStorage.removeItem("voyzu.widgets.deleted");
      showToast(`Widget ${deletedCode} deleted`);
    }
  }, [showToast]);

  const validation = useFormValidation(() => ({
    code: { label: "code", value: code, rules: [required(), pattern(CODE_PATTERN, "Use uppercase letters, numbers, underscores or hyphens")] },
    name: { label: "name", value: name, rules: [required()] },
    price: { label: "price", value: price, rules: [required()] },
  }));

  const filterTabs = useMemo<FilterTab[]>(() => [
    { key: "colour", label: "Colour", type: "checkbox", options: [...new Set(rows.flatMap(row => row.colour ? [row.colour] : []))].sort() },
    { key: "status", label: "Status", type: "checkbox", options: ["ACTIVE", "INACTIVE"] },
  ], [rows]);
  const visibleRows = useMemo(() => {
    const query = search.trim().toLowerCase();
    const colourFilter = filters.colour as string[] | undefined;
    const statusFilter = filters.status as string[] | undefined;
    return rows.filter((row) => (
      (!query || [row.code, row.name, row.description ?? "", row.colour ?? ""].some((value) => value.toLowerCase().includes(query)))
      && (!colourFilter?.length || colourFilter.includes(row.colour ?? ""))
      && (!statusFilter?.length || statusFilter.includes(row.status))
    ));
  }, [filters, rows, search]);
  const selected = rows.filter(({ id }) => selectedIds.has(id));
  const allSelected = visibleRows.length > 0 && visibleRows.every(({ id }) => selectedIds.has(id));

  const refresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    setServerError('');
    try {
      const response = await fetch('/api/app/widgets', { cache: 'no-store' });
      if (!response.ok) throw new Error('The widgets could not be refreshed.');
      const refreshed = await response.json() as WidgetResponseDto[];
      setRows(refreshed);
      const ids = new Set(refreshed.map(row => row.id));
      setSelectedIds(current => new Set([...current].filter(id => ids.has(id))));
    } catch (error) {
      setServerError(error instanceof Error ? error.message : 'The widgets could not be refreshed.');
    } finally { setRefreshing(false); }
  };

  const exportCsv = (exportRows: WidgetResponseDto[], suffix: string) => {
    const csv = toCsv([
      { key: 'code', label: 'Code' }, { key: 'name', label: 'Name' },
      { key: 'description', label: 'Description' }, { key: 'colour', label: 'Colour' },
      { key: 'price', label: 'Price' }, { key: 'status', label: 'Status' },
    ], exportRows.map(row => ({
      code: row.code, name: row.name, description: row.description,
      colour: row.colour, price: row.price, status: row.status,
    })));
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `widgets_${suffix}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const resetCreate = () => {
    setCode("");
    setName("");
    setDescription("");
    setColour("");
    setPrice("");
    setServerError("");
    validation.reset();
  };

  const createWidget = async () => {
    setServerError("");
    if (!validation.attempt()) return;
    setSaving(true);
    try {
      const payload: WidgetCreateRequestDto = {
        code: code.trim().toUpperCase(),
        name: name.trim(),
        description: description.trim() || null,
        colour: colour.trim() || null,
        price: Number(price),
      };
      const response = await fetch("/api/app/widgets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null) as { message?: string } | null;
        setServerError(body?.message ?? "The widget could not be created");
        return;
      }
      const created = await response.json() as WidgetResponseDto;
      setRows((current) => [...current, created].sort((a, b) => a.code.localeCompare(b.code)));
      resetCreate();
      setShowCreate(false);
      showToast(`Widget ${created.code} created`);
    } catch (error) {
      setServerError(error instanceof Error ? error.message : "The operation could not be completed");
    } finally {
      setSaving(false);
    }
  };

  const transitionSelected = async (action: "activate" | "deactivate") => {
    const response = await fetch("/api/app/widgets/batches/activation", {
      method: action === "activate" ? "PUT" : "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ codes: selected.map(({ code }) => code) }),
    });
    if (!response.ok) {
      const body = await response.json().catch(() => null) as { message?: string } | null;
      setServerError(body?.message ?? "The operation could not be completed");
      return;
    }
    const changed = await response.json() as WidgetResponseDto[];
    const byCode = new Map(changed.map((row) => [row.code, row]));
    setRows((current) => current.map((row) => byCode.get(row.code) ?? row));
    setSelectedIds(new Set());
  };

  const deleteSelected = async () => {
    setShowDelete(false);
    setServerError("");
    try {
      const response = await fetch("/api/app/widgets/batches", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ codes: selected.map(({ code }) => code) }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null) as { message?: string } | null;
        setServerError(body?.message ?? "The operation could not be completed");
        return;
      }
      const deleted = new Set(selected.map(({ id }) => id));
      setRows((current) => current.filter(({ id }) => !deleted.has(id)));
      setSelectedIds(new Set());
      showToast(selected.length === 1 ? `Widget ${selected[0].code} deleted` : `${selected.length} widgets deleted`);
    } catch (error) {
      setServerError(error instanceof Error ? error.message : "The operation could not be completed");
    }
  };

  return (
    <div className={`${layout.listView} vz-grid-12`}>
      <header className={layout.listHeader}>
        <div className={layout.slotTitle}>
          <div className={listStyles.titleIcon}><span className={`material-symbols-outlined ${listStyles.titleIconSymbol}`}>widget_menu</span></div>
          <h1 className={`${typography.pageTitle} ${layout.pageTitleResponsive}`}>Widgets</h1>
          <div className={layout.slotTitleByline}><p className={typography.headingByline}>Manage widgets, descriptions, colours, prices and availability.</p></div>
        </div>
        <div className={layout.slotActions}>
          <Button variant="primary" icon="add" onClick={() => setShowCreate((current) => !current)}>Add Widget</Button>
        </div>
      </header>

      <Modal open={showCreate} title="Add Widget" dismissible={!saving}
        onClose={() => { resetCreate(); setShowCreate(false); }}
        footer={<><Button variant="cancel" disabled={saving} onClick={() => { resetCreate(); setShowCreate(false); }}>Cancel</Button><Button variant="primary" disabled={saving} onClick={() => void createWidget()}>{saving ? "Creatingâ€¦" : "Create"}</Button></>}>
        <ValidationAlert errors={[...validation.errors, ...(serverError ? [serverError] : [])]} visible={validation.showErrors || !!serverError} onDismiss={() => { validation.dismiss(); setServerError(""); }} />
        <div className={styles.createFields}>
          <div className={styles.field}>
            <label className={typography.fieldLabel} htmlFor="create-widget-code">Code</label>
            <Input id="create-widget-code" name="code" required value={code} onChange={event => setCode(event.target.value.toUpperCase())} invalid={validation.hasError("code")} />
          </div>
          <div className={styles.field}>
            <label className={typography.fieldLabel} htmlFor="create-widget-name">Name</label>
            <Input id="create-widget-name" name="name" required value={name} onChange={event => setName(event.target.value)} invalid={validation.hasError("name")} />
          </div>
          <div className={styles.field}>
            <label className={typography.fieldLabel} htmlFor="create-widget-description">Description (optional)</label>
            <Input id="create-widget-description" name="description" value={description} onChange={event => setDescription(event.target.value)} />
          </div>
          <div className={styles.field}>
            <label className={typography.fieldLabel} htmlFor="create-widget-colour">Colour (optional)</label>
            <SearchableSelect id="create-widget-colour" options={WIDGET_COLOUR_OPTIONS} value={colour} onChange={setColour} searchable={false} clearable placeholder="Select a colour" />
          </div>
          <div className={styles.field}>
            <label className={typography.fieldLabel} htmlFor="create-widget-price">Price</label>
            <Input id="create-widget-price" name="price" type="number" step="any" required value={price} onChange={event => setPrice(event.target.value)} invalid={validation.hasError("price")} />
          </div>
        </div>
      </Modal>
      {!showCreate && serverError && <div className={layout.slotAlert}><ValidationAlert errors={[serverError]} visible onDismiss={() => setServerError("")} /></div>}

      <div className={layout.listToolbar}>
        <div className={layout.slotToolbarLeft}><FilterPanel tabs={filterTabs} filters={filters} onApply={setFilters} onClear={() => setFilters({})} onRemoveFilter={(key) => setFilters((current) => { const next = { ...current }; delete next[key]; return next; })} showChips={false} /></div>
        <div className={layout.slotToolbarSearch}><Input search placeholder="Search widgets..." value={search} onChange={(event) => setSearch(event.target.value)} /></div>
        <div className={layout.slotToolbarRight}>
          <div className={listStyles.toolbarActions}>
            <Button variant="secondary" icon="check_circle" disabled={!selected.length || selected.every(({ status }) => status === "ACTIVE")} onClick={() => { void transitionSelected("activate"); }}>Activate</Button>
            <Button variant="secondary" icon="block" disabled={!selected.length || selected.every(({ status }) => status === "INACTIVE")} onClick={() => { void transitionSelected("deactivate"); }}>Deactivate</Button>
            <Button variant="secondary-destructive" icon="delete" disabled={!selected.length} onClick={() => setShowDelete(true)} />
            <Button variant="plain" icon="sync" title="Refresh" disabled={refreshing}
              className={refreshing ? listStyles.spinning : undefined} onClick={() => void refresh()} />
            <DropdownMenu trigger={<Button variant="plain" icon="file_download" title="Export" />}
              alignment="right" width={260} items={[
                { value: 'selected', label: `Selected (${selected.length})`, icon: 'check_box', disabled: !selected.length, onSelect: () => exportCsv(selected, 'selected') },
                { value: 'current-view', label: `Current view (${visibleRows.length})`, icon: 'visibility', disabled: !visibleRows.length, onSelect: () => exportCsv(visibleRows, 'current_view') },
                { value: 'full-dataset', label: `Full dataset (${rows.length})`, icon: 'database', disabled: !rows.length, onSelect: () => exportCsv(rows, 'full_dataset') },
              ]} />
          </div>
        </div>
      </div>

      {(search.trim() || Object.keys(filters).length) ? (
        <div className={layout.chipsRow}><div className={layout.slotChips}><FilterChips tabs={filterTabs} filters={filters} additionalChips={search.trim() ? [{ key: "search", label: "Search contains", value: search.trim(), onRemove: () => setSearch("") }] : []} onClear={() => { setFilters({}); setSearch(""); }} onRemoveFilter={(key) => setFilters((current) => { const next = { ...current }; delete next[key]; return next; })} /></div></div>
      ) : null}

      <div className={layout.listBody}>
        <div className={layout.slotBody}>
          <DataTable<WidgetResponseDto, number>
            columns={columns}
            rows={visibleRows}
            selectedIds={selectedIds}
            isAllSelected={allSelected}
            isSomeSelected={!allSelected && visibleRows.some(({ id }) => selectedIds.has(id))}
            onSelectAll={() => setSelectedIds(allSelected ? new Set() : new Set(visibleRows.map(({ id }) => id)))}
            onSelectOne={(id) => setSelectedIds((current) => { const next = new Set(current); next.has(id) ? next.delete(id) : next.add(id); return next; })}
            onRowClick={(row) => router.push(`/widgets/${encodeURIComponent(row.code)}`)}
            currentPage={1}
            totalPages={1}
            onPageChange={() => undefined}
            totalCount={rows.length}
            filteredCount={visibleRows.length}
            itemLabel="widgets"
            hasData={rows.length > 0}
            emptyIcon="widget_menu"
            emptyTitle="No widgets"
            emptyText="Create the first widget"
            emptyFilterText="No widgets match the current filters"
            mobileRender={(row) => <div><strong>{row.name}</strong><div>{row.code} Â· {row.colour} Â· {row.status}</div></div>}
          />
        </div>
      </div>

      <ConfirmDialog isOpen={showDelete} title="Delete Widgets" message={`Permanently delete ${selected.length} selected widget${selected.length === 1 ? "" : "s"}?`} confirmLabel="Delete" confirmVariant="danger" onClose={() => setShowDelete(false)} onConfirm={() => { void deleteSelected(); }} />
      <Toast key={toast.id} isVisible={!!toast.message} onClose={closeToast} message={toast.message} />
    </div>
  );
}
