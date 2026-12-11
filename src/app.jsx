import "@fontsource-variable/onest";
import { Effect } from "@animate-ui/react/primitives/effects/effect";
import { AnimatePresence, LayoutGroup, motion, useIsPresent, useReducedMotion } from "motion/react";
import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Bar, BarChart, CartesianGrid, getNiceTickValues, Label, LabelList, Line, LineChart, PolarAngleAxis, PolarRadiusAxis, RadialBar, RadialBarChart, ReferenceLine, XAxis, YAxis } from "recharts";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Attachment, AttachmentAction, AttachmentActions, AttachmentContent, AttachmentDescription, AttachmentGroup, AttachmentMedia, AttachmentTitle, AttachmentTrigger } from "@/components/ui/attachment";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  ArrowUp, BadgeCheck, Bot, ChevronDown, ChevronRight, ChevronsUpDown, Copy, CornerDownRight, EllipsisVertical, FilePenLine, FileText, FileUp,
  CircleHelp, Download, GlobeIcon, LayoutGrid, ListChecks, LogOut, MessageSquare, Mic, Moon, MoreHorizontal, PanelLeftClose, PanelLeftOpen, PaperclipIcon, Pencil, Plus, Save, Search, Square, Sun, ThumbsDown, ThumbsUp, Trash2, Volume2, X,
} from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader,
  SidebarInset, SidebarMenu, SidebarMenuAction, SidebarMenuButton, SidebarMenuItem, SidebarMenuSub, SidebarMenuSubItem, SidebarMenuSubButton, SidebarProvider, SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Checkbox } from "@/components/ui/checkbox";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandShortcut } from "@/components/ui/command";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupTextarea } from "@/components/ui/input-group";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Message, MessageContent, MessageHeader } from "@/components/ui/message";
import { MessageScroller, MessageScrollerProvider, MessageScrollerViewport, MessageScrollerContent, MessageScrollerItem, MessageScrollerButton } from "@/components/ui/message-scroller";
import { Empty, EmptyHeader, EmptyDescription } from "@/components/ui/empty";
import { Questionnaire, QuestionnaireActions, QuestionnaireChoice, QuestionnaireChoices, QuestionnaireDescription, QuestionnaireError, QuestionnaireItem, QuestionnaireSubmit, QuestionnaireTitle } from "@/components/ui/questionnaire";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { Toaster, toast } from "@/components/ui/toast";
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { downloadReportPdf } from "./report-pdf.js";
import { InlineReportText, FormattedReportText } from "./report-editor";
import { ProjectDetails } from "./project-details";
import { answerData, demoReport, dominantQuestion, format, groups, importAnswer, nextStepContent, nextStepQuestion, period, quarterHighlights, questions, removeReports, reportEvidence, reportFollowUps, reportNames, reportOverview, reportTableSeries, starter } from "./data";
import { fileAccess, filesInSession, inspectFile, removeFile } from "./files";
import logoMarkup from "./fns-logo.svg";
import markMarkup from "./fns-mark.svg";
import profileAvatar from "./profile-avatar.jpg";
import DotGrid from "./react-bits/DotGrid";

const storageKey = "vector-workspace-v1";
const profileName = "Илья Ажбекберов";
const analysisActions = ["Проверить своевременность уплаты налогов", "Сравнить налоговую нагрузку", "Сравнить выручку", "Разобрать начисление пеней", "Оценить зависимость от контрагентов"];
const types = { typical: "Типовой", saved: "Сохранённый", imported: "Загруженный" };
const reportStatuses = {
  attention: { label: "Требует внимания", variant: "destructive", order: 0 },
  info: { label: "К сведению", variant: "secondary", order: 1 },
  pending: { label: "Ожидает анализа", variant: "outline", order: 2 },
};
const reportIcons = { typical: FileText, saved: FilePenLine, imported: FileUp };
const reportTypeDescriptions = {
  typical: "Предустановленный отчёт, доступный без дополнительных настроек.",
  saved: "Сохранённый результат работы с отчётами.",
  imported: "Отчёт, добавленный пользователем из внешнего файла.",
};
const idFor = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
const normalized = text => text.trim().toLocaleLowerCase("ru");
const reportContextIds = (report, chosen = []) => report ? [report.id, ...chosen.filter(id => id !== report.id)] : chosen;
const reportExtensions = ["csv", "tsv", "txt", "pdf", "xlsx", "doc", "docx", "odt"];
const photoTypes = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", gif: "image/gif", avif: "image/avif" };
const extensionOf = name => name.split(".").at(-1).toLowerCase();
function readWorkspace() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey)) || {};
    if (saved.quarterDemoAdded) return saved;
    const reports = saved.reports;
    return {
      ...saved,
      quarterDemoAdded: true,
      ...(Array.isArray(reports) && !reports.some(report => report.id === demoReport.id)
        ? { reports: [demoReport, ...(reports.length ? reports : starter.filter(report => report.id !== demoReport.id))] }
        : {}),
    };
  }
  catch { return { quarterDemoAdded: true }; }
}

function Actions({ label, sections }) {
  return <DropdownMenu>
    <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="flex size-8 text-muted-foreground data-open:bg-muted" />}>
      <EllipsisVertical />
      <span className="sr-only">{label}</span>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" className="w-auto max-w-(--available-width)">
      {sections.map((items, index) => <React.Fragment key={items[0][0]}>
        {index > 0 && <DropdownMenuSeparator />}
        <DropdownMenuGroup>
          {items.map(([name, Icon, action, variant]) => <DropdownMenuItem key={name} variant={variant} onClick={action}><Icon />{name}</DropdownMenuItem>)}
        </DropdownMenuGroup>
      </React.Fragment>)}
    </DropdownMenuContent>
  </DropdownMenu>;
}

function sourceReportId(report) {
  if (report?.type === "typical") return report.id;
  if (report?.sourceReportId === null) return undefined;
  return report?.sourceReportId ?? (report?.id === "saved-example" ? "revenue" : undefined);
}

function reportRows(visible, reports, tree, collapsedIds, searching) {
  const byId = new Map(reports.map(report => [report.id, report]));
  const rows = new Map();
  const roots = new Map();
  function addRow(report) {
    if (!rows.has(report.id)) {
      const source = report.type === "saved" ? byId.get(sourceReportId(report)) : undefined;
      const { summary, status } = reportOverview(report);
      const row = { report, summary, status: reportStatuses[status], sourceName: source?.name, children: [] };
      rows.set(report.id, row);
      if (tree && source && !isReportDescendant(source, report.id, byId)) addRow(source).children.push(row);
      else roots.set(report.id, row);
    }
    return rows.get(report.id);
  }
  function flatten({ children, ...row }, depth = 0) {
    const childCount = children.length;
    const expanded = childCount > 0 && (searching || !collapsedIds.has(row.report.id));
    return [{ ...row, depth, childCount, expanded }, ...(expanded ? children.flatMap(child => flatten(child, depth + 1)) : [])];
  }
  visible.forEach(addRow);
  return [...roots.values()]
    .sort((a, b) => Number(b.report.id === demoReport.id) - Number(a.report.id === demoReport.id)
      || Number(b.report.type === "typical") - Number(a.report.type === "typical") || a.status.order - b.status.order)
    .flatMap(row => flatten(row));
}

function isReportDescendant(report, ancestorId, byId) {
  const visited = new Set();
  for (let current = report; current && !visited.has(current.id); current = byId.get(sourceReportId(current))) {
    if (current.id === ancestorId) return true;
    visited.add(current.id);
  }
  return false;
}

function ReportTitleLink({ report, sourceName, onOpen }) {
  const Icon = reportIcons[report.type];
  return <Tooltip disableHoverablePopup>
    <TooltipTrigger render={<Button variant="ghost" className="h-auto min-h-8 min-w-0 max-w-60 shrink justify-start px-2 py-1 text-left whitespace-normal"
      data-guide={report.id === demoReport.id ? "demo-report" : undefined}
      aria-description={sourceName ? "На основе отчёта «" + sourceName + "»" : undefined} onClick={onOpen} />}>
      <Icon aria-hidden="true" /><span className="min-w-0 wrap-break-word">{report.name}</span>
    </TooltipTrigger>
    <TooltipContent className="pointer-events-none flex-col items-start gap-1">
      <span className="font-medium">{types[report.type]} отчёт</span>
      <span>{report.type === "saved" && sourceName
        ? "Разбор типового отчёта, сохранённый для дальнейшей работы."
        : reportTypeDescriptions[report.type]}</span>
      {sourceName && <span>На основе «{sourceName}».</span>}
    </TooltipContent>
  </Tooltip>;
}

function CatalogReportRow({ row, searching, selected, onSelect, onToggle, onOpen, menu }) {
  const { report, summary, status, sourceName, childCount, expanded, depth } = row;
  const nested = depth > 0;
  const present = useIsPresent();
  const reduceMotion = useReducedMotion();
  const tableRow = <TableRow inert={!present || undefined} data-state={selected ? "selected" : undefined}>
    <TableCell className="w-9 pl-3">
      <Checkbox checked={selected} onCheckedChange={onSelect} aria-label={"Выбрать отчёт «" + report.name + "»"} />
    </TableCell>
    <TableCell className="pr-4 pl-3">
      <div className="flex items-center gap-1" style={{ paddingInlineStart: Math.max(0, depth - 1) * 16 }}>
        {nested && <span className="flex w-6 shrink-0 justify-end pr-1 text-muted-foreground" aria-hidden="true">
          <CornerDownRight className="size-3.5" />
        </span>}
        {childCount > 0
          ? <Button variant="ghost" size="icon-xs" aria-expanded={expanded} disabled={searching}
              aria-label={(expanded ? "Свернуть" : "Раскрыть") + " связанные отчёты «" + report.name + "»"}
              onClick={onToggle}>
              <ChevronRight className={expanded ? "catalog-report-chevron rotate-90" : "catalog-report-chevron"} />
            </Button>
          : <span className="w-6 shrink-0" aria-hidden="true" />}
        <ReportTitleLink report={report} sourceName={sourceName} onOpen={onOpen} />
        {childCount > 0 && <span className="pr-1 text-xs tabular-nums text-muted-foreground" aria-label={"Связанных отчётов — " + childCount}>{childCount}</span>}
      </div>
    </TableCell>
    <TableCell className="min-w-52 whitespace-normal">{summary}</TableCell>
    <TableCell>{report.period}</TableCell>
    <TableCell><Badge variant={status.variant}>{status.label}</Badge></TableCell>
    <TableCell><Actions label={"Действия отчёта " + report.name} sections={menu} /></TableCell>
  </TableRow>;
  return nested && !reduceMotion
    ? <Effect asChild fade transition={{ duration: 0.14, ease: "easeOut" }}>{tableRow}</Effect>
    : tableRow;
}

function EvidenceTable({ headings, rows, highlighted = [] }) {
  return <Table>
    <TableHeader><TableRow>{headings.map((label, index) => <TableHead key={index}>{label}</TableHead>)}</TableRow></TableHeader>
    <TableBody>{rows.map((row, i) => <TableRow key={i} data-state={highlighted.includes(i) ? "selected" : undefined}>
      {row.map((value, j) => j === 0 && highlighted.includes(i)
        ? <TableCell className="border-s-2 border-primary font-medium whitespace-normal" key={j}>{value}</TableCell>
        : <TableCell className="whitespace-normal" key={j}>{value}</TableCell>)}
    </TableRow>)}</TableBody>
  </Table>;
}

const reportChartConfig = {
  value: { label: "Значение", theme: { light: "var(--chart-4)", dark: "var(--chart-1)" } },
};

const quarterChartSize = { width: 300, height: 128 };
const arrearsChartConfig = { value: { label: "Просрочка, млн ₽", color: "var(--destructive)" } };
const debtChartConfig = { value: { label: "Долг покупателей, млн ₽", theme: reportChartConfig.value.theme } };
const coverageChartConfig = { complete: { label: "Есть данные за сентябрь", theme: reportChartConfig.value.theme } };

function QuarterArrearsChart({ points }) {
  return <figure aria-label={points.map(({ label, value }) => label + " — " + format(value) + " млн ₽").join(", ")}>
    <ChartContainer config={arrearsChartConfig} className="aspect-auto h-32 w-full" initialDimension={quarterChartSize}>
      <BarChart accessibilityLayer data={points} margin={{ top: 20, right: 8, bottom: 0, left: 8 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="label" tick={{ fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} tickMargin={8} />
        <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
        <Bar dataKey="value" fill="var(--color-value)" radius={5} maxBarSize={62} isAnimationActive={false}>
          <LabelList position="top" offset={7} className="fill-foreground" formatter={value => format(value) + "\u00a0млн\u00a0₽"} />
        </Bar>
      </BarChart>
    </ChartContainer>
  </figure>;
}

function QuarterDebtChart({ points }) {
  return <figure aria-label={"Долг покупателей «Вектор-Торг». " + points.map(({ label, value }) => label + " — " + format(value) + " млн ₽").join(", ")}>
    <ChartContainer config={debtChartConfig} className="aspect-auto h-32 w-full" initialDimension={quarterChartSize}>
      <LineChart accessibilityLayer data={points} margin={{ top: 19, right: 24, bottom: 0, left: 24 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="label" tick={{ fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} tickMargin={8} padding={{ left: 24, right: 24 }} />
        <YAxis domain={[0, "dataMax"]} tickCount={4} hide />
        <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
        <Line dataKey="value" type="linear" stroke="var(--color-value)" strokeWidth={2}
          dot={{ fill: "var(--color-value)" }} activeDot={{ r: 5 }} isAnimationActive={false}>
          <LabelList position="top" offset={8} className="fill-foreground" formatter={value => format(value) + "\u00a0млн\u00a0₽"} />
        </Line>
      </LineChart>
    </ChartContainer>
  </figure>;
}

function QuarterCoverageChart({ complete, total }) {
  return <figure aria-label={"Данные за сентябрь есть у " + complete + " из " + total + " компаний"}>
    <ChartContainer aria-hidden="true" config={coverageChartConfig} className="aspect-auto h-32 w-full" initialDimension={quarterChartSize}>
      <RadialBarChart data={[{ complete, fill: "var(--color-complete)" }]} startAngle={90} endAngle={-270} innerRadius={45} outerRadius={58}>
        <PolarAngleAxis type="number" domain={[0, total]} tick={false} axisLine={false} />
        <RadialBar dataKey="complete" background={{ fill: "var(--muted)" }} cornerRadius={6} isAnimationActive={false} />
        <PolarRadiusAxis tick={false} tickLine={false} axisLine={false}>
          <Label content={({ viewBox }) => viewBox && "cx" in viewBox &&
            <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
              <tspan className="fill-muted-foreground text-xs">сентябрь</tspan>
            </text>
          } />
        </PolarRadiusAxis>
      </RadialBarChart>
    </ChartContainer>
  </figure>;
}

function QuarterHighlightChart({ type, ...data }) {
  if (type === "bar") return <QuarterArrearsChart {...data} />;
  if (type === "line") return <QuarterDebtChart {...data} />;
  return <QuarterCoverageChart {...data} />;
}

function CatalogActionCard({ icon: Icon, title, description, onClick }) {
  const titleId = React.useId();
  const descriptionId = React.useId();
  return <Card size="sm" className="relative min-h-32">
    <Button variant="ghost" className="absolute inset-0 size-full rounded-xl focus-visible:ring-inset"
      aria-labelledby={titleId} aria-describedby={descriptionId} onClick={onClick} />
    <CardHeader className="pointer-events-none relative flex flex-1 flex-col items-start justify-between gap-4">
      <Badge variant="secondary" className="size-8 rounded-lg px-0" aria-hidden="true"><Icon /></Badge>
      <div className="grid gap-1">
        <CardTitle id={titleId}>{title}</CardTitle>
        <CardDescription id={descriptionId}>{description}</CardDescription>
      </div>
    </CardHeader>
  </Card>;
}

function ReportChart({ bars, unit, initialView = "horizontal", onViewChange, table }) {
  const [localView, setLocalView] = useState(initialView);
  const view = onViewChange ? initialView : localView;
  const data = bars.map(([company, value]) => ({ company, value }));
  const max = Math.max(0, ...data.map(({ value }) => value));
  const min = Math.min(0, ...data.map(({ value }) => value));
  const signed = data.some(({ value }) => value < 0);
  const horizontal = view === "horizontal";
  const height = horizontal ? Math.max(108, 30 * data.length + 36) : 192;
  const span = max - min || 1;
  const domain = [signed ? min - span * .1 : 0, max + span * .22];
  const ticks = getNiceTickValues(domain, 6, true, "snap125").filter(value => value >= domain[0] && value <= domain[1]);
  const formatTick = value => format(value, 2);
  const displayValue = value => format(value) + unit;
  return <div className="flex min-w-0 flex-col gap-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h3 className="text-sm font-medium">{view === "table" ? "Таблица" : "График"}{unit && <span className="text-xs font-normal text-muted-foreground"> · {unit.trim()}</span>}</h3>
      <ToggleGroup value={[view]} onValueChange={([next]) => next && (onViewChange ?? setLocalView)(next)} variant="outline" size="sm" spacing={0} aria-label="Вид графика">
        <ToggleGroupItem value="horizontal">Полосы</ToggleGroupItem>
        <ToggleGroupItem value="vertical">Столбцы</ToggleGroupItem>
        <ToggleGroupItem value="table">Таблица</ToggleGroupItem>
      </ToggleGroup>
    </div>
    {view === "table" ? (table ?? <EvidenceTable headings={["Показатель", "Значение"]} rows={bars.map(([label, value]) => [label, displayValue(value)])} />)
      : <figure aria-label="Сравнение показателей">
        <ChartContainer config={reportChartConfig} className="aspect-auto w-full" style={{ height }} initialDimension={{ width: 460, height }}>
          <BarChart accessibilityLayer data={data} layout={horizontal ? "vertical" : "horizontal"}
            margin={{ top: 8, right: 18, bottom: 2, left: 0 }}>
            <CartesianGrid horizontal={!horizontal} vertical={horizontal} stroke="var(--border)" />
            {horizontal ? <XAxis type="number" domain={domain} ticks={ticks} tickFormatter={formatTick} tickLine={false} axisLine={false} />
              : <XAxis type="category" dataKey="company" tickMargin={8} tickLine={false} axisLine={false} />}
            {horizontal ? <YAxis type="category" dataKey="company" width={111} tickMargin={8} tickLine={false} axisLine={false} />
              : <YAxis type="number" domain={domain} width={44} ticks={ticks} tickFormatter={formatTick} tickLine={false} axisLine={false} />}
            {signed && <ReferenceLine x={horizontal ? 0 : undefined} y={horizontal ? undefined : 0} stroke="var(--border)" />}
            <ChartTooltip cursor={false} content={<ChartTooltipContent labelFormatter={(_, payload) => payload[0]?.payload?.company}
              formatter={value => displayValue(Number(value))} />} />
            <Bar dataKey="value" fill="var(--color-value)" barSize={horizontal ? 14 : 28} radius={3} isAnimationActive={false}>
              {!signed && <LabelList dataKey="value" position={horizontal ? "right" : "top"} className="fill-foreground" formatter={value => format(value)} />}
            </Bar>
          </BarChart>
        </ChartContainer>
        <ul className="sr-only">
          {data.map(({ company, value }) => <li key={company}>{company} {displayValue(value)}</li>)}
        </ul>
      </figure>}
  </div>;
}

const reportBlockLabels = { text: "Вывод", stats: "Показатели", bars: "График", rows: "Таблица", note: "Примечание", nextStep: "Рекомендация" };
const reportDragType = "application/x-vector-report-block";
const dataBlocks = ["stats", "bars", "rows"];
const defaultBlocks = data => dataBlocks.filter(key => data[key]?.length && (key !== "rows" || !data.bars));
const answerTime = new Intl.DateTimeFormat("ru-RU", { hour: "2-digit", minute: "2-digit" });
const answerDate = new Intl.DateTimeFormat("ru-RU", { dateStyle: "long", timeStyle: "short" });
const savedReportDate = new Intl.DateTimeFormat("ru-RU", { dateStyle: "medium" });

function responseBlocks(response) {
  const { key, data, editorial, source, answer, scope, followUp, fileReportId, fileMode } = response;
  if (editorial?.composition) return editorial.composition.map(block => ({ ...block, id: key + "/" + block.id }));
  const blockOrigin = { sourceId: source?.id, answer, scope, followUp, fileReportId, fileMode };
  const kinds = ["text", ...(editorial?.blocks ?? defaultBlocks(data)),
    ...(data.note ? ["note"] : []), ...(data.nextStep ? ["nextStep"] : [])];
  return kinds.map(kind => ({
    id: key + "/" + kind,
    kind, origin: blockOrigin,
    data: kind === "text" ? { title: editorial?.title ?? data.title, text: editorial?.text ?? data.text }
      : kind === "bars" ? { bars: data.bars, unit: data.unit }
      : kind === "rows" ? { headings: data.headings, rows: data.rows }
      : { [kind]: data[kind] },
  }));
}

function blockText({ kind, data, origin }) {
  if (kind === "text") return [data.title, data.text].filter(Boolean).join("\n\n");
  if (kind === "note") return data.note;
  if (kind === "nextStep") {
    const { action, detail } = nextStepContent(data.nextStep);
    return [nextStepQuestion(origin?.answer), action, detail].filter(Boolean).join("\n");
  }
  if (kind === "stats") return data.stats.map(([label, value]) => label + " — " + value).join("\n");
  if (kind === "bars") return data.bars.map(([label, value]) => label + " — " + format(value) + data.unit).join("\n");
  return [data.headings, ...data.rows].map(row => row.join("\t")).join("\n");
}

function ReplyAction({ label, icon: Icon, pressed, onClick }) {
  return <Tooltip disableHoverablePopup>
    <TooltipTrigger render={<Button type="button" variant={pressed ? "secondary" : "ghost"} size="icon-xs"
      aria-label={label} aria-pressed={pressed} onClick={onClick} />}><Icon /></TooltipTrigger>
    <TooltipContent className="pointer-events-none">{label}</TooltipContent>
  </Tooltip>;
}

function ReplyToolbar({ timestamp, rating, reading, onCopy, onRate, onSpeak, onSources, onEdit, editLabel }) {
  return <div className="reply-actions flex min-w-0 items-center gap-2 text-muted-foreground">
    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-1" role="group" aria-label="Действия с ответом">
    {onSources && <Button data-guide="evidence" size="sm" variant="ghost" onClick={onSources}><FileText data-icon="inline-start" />На чём основан вывод</Button>}
    {onEdit && <Button size="sm" variant="ghost" onClick={onEdit}><Plus data-icon="inline-start" />{editLabel}</Button>}
    <ReplyAction icon={Copy} label="Копировать ответ" onClick={onCopy} />
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button type="button" variant="ghost" size="icon-xs" aria-label="Ещё действия с ответом" />}>
        <MoreHorizontal />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-auto min-w-44">
        <DropdownMenuGroup>
          <DropdownMenuCheckboxItem closeOnClick checked={rating === "up"} onCheckedChange={() => onRate("up")}><ThumbsUp />Полезно</DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem closeOnClick checked={rating === "down"} onCheckedChange={() => onRate("down")}><ThumbsDown />Не помогло</DropdownMenuCheckboxItem>
          <DropdownMenuItem onClick={onSpeak}>{reading ? <Square /> : <Volume2 />}{reading ? "Остановить озвучивание" : "Прочитать вслух"}</DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
    </div>
    <AnswerTime timestamp={timestamp} />
  </div>;
}

function AnswerBlock({ block, onChartViewChange }) {
  const { kind, data } = block;
  if (kind === "text") return <>
    {block.edited && <Badge variant="outline" className="mb-2">Отредактировано</Badge>}
    {data.title && <h2 className="text-lg font-semibold">{data.title}</h2>}
    {data.text && <p className="mt-2 max-w-[72ch] text-sm leading-6 whitespace-pre-line"><FormattedReportText value={data.text} runs={data.runs} /></p>}
  </>;
  if (kind === "note") return <Alert role="note"><AlertDescription>{data.note}</AlertDescription></Alert>;
  if (kind === "nextStep") {
    const { action, detail } = nextStepContent(data.nextStep);
    return <div className="grid gap-2">
      <p className="text-sm leading-6">{nextStepQuestion(block.origin?.answer)}</p>
      <Alert role="note" className="gap-y-1 px-3 py-2.5">
        <ListChecks />
        {action && <AlertTitle className="font-semibold">{action}</AlertTitle>}
        <AlertDescription className="leading-6">{detail}</AlertDescription>
      </Alert>
    </div>;
  }
  if (kind === "stats") return <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))] gap-3">
        {data.stats.map(([label, value]) => <Card key={label} size="sm" className="border ring-0">
          <CardContent><dl><dt className="text-xs text-muted-foreground">{label}</dt><dd className="numeric text-lg font-semibold">{value}</dd></dl></CardContent>
        </Card>)}
      </div>;
  const table = kind === "rows" ? <EvidenceTable headings={data.headings} rows={data.rows} /> : undefined;
  const series = kind === "bars" ? data : data.view && reportTableSeries(data.headings, data.rows);
  return <Card size="sm" className="border ring-0">
    {!series && <CardHeader><h3 className="text-sm font-medium">Таблица</h3></CardHeader>}
    <CardContent>{series ? <ReportChart bars={series.bars} unit={series.unit} initialView={data.view}
      onViewChange={onChartViewChange} table={table} /> : table}</CardContent>
    {block.edited && <CardContent><Badge variant="outline">Отредактировано</Badge></CardContent>}
  </Card>;
}

function AnswerTime({ timestamp }) {
  if (!Number.isFinite(timestamp)) return null;
  const time = new Date(timestamp);
  return <time dateTime={time.toISOString()} title={answerDate.format(time)} className="shrink-0 text-xs tabular-nums text-muted-foreground">{answerTime.format(time)}</time>;
}

function Answer({ response, draggable }) {
  return <div className="thread-answer">
    {responseBlocks(response).map(block => <div key={block.id} className="answer-block min-w-0" data-block-kind={block.kind} draggable={draggable || undefined}
      onDragStart={draggable ? event => {
        event.dataTransfer.effectAllowed = "copy";
        event.dataTransfer.setData(reportDragType, block.id);
      } : undefined}>
      <AnswerBlock block={block} />
    </div>)}
  </div>;
}

function useAttachmentUrl(file, type) {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    if (!type) return;
    let active = true;
    let objectUrl;
    Promise.resolve(filesInSession.get(file.id) || fileAccess(file.id)).then(blob => {
      if (!active || !blob) return;
      objectUrl = URL.createObjectURL(new Blob([blob], { type }));
      setUrl(objectUrl);
    });
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [file.id, type]);
  return url;
}

function ChatAttachment({ file, onOpen, onDownload }) {
  const image = useAttachmentUrl(file, file.imageType);
  const Icon = reportIcons[file.type] ?? PaperclipIcon;
  return <Attachment size="sm" className="max-w-64">
    <AttachmentMedia variant={image ? "image" : "icon"}>
      {image ? <img src={image} alt="" /> : <Icon />}
    </AttachmentMedia>
    <AttachmentContent>
      <AttachmentTitle title={file.filename ?? file.name}>{file.filename ?? file.name}</AttachmentTitle>
      <AttachmentDescription>{file.imageType ? "Фото" : types[file.type] + " отчёт"}</AttachmentDescription>
    </AttachmentContent>
    <AttachmentTrigger aria-label={"Открыть «" + (file.filename ?? file.name) + "»"} onClick={onOpen} />
    {file.filename && <AttachmentActions><AttachmentAction aria-label={"Скачать «" + file.filename + "»"}
      onClick={onDownload}><Download /></AttachmentAction></AttachmentActions>}
  </Attachment>;
}

function PhotoPreview({ file, onClose }) {
  const url = useAttachmentUrl(file, file.imageType);
  return <Dialog open onOpenChange={open => { if (!open) onClose(); }}>
    <DialogContent className="sm:max-w-2xl">
      <DialogHeader><DialogTitle>{file.filename}</DialogTitle><DialogDescription>Фото из чата</DialogDescription></DialogHeader>
      {url && <img src={url} alt={file.filename} className="max-h-[70dvh] w-full rounded-lg object-contain" />}
    </DialogContent>
  </Dialog>;
}

function PdfPreview({ report }) {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    let active = true;
    let objectUrl;
    Promise.resolve(filesInSession.get(report.id) || fileAccess(report.id)).then(file => {
      if (!file || !active) return;
      objectUrl = URL.createObjectURL(new Blob([file], { type: "application/pdf" }));
      setUrl(objectUrl);
    });
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [report.id]);
  return url && <Card size="sm">
    <CardContent>
      <object data={url} type="application/pdf" aria-label={report.filename} className="h-[60dvh] w-full">
        <p className="text-muted-foreground">В этом браузере PDF можно открыть после скачивания.</p>
      </object>
    </CardContent>
  </Card>;
}

function EditableReportBlock({ block, onChange }) {
  const { kind, data } = block;
  const changeView = view => onChange({ ...data, view });
  if (kind === "text") return <div className="flex flex-col gap-2">
    <InlineReportText as="h4" label="Заголовок вывода" value={data.title} className="font-semibold" onChange={title => onChange({ ...data, title })} />
    <InlineReportText label="Текст вывода" value={data.text} runs={data.runs} multiline limit={1600}
      className="text-sm leading-6" onChange={(text, runs) => onChange({ ...data, text, runs })} />
  </div>;
  if (kind === "rows") {
    const table = <Table>
      <TableHeader><TableRow>{data.headings.map((label, index) => <TableHead key={index}>{label}</TableHead>)}</TableRow></TableHeader>
      <TableBody>{data.rows.map((row, i) => <TableRow key={i}>
        {data.headings.map((label, j) => <TableCell key={j} className="min-w-24 whitespace-normal">
          <InlineReportText label={label + ", строка " + (i + 1)} value={String(row[j] ?? "")}
            onChange={value => onChange({ ...data, rows: data.rows.map((item, index) => index === i
              ? data.headings.map((_, column) => column === j ? value : item[column]) : item) })} />
        </TableCell>)}
      </TableRow>)}</TableBody>
    </Table>;
    const series = reportTableSeries(data.headings, data.rows);
    return <Card size="sm" className="border ring-0"><CardContent>{series
      ? <ReportChart {...series} initialView={data.view ?? "table"} onViewChange={changeView} table={table} />
      : table}</CardContent></Card>;
  }
  return <AnswerBlock block={block} onChartViewChange={kind === "bars" ? changeView : undefined} />;
}

function ReportBuilder({ draft, candidates, parents, savedReports, onChange, onAdd, onSave, onPreview, onClose }) {
  const [over, setOver] = useState(false);
  const valid = draft.name.trim() && draft.blocks.length && draft.blocks.every(block =>
    block.kind !== "text" || block.data.title?.trim() || block.data.text?.trim());
  return <form className="flex min-h-0 flex-1 flex-col" onSubmit={event => {
    event.preventDefault();
    if (valid) onSave();
  }}>
    <div className="report-builder-scroll min-h-0 flex-1 overflow-y-auto px-4 pb-4">
      <div className="report-builder-layout gap-5">
        <div className="flex min-w-0 flex-col gap-5">
          <InlineReportText as="h3" label="Название отчёта" value={draft.name} limit={90}
            className="text-xl font-semibold" onChange={name => onChange({ name })} />
          <div className="flex flex-col gap-3" data-report-drop-target data-drag-over={over || undefined}
            onDragOver={event => {
              if (!event.dataTransfer.types.includes(reportDragType)) return;
              event.preventDefault();
              event.dataTransfer.dropEffect = "copy";
              setOver(true);
            }}
            onDragLeave={event => { if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) setOver(false); }}
            onDrop={event => {
              event.preventDefault();
              setOver(false);
              const id = event.dataTransfer.getData(reportDragType);
              const block = candidates.find(item => item.id === id);
              if (block) onAdd(block);
            }}>
            {draft.blocks.map(block => <div key={block.id} className="flex min-w-0 flex-col gap-2">
              <div className="flex items-center gap-2 text-muted-foreground">
                {block.kind !== "text" && block.kind !== "nextStep" && <span className="text-xs font-medium">{reportBlockLabels[block.kind]}</span>}
                <Button type="button" variant="ghost" size="icon-xs" className="ml-auto" aria-label={"Убрать блок «" + reportBlockLabels[block.kind] + "»"}
                  onClick={() => onChange({ blocks: draft.blocks.filter(item => item.id !== block.id) })}><X /></Button>
              </div>
              <EditableReportBlock block={block} onChange={data => onChange({ blocks: draft.blocks.map(item =>
                item.id === block.id ? { ...item, edited: item.edited || Object.keys(data).some(key => key !== "view" && data[key] !== item.data[key]), data } : item) })} />
            </div>)}
            <Empty className="min-h-24 flex-none gap-2 border border-dashed p-3 md:p-4">
              <EmptyHeader><EmptyDescription>Перетащите блок из ответа</EmptyDescription></EmptyHeader>
            </Empty>
          </div>
        </div>
        <aside className="flex min-w-0 flex-col gap-2" aria-label="Последние отчёты">
          <h3 className="text-sm font-medium">Последние отчёты</h3>
          {savedReports.length ? savedReports.map(report => <Button key={report.id} type="button" variant="secondary"
              className="h-auto w-full justify-start px-2.5 py-1.5" onClick={event => onPreview(event.currentTarget, report)}>
              <span className="grid min-w-0 text-left"><span className="whitespace-normal" title={report.name}>{report.name}</span>
                <span className="whitespace-normal text-xs text-muted-foreground">{report.savedAt ? savedReportDate.format(report.savedAt) : report.period}</span>
              </span>
            </Button>) : <p className="text-xs text-muted-foreground">Пока нет сохранённых отчётов</p>}
        </aside>
      </div>
    </div>
    <Separator />
    <SheetFooter className="gap-3">
      <FieldGroup><Field>
        <FieldLabel htmlFor="draft-parent-report">Связать с исходным отчётом</FieldLabel>
        <NativeSelect className="w-full" id="draft-parent-report" value={draft.parentId ?? ""} onChange={event => onChange({ parentId: event.target.value })}>
          <NativeSelectOption value="">Самостоятельный отчёт</NativeSelectOption>
          {parents.map(report => <NativeSelectOption key={report.id} value={report.id}>{report.name}</NativeSelectOption>)}
        </NativeSelect>
      </Field></FieldGroup>
      <div className="flex flex-wrap justify-end gap-2">
        <Button type="button" variant="outline" onClick={onClose}>Закрыть</Button>
        <Button type="submit" disabled={!valid}><Save data-icon="inline-start" />
          {draft.base.existingId ? "Сохранить изменения" : "Сохранить отчёт"}
        </Button>
      </div>
    </SheetFooter>
  </form>;

}

function SourceReview({ panel, saved, onSave, onUseCorrection }) {
  const [disagree, setDisagree] = useState(saved?.verdict === "incorrect");
  const [mode, setMode] = useState(saved?.correction?.kind ?? "text");
  const [changes, setChanges] = useState(() => saved?.correction ? { [saved.correction.kind]: saved.correction.data } : {});
  const [comment, setComment] = useState(saved?.comment ?? "");
  const [notice, setNotice] = useState("");
  const hasRows = Boolean(panel.data.rows?.length);
  const original = mode === "rows" ? { headings: panel.data.headings, rows: panel.data.rows }
    : panel.block?.kind === "text" ? panel.block.data : { title: panel.data.title, text: panel.data.text };
  const correction = changes[mode] && {
    id: panel.reviewKey + "/" + panel.key + "/correction", kind: mode,
    origin: panel.block.origin, data: changes[mode], edited: true,
  };
  return <section className="flex flex-col gap-3" aria-label="Проверка вывода">
    <Separator />
    <h3 className="text-sm font-medium">Вы согласны с выводом?</h3>
    <div className="flex flex-wrap gap-2">
      <Button variant={saved?.verdict === "correct" && !disagree ? "secondary" : "outline"} size="sm"
        aria-pressed={saved?.verdict === "correct" && !disagree} onClick={() => {
          setDisagree(false); onSave({ verdict: "correct" }); setNotice("Оценка сохранена.");
        }}><ThumbsUp data-icon="inline-start" />Вывод верный</Button>
      <Button variant={disagree ? "secondary" : "outline"} size="sm" aria-pressed={disagree}
        onClick={() => { setDisagree(!disagree); setNotice(""); }}><ThumbsDown data-icon="inline-start" />Есть ошибка</Button>
    </div>
    {disagree && <>
      {hasRows && <ToggleGroup variant="outline" size="sm" value={[mode]} onValueChange={([next]) => next && setMode(next)}
        aria-label="Что исправить"><ToggleGroupItem value="text">Вывод</ToggleGroupItem><ToggleGroupItem value="rows">Таблицу</ToggleGroupItem></ToggleGroup>}
      <EditableReportBlock block={{ kind: mode, data: changes[mode] ?? original }}
        onChange={data => { setChanges(previous => ({ ...previous, [mode]: data })); setNotice(""); }} />
      <FieldGroup><Field>
        <FieldLabel htmlFor="source-review-comment">Что неверно?</FieldLabel>
        <Textarea id="source-review-comment" value={comment} onChange={event => { setComment(event.target.value); setNotice(""); }} rows={2} maxLength={1000} />
      </Field></FieldGroup>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" disabled={!comment.trim() && !correction} onClick={() => {
          onSave({ verdict: "incorrect", comment: comment.trim(), correction });
          setNotice("Замечание сохранено.");
        }}>Сохранить замечание</Button>
        {correction && <Button variant="outline" size="sm" onClick={event => onUseCorrection(event.currentTarget, correction)}>В черновик</Button>}
      </div>
    </>}
    {notice && <p role="status" className="text-xs text-muted-foreground">{notice}</p>}
  </section>;
}

function ReportPanel({ panel, inline, onClose, builder, onDownload, onExport, onEdit, returnFocus,
  onSelectSource, review, onSaveReview, onUseCorrection, onResume }) {
  const editor = panel.mode === "edit";
  const preview = panel.mode === "preview";
  const scrollRegion = useRef(null);
  const closeButton = useRef(null);
  useEffect(() => {
    if (inline) closeButton.current?.focus({ preventScroll: true });
    const scroll = scrollRegion.current;
    if (!scroll || editor || preview) return;
    const row = scroll.querySelector("tr[data-state=selected]");
    if (row && row.getBoundingClientRect().bottom > scroll.getBoundingClientRect().bottom) {
      scroll.scrollTop += row.getBoundingClientRect().top - scroll.getBoundingClientRect().top;
    }
  }, [inline, editor, preview, panel.key]);
  const importedSource = panel.source?.type === "imported";
  const pdfSource = importedSource && /\.pdf$/i.test(panel.source.filename);
  const evidence = !editor && !preview ? reportEvidence(panel.answer, panel.scope, panel.data) : null;
  const sample = panel?.fileReportId && panel.source?.sample;
  const sourceExcerpt = sample ? {
    label: "Фрагмент исходного файла",
    headings: sample.headers,
    rows: sample.rows,
    highlighted: sample.rows.map((_, index) => index),
    explanation: panel.fileMode === "totals"
      ? "Показаны первые строки загруженного файла. Суммы рассчитаны по всем его строкам."
      : "Выделены строки исходного файла, показанные в ответе.",
  } : evidence;
  const title = editor ? "Собрать отчёт" : preview ? "Просмотр отчёта" : "На чём основан вывод";
  const Title = inline ? "h2" : SheetTitle;
  const Description = inline ? "p" : SheetDescription;
  const headerDescription = preview ? panel.name : panel.source?.name ?? "Исходная сводка задания";
  const content = <>
      <SheetHeader>
        <Title className={editor ? "pr-10 text-xl font-semibold" : "pr-10 text-base font-medium"}>{title}</Title>
        {!editor && <Description className="text-sm text-muted-foreground">{headerDescription}</Description>}
      </SheetHeader>
      {inline ? <Button ref={closeButton} variant="ghost" size="icon-sm" className="absolute top-3 right-3" aria-label="Закрыть панель" onClick={onClose}><X /></Button>
        : <SheetClose render={<Button variant="ghost" size="icon-sm" className="absolute top-3 right-3" aria-label="Закрыть панель" />}><X /></SheetClose>}
      {editor ? builder : <div ref={scrollRegion} className="min-h-0 flex-1 overflow-auto px-4 pb-4">
        {preview ? <div className="flex flex-col gap-4">
          {onResume && <Button variant="outline" size="sm" className="w-fit" onClick={onResume}>Вернуться к черновику</Button>}
          {panel.existingId && <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => onExport(panel.reportId)}>
              <Download data-icon="inline-start" />Скачать PDF
            </Button>
            <Button variant="outline" size="sm" onClick={onEdit}>
              <Pencil data-icon="inline-start" />Редактировать отчёт
            </Button>
          </div>}
          {pdfSource && <PdfPreview report={panel.source} />}
          <Answer response={panel} />
          {importedSource && <Button variant="outline" className="w-fit" onClick={() => onDownload(panel.source)}>Скачать исходный файл</Button>}
        </div> : <div className="flex flex-col gap-4">
          {panel.sources?.length > 1 && <FieldGroup><Field>
            <FieldLabel htmlFor="evidence-source">Источник вывода</FieldLabel>
            <NativeSelect className="w-full" id="evidence-source" value={panel.key} onChange={event => onSelectSource(event.target.value)}>
              {panel.sources.map(source => <NativeSelectOption key={source.key} value={source.key}>
                {source.source?.name ?? source.data.title}
              </NativeSelectOption>)}
            </NativeSelect>
          </Field></FieldGroup>}
          {pdfSource && <PdfPreview report={panel.source} />}
          {sourceExcerpt.headings && <Card size="sm">
            <CardHeader><h3 className="text-sm font-medium">{sourceExcerpt.label}</h3></CardHeader>
            <CardContent><EvidenceTable headings={sourceExcerpt.headings} rows={sourceExcerpt.rows} highlighted={sourceExcerpt.highlighted} /></CardContent>
          </Card>}
          <div className="flex flex-col gap-2">
            <h3 className="text-sm font-medium">Как получен вывод</h3>
            {panel.edited && <p className="text-muted-foreground">Формулировка отредактирована вручную. Ниже приведено обоснование исходного ответа.</p>}
            {sourceExcerpt.explanation && <p className="leading-relaxed">{sourceExcerpt.explanation}</p>}
            {(panel.data.detail || panel.data.note) && <p className="leading-relaxed text-muted-foreground">{panel.data.detail ?? panel.data.note}</p>}
            {panel.data.detail && panel.data.note && <Alert role="note"><AlertDescription>{panel.data.note}</AlertDescription></Alert>}
          </div>
          {importedSource && <Button variant="outline" className="w-fit" onClick={() => onDownload(panel.source)}>Скачать исходный файл</Button>}
          {panel.reviewKey && <SourceReview key={panel.key} panel={panel} saved={review} onSave={onSaveReview} onUseCorrection={onUseCorrection} />}
        </div>}
      </div>}
  </>;
  return inline ? <aside aria-label={title} className="relative m-2 ml-1 flex h-[calc(100%-1rem)] min-w-0 flex-col gap-4 rounded-xl bg-sidebar text-sm text-sidebar-foreground"
    onKeyDown={event => { if (event.key === "Escape" && !event.defaultPrevented) onClose(); }}>
    {content}
  </aside> : <Sheet open onOpenChange={open => { if (!open) onClose(); }}>
    <SheetContent aria-label={title} side="right" showCloseButton={false}
      className="report-workspace-panel motion-reduce:transition-none" finalFocus={() => returnFocus.current?.isConnected ? returnFocus.current : false}>
      {content}
    </SheetContent>
  </Sheet>;
}

const clarificationTopics = ["Причины просрочки", "Налоговая нагрузка", "Выручка", "Пени", "Общие контрагенты"];
const clarificationOptions = {
  revenue: [{ value: "group", label: "Вся группа" }, { value: "trade", label: "Только Вектор-Торг" }],
  topic: clarificationTopics.map((label, index) => ({ value: String(index), label })),
};
const guideSteps = [
  { anchor: "demo-report", fallback: "catalog", title: "Откройте сводку группы", text: "Нажмите «Финансовая сводка группы „Вектор“» в таблице. Чат откроется с приветствием, а сводка уже будет выбрана для диалога." },
  { anchor: "question", title: "Задайте или уточните вопрос", text: "Выберите один из пяти вопросов или напишите свой. После ответа нажмите «Уточнить», чтобы разобрать нужную деталь." },
  { anchor: "evidence", fallback: "question", title: "Проверьте вывод и следующий шаг", text: "Под выводом и графиком или таблицей предложено конкретное действие. Нажмите «На чём основан вывод», чтобы открыть исходные строки и расчёт." },
  { anchor: "builder", fallback: "question", title: "Сохраните разбор", text: "Нажмите «Собрать отчёт», перетащите блоки из ответа и отредактируйте текст прямо в документе. После сохранения отчёт можно скачать в PDF." },
];
const uploadGuideSteps = [
  { anchor: "catalog", title: "Откройте чат по своему отчёту", text: "Загрузите файл в каталог и нажмите на его название в таблице. В чате отчёт уже выбран. Доступные действия появятся под приветствием." },
  { anchor: "new-chat", title: "Начните новый чат", text: "В общем чате нажмите «Выбрать отчёт», чтобы добавить документ из каталога или загрузить новый." },
];

function WorkspaceGuide({ step, onStep, route, hasDemo }) {
  const [anchor, setAnchor] = useState(null);
  const steps = hasDemo ? guideSteps : uploadGuideSteps;
  const item = steps[step];
  useEffect(() => {
    if (!item) { setAnchor(null); return; }
    const target = document.querySelector('[data-guide="' + item.anchor + '"]')
      ?? (item.fallback ? document.querySelector('[data-guide="' + item.fallback + '"]') : null);
    target?.scrollIntoView({ block: "nearest" });
    target?.setAttribute("data-guide-active", "");
    setAnchor(target);
    return () => target?.removeAttribute("data-guide-active");
  }, [item, route]);
  return <Popover open={step !== null} onOpenChange={open => onStep(open ? 0 : null)}>
    <PopoverTrigger render={<Button type="button" variant="outline" size="icon" aria-label="Инструкция по работе"
      className={"fixed right-4 z-20 rounded-full bg-background shadow-sm " + (route.page === "chat" ? "bottom-40 sm:bottom-4" : "bottom-4")} />}><CircleHelp /></PopoverTrigger>
    {item && <PopoverContent anchor={anchor?.isConnected ? anchor : undefined} side="top" align="end" sideOffset={10}>
      <PopoverHeader>
        <PopoverTitle>{item.title}</PopoverTitle><PopoverDescription>{item.text}</PopoverDescription>
      </PopoverHeader>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-muted-foreground">{step + 1} из {steps.length}</span>
        <div className="flex gap-1">
          <Button size="sm" variant="ghost" onClick={() => onStep(null)}>Закрыть</Button>
          <Button size="sm" onClick={() => onStep(step + 1 === steps.length ? null : step + 1)}>
            {step + 1 === steps.length ? "Готово" : "Далее"}
          </Button>
        </div>
      </div>
    </PopoverContent>}
  </Popover>;
}
function ChatQuestionnaire({ title, choices, onChoose }) {
  return <Questionnaire className="thread-clarification" items={[{ name:"option", required:true, choices }]} onSubmit={event => {
    event.preventDefault();
    const choice = new FormData(event.currentTarget).get("option");
    if (choice) onChoose(choice);
  }}>
    <QuestionnaireItem name="option" required>
      <QuestionnaireTitle>{title}</QuestionnaireTitle>
      <QuestionnaireDescription>Выберите один вариант.</QuestionnaireDescription>
      <QuestionnaireChoices>{choices.map(choice => <QuestionnaireChoice key={choice.value} value={choice.value}>{choice.label}</QuestionnaireChoice>)}</QuestionnaireChoices>
      <QuestionnaireError />
    </QuestionnaireItem>
    <QuestionnaireActions><QuestionnaireSubmit size="sm">Продолжить</QuestionnaireSubmit></QuestionnaireActions>
  </Questionnaire>;
}

function ChatClarification({ kind, resolved, onChoose }) {
  const title = kind === "revenue" ? "Чью выручку сравнить за II и III кварталы?" : "Какой показатель вы хотите посмотреть?";
  if (resolved) return <p className="text-sm text-muted-foreground">{title}</p>;
  return <ChatQuestionnaire title={title} choices={clarificationOptions[kind]} onChoose={onChoose} />;
}

function ChatFollowUp({ topic, onChoose, quickActions }) {
  const [mode, setMode] = useState(null);
  const options = useRef(null);
  const choices = reportFollowUps[topic];
  useEffect(() => { options.current?.scrollIntoView({ block: "nearest" }); }, [mode]);
  return <div className="mt-2 grid gap-2">
    <p className="text-sm text-muted-foreground">Уточним этот ответ или перейдём к новому вопросу?</p>
    <div className="flex flex-wrap gap-2" role="group" aria-label="Продолжение анализа">
      <Button variant="secondary" size="sm" aria-expanded={mode === "clarify"} onClick={() => setMode(mode === "clarify" ? null : "clarify")}>Уточнить</Button>
      <Button variant="outline" size="sm" aria-expanded={mode === "new"} onClick={() => setMode(mode === "new" ? null : "new")}>Новый вопрос</Button>
    </div>
    {mode && <div ref={options}>{mode === "clarify"
      ? <ChatQuestionnaire title={topic === 2 ? "Чью выручку сравнить?" : "Что уточнить в ответе?"}
          choices={choices} onChoose={value => {
            const choice = choices.find(item => item.value === value);
            if (choice) onChoose(choice);
          }} />
      : quickActions}</div>}
  </div>;
}

function ChatMessage({ animate, align = "start", children }) {
  const reduceMotion = useReducedMotion();
  return <Effect asChild fade slide={{ direction: "up", offset: 4 }} initial={animate && !reduceMotion ? "hidden" : false}
    transition={{ duration: reduceMotion ? 0 : 0.18, ease: "easeOut" }}>
    <Message align={align} className={align === "start" ? "chat-reply" : undefined}>
      <MessageContent className={align === "start" ? "gap-3" : "gap-1"}>{children}</MessageContent>
    </Message>
  </Effect>;
}

function ReportPicker({ sections, selected, onToggle, onUpload }) {
  return <DropdownMenu>
    <DropdownMenuTrigger render={<Button variant="outline" size="sm" className="rounded-full rounded-bl-sm" />}>
      <FileText data-icon="inline-start" />Выбрать отчёт<ChevronDown data-icon="inline-end" />
    </DropdownMenuTrigger>
    <DropdownMenuContent side="top" align="start" className="w-72">
      <DropdownMenuGroup>
        <DropdownMenuItem onClick={onUpload}><FileUp />Загрузить отчёт</DropdownMenuItem>
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      {sections.length === 0 && <DropdownMenuGroup><DropdownMenuLabel>В каталоге пока нет отчётов</DropdownMenuLabel></DropdownMenuGroup>}
      {sections.map(({ id, name, rows }, index) => <React.Fragment key={id}>
        {index > 0 && <DropdownMenuSeparator />}
        <DropdownMenuGroup>
          <DropdownMenuLabel>{name}</DropdownMenuLabel>
          {rows.map(({ report, sourceName }) => {
            const Icon = reportIcons[report.type];
            return <DropdownMenuCheckboxItem key={report.id} checked={selected.includes(report.id)} closeOnClick onCheckedChange={() => onToggle(report)}
              inset={Boolean(sourceName)}><Icon /><span className="truncate">{report.name}</span></DropdownMenuCheckboxItem>;
          })}
        </DropdownMenuGroup>
      </React.Fragment>)}
    </DropdownMenuContent>
  </DropdownMenu>;
}

function ChatComposer({ value, onChange, onSubmit, onAttach, onFiles, onSearch, onVoice, focus }) {
  const formRef = useRef(null);
  const textarea = useRef(null);
  const menuTrigger = useRef(null);
  const reduceMotion = useReducedMotion();
  const canSend = value.trim().length > 0;
  useEffect(() => { if (focus) textarea.current?.focus({ preventScroll: true }); }, [focus]);

  function submit(event) {
    event.preventDefault();
    if (canSend) onSubmit(value.trim());
  }

  return <motion.form ref={formRef} layoutId={reduceMotion ? undefined : "workspace-composer"}
    transition={{ layout: { duration: .42, ease: [0.2, 0.75, 0.25, 1] } }}
    data-guide="question" onSubmit={submit} className="hero-composer w-full"
    onDragOver={event => { if (event.dataTransfer.types.includes("Files")) event.preventDefault(); }}
    onDrop={event => {
      if (!event.dataTransfer.files.length) return;
      event.preventDefault();
      onFiles(Array.from(event.dataTransfer.files));
    }}>
    <InputGroup className="bg-card! opacity-100!">
      <InputGroupTextarea
        ref={textarea}
        value={value}
        onPaste={event => {
          if (!event.clipboardData.files.length) return;
          event.preventDefault();
          onFiles(Array.from(event.clipboardData.files));
        }}
        onChange={event => onChange(event.target.value)}
        placeholder="Задайте вопрос по отчётам…"
        aria-label="Вопрос по отчётам"
        className="min-h-14"
        maxLength={500}
        onKeyDown={event => {
          if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault();
            formRef.current?.requestSubmit();
          }
        }} />
      <InputGroupAddon align="block-end" className="pt-1">
        <DropdownMenu>
          <DropdownMenuTrigger render={<InputGroupButton ref={menuTrigger} aria-label="Добавить контекст" type="button" size="icon-sm" variant="outline" />}>
            <Plus />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" side="top" className="w-56">
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={onAttach}><PaperclipIcon /> Добавить фото или документ</DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={() => onSearch(menuTrigger.current)}><GlobeIcon /> Найти отчёт или чат</DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        <div className="ml-auto flex items-center gap-1">
        {onVoice && <InputGroupButton type="button" variant="ghost" size="icon-sm" onClick={onVoice} aria-label="Голосовой ввод" title="Голосовой ввод"><Mic /></InputGroupButton>}
        <InputGroupButton type="submit" variant="default" size="icon-sm" disabled={!canSend}>
          <ArrowUp />
          <span className="sr-only">Отправить вопрос</span>
        </InputGroupButton>
        </div>
      </InputGroupAddon>
    </InputGroup>
  </motion.form>;
}

function WorkspaceBackdrop({ theme, mode }) {
  const [animated, setAnimated] = useState(false);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    function sync() { setAnimated(!preference.matches && typeof WebGL2RenderingContext !== "undefined"); }
    sync();
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, []);

  return <div className="workspace-dots" data-backdrop={mode} aria-hidden="true">
    {animated && <DotGrid dotSize={1.65} gap={16} baseColor={theme === "dark" ? "#34404c" : "#d2d2d2"}
      activeColor={theme === "dark" ? "#465e73" : "#bdbdbd"} proximity={140} strength={0.12}
      swell={0.25} opacity={0.72} glow={0.03} fade={0} intro={false} clickShock={false} dpr={1} />}
  </div>;
}

function WorkspaceSearch({ open, onOpenChange, reports, chats, reportChatTitles, onSelect, returnFocus }) {
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);
  const term = normalized(query);
  const reportResults = reports.filter(report => normalized(report.name).includes(term))
    .map(report => ({ id: report.id, title: report.name, type: types[report.type], page: "chat", report: true }));
  const chatResults = [...new Set([...Object.keys(chats), ...Object.keys(reportChatTitles)])].reverse().flatMap(id => {
    const messages = chats[id] ?? [];
    const title = reportChatTitles[id] ?? messages[0]?.text;
    const report = reports.find(item => item.id === id);
    if (!title || (term && ![title, report?.name || "", ...messages.map(message => message.text)].some(value => normalized(value).includes(term)))) return [];
    return [{ id, title, type: report?.name || "Общий чат", page: "chat" }];
  });
  const sections = [
    { title: "Чаты", entries: term ? chatResults : chatResults.slice(0, 5), Icon: MessageSquare },
    { title: "Отчёты", entries: term ? reportResults : reportResults.slice(0, 5), Icon: FileText },
  ];
  return <Dialog open={open} onOpenChange={value => {
    if (!value) setQuery("");
    onOpenChange(value);
  }}>
    <DialogContent className="workspace-search translate-x-0 translate-y-0" initialFocus={inputRef}
      finalFocus={() => returnFocus.current?.isConnected ? returnFocus.current : false}>
      <DialogHeader className="sr-only">
        <DialogTitle>Поиск по чатам и отчётам</DialogTitle>
        <DialogDescription>Введите название отчёта или текст сообщения.</DialogDescription>
      </DialogHeader>
      <Command shouldFilter={false} label="Поиск по чатам и отчётам" className="min-h-0 p-2 [&_[data-slot=command-input-wrapper]]:pr-11">
        <CommandInput ref={inputRef} aria-label="Поиск по чатам и отчётам"
          placeholder="Поиск по чатам и отчётам" value={query} onValueChange={setQuery} />
        <CommandList className="workspace-search-results max-h-none min-h-0 flex-1">
          <CommandEmpty>{term ? "Ничего не найдено." : "Пока нет чатов и отчётов."}</CommandEmpty>
          {sections.map(({ title, entries, Icon }) => entries.length > 0 && <CommandGroup key={title} heading={title}>
            {entries.map(entry => <CommandItem key={entry.id} value={title + ":" + entry.id} className="workspace-search-result"
              onSelect={() => { setQuery(""); onSelect(entry); }}>
              <Icon />
              <span className="min-w-0 flex-1 truncate">{entry.title}</span>
              <CommandShortcut className="max-w-[35%] shrink-0 truncate tracking-normal">{entry.type}</CommandShortcut>
            </CommandItem>)}
          </CommandGroup>)}
        </CommandList>
      </Command>
    </DialogContent>
  </Dialog>;
}

function SidebarChatActions({ title, onDelete, onRename, className = "" }) {
  const { isMobile } = useSidebar();
  return <DropdownMenu>
    <DropdownMenuTrigger render={<SidebarMenuAction showOnHover className={"transition-opacity motion-reduce:transition-none " + className}
      aria-label={"Действия чата: " + title} />}>
      <MoreHorizontal />
    </DropdownMenuTrigger>
    <DropdownMenuContent side={isMobile ? "bottom" : "right"} align={isMobile ? "end" : "start"}>
      <DropdownMenuGroup>
        {onRename && <DropdownMenuItem onClick={onRename}><Pencil />Переименовать чат</DropdownMenuItem>}
        <DropdownMenuItem variant="destructive" onClick={onDelete}><Trash2 /> Удалить чат</DropdownMenuItem>
      </DropdownMenuGroup>
    </DropdownMenuContent>
  </DropdownMenu>;
}

function SidebarReport({ report, title, messages, active, onChat, onDelete, onRename }) {
  const [open, setOpen] = useState(active);
  useEffect(() => { if (active) setOpen(true); }, [active]);
  const actions = <SidebarChatActions title={title} onDelete={() => onDelete(report.id, title)} onRename={() => onRename(report.id, title)} />;
  if (!messages?.length) return <SidebarMenuItem>
    <SidebarMenuButton isActive={active} onClick={() => onChat(report.id)} className="pr-7"><FileText /><span>{title}</span></SidebarMenuButton>
    {actions}
  </SidebarMenuItem>;
  return <Collapsible open={open} onOpenChange={setOpen} render={<SidebarMenuItem />}>
    <CollapsibleTrigger render={<SidebarMenuButton className="sidebar-report-trigger" />}>
      <FileText /><span className="min-w-0 flex-1 truncate">{title}</span><ChevronRight className="sidebar-report-chevron" />
    </CollapsibleTrigger>
    <CollapsibleContent>
      <SidebarMenuSub><SidebarMenuSubItem>
        <SidebarMenuSubButton className="w-full pr-7 text-left" render={<button type="button" onClick={() => onChat(report.id)} />} isActive={active}>
          <span>{messages[0].text}</span>
        </SidebarMenuSubButton>
        <SidebarChatActions title={title} onDelete={() => onDelete(report.id, title)} onRename={() => onRename(report.id, title)}
          className="top-1/2 -translate-y-1/2 group-hover/menu-sub-item:opacity-100 group-focus-within/menu-sub-item:opacity-100" />
      </SidebarMenuSubItem></SidebarMenuSub>
    </CollapsibleContent>
  </Collapsible>;
}

function SidebarEmptyChats() {
  return <Empty className="items-start p-2 text-left">
    <EmptyDescription className="text-xs">Пока нет чатов</EmptyDescription>
  </Empty>;
}

function SidebarAccount({ isMobile, theme, onThemeChange }) {
  const accountAvatar = <Avatar className="h-8 w-8 rounded-lg">
    <AvatarImage src={profileAvatar} alt="" />
    <AvatarFallback className="rounded-lg">ИА</AvatarFallback>
  </Avatar>;
  return <SidebarFooter>
    <SidebarMenu><SidebarMenuItem>
      <DropdownMenu>
        <DropdownMenuTrigger render={<SidebarMenuButton size="lg" className="group-data-[collapsible=icon]:mx-auto data-popup-open:bg-sidebar-accent data-popup-open:text-sidebar-accent-foreground" aria-label={"Аккаунт — " + profileName} />}>
          {accountAvatar}
          <div className="sidebar-label grid min-w-0 flex-1 text-left text-sm leading-tight">
            <span className="truncate font-medium">{profileName}</span>
            <span className="truncate text-xs">m@example.com</span>
          </div>
          <ChevronsUpDown className="sidebar-label ml-auto" />
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-(--anchor-width) min-w-56 rounded-lg" side={isMobile ? "bottom" : "right"} align="end" sideOffset={4}>
          <DropdownMenuGroup><DropdownMenuLabel className="p-0 font-normal">
            <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
              {accountAvatar}
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">{profileName}</span>
                <span className="truncate text-xs">m@example.com</span>
              </div>
            </div>
          </DropdownMenuLabel></DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem><BadgeCheck /> Аккаунт</DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuRadioGroup value={theme} onValueChange={onThemeChange} aria-label="Цветовая тема">
            <DropdownMenuLabel>Цветовая тема</DropdownMenuLabel>
            <DropdownMenuRadioItem value="light" closeOnClick><Sun />Светлая тема</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="dark" closeOnClick><Moon />Тёмная тема</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup><DropdownMenuItem><LogOut /> Выйти</DropdownMenuItem></DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </SidebarMenuItem></SidebarMenu>
  </SidebarFooter>;
}

function VectorSidebar({ reports, chats, reportChatTitles, route, onCatalog, onNewChat, onChat, onSearch, onDelete, onRename, theme, onThemeChange }) {
  const { isMobile, state, toggleSidebar } = useSidebar();
  const compact = state === "collapsed" && !isMobile;
  const brandRef = useRef(null);
  const collapseRef = useRef(null);
  const focusAfterToggle = useRef(false);
  useEffect(() => {
    if (!focusAfterToggle.current) return;
    focusAfterToggle.current = false;
    (compact ? brandRef : collapseRef).current?.focus();
  }, [compact]);
  function toggle() {
    focusAfterToggle.current = true;
    toggleSidebar();
  }
  const recent = Object.entries(chats)
    .filter(([key, messages]) => (key.startsWith("chat-") || key === "general") && messages.length)
    .reverse();
  const reportChats = reports.filter(report => reportChatTitles[report.id] || chats[report.id]?.length);
  const active = route.page === "chat" ? route.id : "";
  const primaryActionClass = "group-data-[collapsible=icon]:mx-auto";
  return <Sidebar variant="floating" collapsible="icon" className="vector-sidebar">
    <SidebarHeader className="sidebar-app-header">
      <div className="sidebar-brand-row">
          <Button ref={brandRef} variant="ghost" className="brand-link"
            aria-label={compact ? "Развернуть боковую панель" : "Федеральная налоговая служба — к отчётам"}
            aria-expanded={compact ? false : undefined} onClick={compact ? toggle : onCatalog}>
            <span className={"brand-logo" + (compact ? " brand-mark" : "")} dangerouslySetInnerHTML={{ __html: compact ? markMarkup : logoMarkup }} />
            {compact && <span className="brand-reveal" aria-hidden="true"><PanelLeftOpen /></span>}
          </Button>
          {!compact && !isMobile && <Button ref={collapseRef} variant="ghost" size="icon-sm" className="brand-collapse"
            aria-label="Свернуть боковую панель" title="Свернуть боковую панель" aria-expanded="true" onClick={toggle}>
            <PanelLeftClose />
          </Button>}
      </div>
    </SidebarHeader>
    <SidebarContent className="overscroll-contain">
      <SidebarGroup><SidebarMenu className="gap-1.5">
        <SidebarMenuItem>
          <Tooltip>
            <TooltipTrigger render={<Button
              variant="default" size={compact ? "icon" : "default"}
              className={compact ? "mx-auto flex" : "w-full justify-start"}
              data-guide="new-chat" aria-label="Новый чат" onClick={onNewChat} />}>
              <Plus aria-hidden="true" />{!compact && <span className="sidebar-label">Новый чат</span>}
            </TooltipTrigger>
            <TooltipContent side="right" align="center" hidden={!compact}>Новый чат</TooltipContent>
          </Tooltip>
        </SidebarMenuItem>
        <SidebarMenuItem><SidebarMenuButton className={primaryActionClass} tooltip="Поиск" aria-label="Поиск по чатам и отчётам" aria-haspopup="dialog" onClick={event => onSearch(event.currentTarget)}><Search /><span className="sidebar-label">Поиск</span></SidebarMenuButton></SidebarMenuItem>
        <SidebarMenuItem><SidebarMenuButton className={primaryActionClass} tooltip="Все отчёты" aria-label="Все отчёты" onClick={onCatalog} isActive={route.page === "catalog"}><LayoutGrid /><span className="sidebar-label">Все отчёты</span></SidebarMenuButton></SidebarMenuItem>
      </SidebarMenu></SidebarGroup>
      <SidebarGroup className="group-data-[collapsible=icon]:hidden">
        <SidebarGroupLabel>Чаты по отчётам</SidebarGroupLabel>
        <SidebarGroupContent>{reportChats.length ? <SidebarMenu>
          {reportChats.map(report => <SidebarReport key={report.id} report={report} title={reportChatTitles[report.id] ?? report.name}
            messages={chats[report.id]} active={active === report.id} onChat={onChat} onDelete={onDelete} onRename={onRename} />)}
        </SidebarMenu> : <SidebarEmptyChats />}</SidebarGroupContent>
      </SidebarGroup>
      <SidebarGroup className="group-data-[collapsible=icon]:hidden">
        <SidebarGroupLabel>Недавние чаты</SidebarGroupLabel>
        <SidebarGroupContent>{recent.length ? <SidebarMenu>
          {recent.map(([id, messages]) => <SidebarMenuItem key={id}>
            <SidebarMenuButton isActive={active === id} onClick={() => onChat(id)}><MessageSquare /><span>{messages[0].text}</span></SidebarMenuButton>
            <SidebarChatActions title={messages[0].text} onDelete={() => onDelete(id, messages[0].text)} />
          </SidebarMenuItem>)}
        </SidebarMenu> : <SidebarEmptyChats />}</SidebarGroupContent>
      </SidebarGroup>
    </SidebarContent>
    <SidebarAccount isMobile={isMobile} theme={theme} onThemeChange={onThemeChange} />
  </Sidebar>;
}

function App() {
  const [workspace, update] = useState(readWorkspace);
  const reports = workspace.reports ?? starter;
  const hasDemo = reports.some(report => report.id === demoReport.id);
  const folders = workspace.folders ?? groups;
  const chats = workspace.chats ?? {};
  const reportChatTitles = workspace.reportChatTitles ?? {};
  const theme = workspace.theme === "light" ? "light" : "dark";
  const [route, setRoute] = useState({ page: "catalog" });
  const [query, setQuery] = useState("");
  const [collapsedReportIds, setCollapsedReportIds] = useState(() => new Set());
  const [selectedReportIds, setSelectedReportIds] = useState(() => new Set());
  const [modal, setModal] = useState(null);
  const [panel, setPanel] = useState(null);
  const [reportDraft, setReportDraft] = useState(null);
  const [tourStep, setTourStep] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [narrowWorkspace, setNarrowWorkspace] = useState(() => window.matchMedia("(max-width: 1440px)").matches);
  const [splitWorkspace, setSplitWorkspace] = useState(() => window.matchMedia("(min-width: 900px)").matches);
  const panelTrigger = useRef(null);
  const panelSize = useRef("42%");
  const reportContextTrigger = useRef(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchTrigger = useRef(null);
  const noticeId = useRef(null);
  const [draft, setDraft] = useState("");
  const [photo, setPhoto] = useState(null);
  const [animatedMessageId, setAnimatedMessageId] = useState(null);
  const [readingId, setReadingId] = useState(null);
  const speech = useRef(null);
  const [dropTarget, setDropTarget] = useState(false);
  const fileInput = useRef(null);
  const fileTarget = useRef({});
  const getReport = id => reports.find(report => report.id === id);
  const getReportSource = id => getReport(id) ?? workspace.retainedReportSources?.[id];
  function reportGroup(report) {
    const visited = new Set();
    for (let item = report; item && !visited.has(item.id); item = getReport(sourceReportId(item))) {
      if (item.group || item.type !== "saved" || item.inheritGroup === false) return item.group ?? null;
      visited.add(item.id);
    }
    return null;
  }
  const currentReport = getReport(route.id);
  const history = route.page === "chat" ? chats[route.id] ?? [] : [];
  const messages = route.historyStart ? history.slice(route.historyStart) : history;
  const chosenIds = workspace.chatContexts?.[route.id];
  const selectedIds = reportContextIds(currentReport, chosenIds);
  const selectedReports = selectedIds.map(getReport).filter(Boolean);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 1440px)");
    const split = window.matchMedia("(min-width: 900px)");
    function sync() { setNarrowWorkspace(media.matches); setSplitWorkspace(split.matches); }
    media.addEventListener("change", sync);
    split.addEventListener("change", sync);
    return () => {
      media.removeEventListener("change", sync);
      split.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    try { localStorage.setItem(storageKey, JSON.stringify(workspace)); }
    catch { setNotice({ text: "Браузер ограничил сохранение. Изменения доступны до закрытия страницы." }); }
  }, [workspace, theme]);
  useEffect(() => {
    function searchShortcut(event) {
      if (event.defaultPrevented || !(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey || event.key.toLowerCase() !== "k" || modal) return;
      event.preventDefault();
      if (!searchOpen) {
        searchTrigger.current = document.activeElement;
        setSearchOpen(true);
      }
    }
    window.addEventListener("keydown", searchShortcut);
    return () => window.removeEventListener("keydown", searchShortcut);
  }, [modal, searchOpen]);

  function setNotice(notice) {
    if (noticeId.current) toast.close(noticeId.current);
    noticeId.current = notice ? toast.add({
      title: notice.text,
      timeout: 8000,
      actionProps: notice.id ? {
        children: notice.actionLabel ?? "Открыть отчёт",
        onClick: () => getReport(notice.id) ? openReport(notice.id) : navigate(notice.page, notice.id),
      } : undefined,
    }) : null;
  }
  function navigate(page, id, focusComposer = false, historyStart = 0) {
    stopReading();
    setRoute({ page, id, focusComposer, historyStart });
    setDraft(""); setAnimatedMessageId(null); setPanel(null); setReportDraft(null); setNotice(null); window.scrollTo(0, 0);
  }
  function catalog() { setQuery(""); navigate("catalog"); }
  function newChat() { navigate("chat", "chat-" + idFor(), true); }
  function openReport(id) { navigate("chat", id, false, chats[id]?.length ?? 0); }
  function openSearch(trigger) { searchTrigger.current = trigger; setSearchOpen(true); }
  function browseFiles(folder = null, chatId, reportOnly = !chatId) {
    fileTarget.current = { folder, chatId, reportOnly };
    fileInput.current.accept = [...reportExtensions, ...(!reportOnly ? Object.keys(photoTypes) : [])].map(ext => "." + ext).join(",");
    fileInput.current.click();
  }
  function patch(change) { update(previous => typeof change === "function" ? { ...previous, ...change(previous) } : { ...previous, ...change }); }
  function updateReports(change) { patch(previous => ({ reports: change(previous.reports ?? starter) })); }
  function toggleReportContext(report) {
    const id = report.id;
    const entry = attachmentEntry([report]);
    if (!selectedIds.includes(id)) setAnimatedMessageId(entry.id);
    patch(previous => {
      const current = previous.chatContexts?.[route.id] ?? (currentReport ? [currentReport.id] : []);
      const alreadySelected = current.includes(id);
      const next = alreadySelected ? current.filter(value => value !== id) : [...current, id];
      return {
        chatContexts: { ...previous.chatContexts, [route.id]: next },
        ...(alreadySelected ? {} : { chats: { ...previous.chats, [route.id]: [...(previous.chats?.[route.id] ?? []), entry] } }),
      };
    });
  }
  function attachmentEntry(files) {
    return {
      id: idFor(), askedAt: Date.now(), attachmentIds: files.map(file => file.id),
      text: files.map(file => file.name).join(", "),
    };
  }
  async function importFiles(files, target, chatId, reportOnly = !chatId) {
    const additions = [];
    const photos = [];
    for (const file of files) {
      const extension = extensionOf(file.name);
      const imageType = !reportOnly && Object.hasOwn(photoTypes, extension) ? photoTypes[extension] : null;
      if (!file.size || (!imageType && !reportExtensions.includes(extension))) continue;
      const id = idFor();
      const report = { id, filename: file.name, name: file.name.slice(0, -(extension.length + 1)).trim() || file.name, period: "—", type: "imported", group: target };
      filesInSession.set(id, file);
      await fileAccess(id, file);
      if (imageType) {
        photos.push({ id, name: report.name, filename: file.name, imageType });
        continue;
      }
      if (["csv", "tsv", "txt"].includes(extension) && file.size <= 5 * 1024 * 1024) {
        try { report.sample = await inspectFile(file, extension); } catch { /* Keep the original file as an attachment. */ }
      }
      additions.push(report);
    }
    if (!additions.length && !photos.length) {
      setNotice({ text: reportOnly ? "Выберите поддерживаемый документ или таблицу." : "Выберите поддерживаемое фото, документ или таблицу." });
      return;
    }
    const newChatTitles = Object.fromEntries(additions.map(report => [report.id, report.name]));
    if (chatId) {
      const entry = attachmentEntry([...additions, ...photos]);
      if (chatId === route.id) setAnimatedMessageId(entry.id);
      patch(previous => {
        const ids = previous.chatContexts?.[chatId] ?? (getReport(chatId) ? [chatId] : []);
        return {
          reports: [...additions, ...(previous.reports ?? starter)],
          reportChatTitles: { ...previous.reportChatTitles, ...newChatTitles },
          chatFiles: { ...previous.chatFiles, ...Object.fromEntries(photos.map(photo => [photo.id, photo])) },
          chatContexts: { ...previous.chatContexts, [chatId]: [...ids, ...additions.map(report => report.id)] },
          chats: { ...previous.chats, [chatId]: [...(previous.chats?.[chatId] ?? []), entry] },
        };
      });
      if (entry.attachmentIds.length < files.length) setNotice({ text: "Пустые файлы и неподдерживаемые форматы пропущены." });
      return;
    }
    patch(previous => ({
      reports: [...additions, ...(previous.reports ?? starter)],
      reportChatTitles: { ...previous.reportChatTitles, ...newChatTitles },
    }));
    setQuery("");
    setNotice({ text: "Добавлено файлов: " + additions.length + (additions.length < files.length ? ". Часть файлов пропущена." : "."), id: additions.length === 1 ? additions[0].id : null, page: "chat" });
  }
  async function download(report) {
    const file = filesInSession.get(report.id) || await fileAccess(report.id);
    if (!file) { setNotice({ text: "Файл недоступен. Добавьте его снова." }); return; }
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url; link.download = report.filename; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 15000);
  }
  function recordQuestion(chatId, value, answer, scope, followUp) {
    const text = value.trim();
    if (!text) return;
    const report = getReport(chatId);
    const chosen = workspace.chatContexts?.[chatId];
    const contextIds = reportContextIds(report, chosen);
    const context = contextIds.map(getReport).filter(Boolean);
    const scenarioContext = context.find(item => item.id === demoReport.id);
    const now = Date.now();
    const entry = { id: idFor(), text, contextIds, askedAt: now, answeredAt: now };
    const previous = chatId === route.id ? messages.at(-1) : chats[chatId]?.at(-1);
    const detectedTopic = dominantQuestion(text);
    const asksTradeRevenue = detectedTopic === 2 && /вектор[-–\s]+торг/i.test(text) && !/групп/i.test(text);
    const previousTopic = previous?.clarification === "revenue" ? 2 : previous?.answer;
    const typedChoice = answer === undefined && (detectedTopic === undefined || detectedTopic === previousTopic)
      ? reportFollowUps[previousTopic]?.find(choice => choice.pattern.test(text))
      : undefined;
    const resolvesRevenue = answer === undefined && previous?.clarification === "revenue"
      && (detectedTopic === undefined || detectedTopic === 2) && /групп|торг/i.test(text);
    const fileIds = [...new Set(context.map(item => item.type === "imported" ? item.id : item.fileReportId).filter(Boolean))];
    const wantsSummary = /сводк|кратко.*отч[её]т/i.test(text);
    const revenueContinuation = scope === "trade" || resolvesRevenue || (/^(только|по).*торг/i.test(text) && previous?.answer === 2);
    const topic = typedChoice ? previousTopic : answer ?? (revenueContinuation ? 2 : detectedTopic);
    const candidates = context.filter(item => item.answer === topic && item.answer !== undefined);
    const fileOnly = fileIds.length && context.every(item => item.type === "imported" || item.fileReportId);
    const fileQuestion = /строк|столбц|покажи.*данн|сумм.*файл|итоги/i.test(text);
    const greeting = /^(привет|здравствуй(?:те)?|добрый (?:день|вечер)|доброе утро)[\s!?.]*$/i.test(text);
    if (greeting) {
      entry.greeting = true;
    } else if (wantsSummary && context.length) {
      entry.summaryReportIds = contextIds;
    } else if (fileIds.length && (fileOnly || !candidates.length) && fileQuestion) {
      entry.fileMode = /итог|сумм|сколько/i.test(text) ? "totals" : "preview";
      entry.fileReportIds = fileIds;
    } else if (fileOnly) {
      entry.fileContextOnly = true;
    } else if (reports.length === 0 || (context.length && !candidates.length && !scenarioContext)) {
      entry.noContextMatch = true;
    } else {
      entry.answer = topic;
      entry.followUp = followUp ?? typedChoice?.value;
      const trade = entry.followUp === "group" ? false : scope === "trade" || typedChoice?.scope === "trade"
        || asksTradeRevenue || /^(только|по).*торг/i.test(text) || (resolvesRevenue && /торг/i.test(text))
        || (candidates.length > 0 && candidates.every(item => item.scope === "trade"));
      if (entry.answer === 2 && trade) entry.scope = "trade";
      const source = candidates.find(item => (item.scope === "trade") === (entry.scope === "trade"))
        ?? scenarioContext ?? (context.length === 1 && context[0].answer === entry.answer ? context[0] : undefined);
      entry.analysisReportId = source?.id;
      if (answer === undefined && entry.answer === 2 && !entry.followUp && !entry.scope && !/групп|торг/i.test(text)) {
        entry.clarification = "revenue";
        delete entry.answer;
      }
    }
    setAnimatedMessageId(entry.id);
    patch(previous => ({ chats: { ...previous.chats, [chatId]: [...(previous.chats?.[chatId] ?? []), entry] } }));
  }
  function ask(value, answer, scope, followUp) {
    recordQuestion(route.id, value, answer, scope, followUp);
    setDraft("");
  }
  function askFromHighlight(topic) {
    navigate("chat", demoReport.id, true);
    recordQuestion(demoReport.id, questions[topic], topic);
  }
  function deleteChat() {
    const { id } = modal;
    patch(previous => {
      const nextChats = { ...previous.chats };
      const nextContexts = { ...previous.chatContexts };
      const nextTitles = { ...previous.reportChatTitles };
      delete nextChats[id];
      delete nextContexts[id];
      delete nextTitles[id];
      return { chats: nextChats, chatContexts: nextContexts, reportChatTitles: nextTitles };
    });
    if (route.page === "chat" && route.id === id) {
      if (getReport(id)) navigate("chat", id);
      else newChat();
    }
    setModal(null);
    setNotice({ text: "Чат удалён." });
  }
  function deleteReports() {
    const ids = new Set(modal.ids);
    const removed = reports.filter(report => ids.has(report.id));
    setModal(null);
    if (!removed.length) return;
    const changes = removeReports(workspace, ids);
    patch(previous => removeReports(previous, ids));
    setSelectedReportIds(previous => new Set([...previous].filter(id => !ids.has(id))));
    if (ids.has(route.id)) catalog();
    if (ids.has(panel?.reportId) || ids.has(panel?.source?.id)) closeReportPanel();
    setNotice({ text: removed.length === 1 ? "Отчёт удалён." : "Выбранные отчёты удалены." });
    const files = removed.filter(report => report.type === "imported" && !changes.retainedReportSources[report.id]);
    void Promise.allSettled(files.map(report => removeFile(report.id))).then(results => {
      if (results.some(result => result.status === "rejected")) {
        setNotice({ text: "Отчёты удалены из каталога. Некоторые файлы остались в локальном хранилище браузера." });
      }
    });
  }
  function reportResponse(report) {
    const source = getReportSource(report.fileReportId) ?? report;
    return {
      key: "report:" + report.id,
      reportId: report.id,
      timestamp: report.savedAt,
      source: getReport(sourceReportId(source)) ?? source,
      data: report.type === "imported" || report.fileReportId ? importAnswer(source, report.fileMode ?? "preview") : answerData(report.answer, report.scope, report.followUp),
      answer: report.answer,
      scope: report.scope,
      followUp: report.followUp,
      fileReportId: report.type === "imported" || report.fileReportId ? source.id : undefined,
      fileMode: report.fileMode,
      editorial: report.editorial,
      name: report.name,
      existingId: report.type === "saved" ? report.id : undefined,
    };
  }
  function entryResponses(entry, key) {
    if (entry.summaryReportIds) {
      return entry.summaryReportIds.map(getReport).filter(Boolean).map(report => ({
        ...reportResponse(report),
        key: key + ":" + report.id,
        name: report.name + " — сводка",
        existingId: undefined,
      }));
    }
    if (entry.fileMode) {
      const fileReports = (entry.fileReportIds ?? [route.id]).map(getReport).filter(Boolean);
      return fileReports.map(report => ({
        key: key + ":" + report.id,
        source: report,
        data: importAnswer(report, entry.fileMode),
        fileReportId: report.id,
        fileMode: entry.fileMode,
        name: report.name + " — разбор",
      }));
    }
    if (entry.answer === undefined) return [];
    const analysisReport = getReport(entry.analysisReportId);
    const source = getReport(sourceReportId(analysisReport)) ?? analysisReport;
    return [{
      key, source, answer: entry.answer, scope: entry.scope, followUp: entry.followUp,
      data: answerData(entry.answer, entry.scope, entry.followUp),
      name: entry.scope === "trade" ? "Выручка Вектор-Торг" : reportNames[entry.answer],
    }];
  }
  function showReportPanel(trigger, mode, response, entry) {
    panelTrigger.current = trigger;
    setPanel({ ...response, mode, entry });
  }
  function changeGuideStep(step) {
    if (step === 0) catalog();
    if (step === 1 && hasDemo && route.id !== demoReport.id) navigate("chat", demoReport.id);
    setTourStep(step);
  }
  function openReportBuilder(trigger, response, block, entry) {
    setReportDraft(previous => {
      if (previous) {
        return block && !previous.blocks.some(item => item.id === block.id)
          ? { ...previous, blocks: [...previous.blocks, block] } : previous;
      }
      const blocks = response.existingId ? responseBlocks(response) : block ? [block] : [];
      return {
        name: response.existingId ? response.name : (response.name + " — разбор").slice(0, 90),
        parentId: response.existingId ? sourceReportId(getReport(response.existingId)) ?? ""
          : currentReport?.id ?? response.source?.id ?? "",
        base: { ...response, entry },
        blocks,
      };
    });
    showReportPanel(trigger, "edit", { key: "report-builder" });
  }
  function updateReportDraft(change) {
    setReportDraft(previous => previous ? { ...previous, ...change } : previous);
  }
  function addReportBlock(block) {
    setReportDraft(previous => previous && !previous.blocks.some(item => item.id === block.id)
      ? { ...previous, blocks: [...previous.blocks, block] } : previous);
  }
  function closeReportPanel() {
    setPanel(null);
    if (splitWorkspace) requestAnimationFrame(() => {
      if (panelTrigger.current?.isConnected) panelTrigger.current.focus({ preventScroll: true });
    });
  }
  function saveReportResponse(response, name, editorial, parentId) {
    if (!name || (editorial && !editorial.title)) return;
    const parent = getReport(parentId);
    const byId = new Map(reports.map(report => [report.id, report]));
    const sourceId = parent && !isReportDescendant(parent, response.existingId, byId) ? parent.id : undefined;
    if (response.existingId) {
      updateReports(items => items.map(report => report.id === response.existingId ? { ...report, name, editorial,
        ...(sourceReportId(report) !== sourceId ? { sourceReportId: sourceId ?? null, group: null, inheritGroup: true } : {}),
      } : report));
      closeReportPanel();
      setNotice({ text: "Изменения сохранены." });
      return;
    }
    const id = idFor();
    updateReports(items => [{
      id, name, type: "saved", group: null,
      sourceReportId: sourceId,
      period: [1, 2].includes(response.answer) ? "II–III кварталы 2026" : response.fileReportId ? response.source?.period ?? "—" : period,
      answer: response.answer, scope: response.scope, followUp: response.followUp, question: response.entry?.text,
      fileReportId: response.fileReportId, fileMode: response.fileMode, editorial, savedAt: Date.now(),
    }, ...items]);
    closeReportPanel();
    setNotice({ text: "Отчёт сохранён.", id, page: "chat" });
  }
  function saveReportDraft() {
    const { name, base, blocks, parentId } = reportDraft;
    const firstText = blocks.find(block => block.kind === "text");
    const title = firstText?.data.title?.trim() || firstText?.data.text?.trim().slice(0, 180) || name.trim();
    const editorial = {
      title,
      composition: blocks.map(({ kind, data, origin, edited }, index) => ({ id: index, kind, data, origin, edited })),
    };
    saveReportResponse(base, name.trim(), editorial, parentId);
    setReportDraft(null);
  }
  async function exportReport(report) {
    try {
      const { name, savedAt } = report;
      await downloadReportPdf({
        name, date: savedAt ? answerDate.format(savedAt) : report.period,
        linkedName: getReport(sourceReportId(report))?.name,
        blocks: responseBlocks(reportResponse(report)).map(block => ({
          ...block,
          sourceName: getReport(block.origin.fileReportId ?? block.origin.sourceId)?.name
            ?? (block.origin.answer !== undefined ? "Исходная сводка задания" : undefined),
        })),
      });
    } catch { setNotice({ text: "Не удалось подготовить PDF." }); }
  }
  async function copyChatText(text) {
    try {
      await navigator.clipboard.writeText(text);
      setNotice({ text: "Скопировано." });
    } catch {
      setNotice({ text: "Браузер не разрешил копирование. Текст ответа можно выделить вручную." });
    }
  }
  function stopReading() {
    if (!speech.current) return;
    speech.current = null;
    window.speechSynthesis.cancel();
    setReadingId(null);
  }
  function readReply(key, text) {
    const wasReading = speech.current?.key === key;
    stopReading();
    if (wasReading) return;
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      setNotice({ text: "Озвучивание недоступно в этом браузере." });
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "ru-RU";
    const russian = window.speechSynthesis.getVoices().find(voice => voice.localService && /^ru\b/i.test(voice.lang));
    if (russian) utterance.voice = russian;
    speech.current = { key, utterance };
    setReadingId(key);
    const finish = () => {
      if (speech.current?.utterance !== utterance) return false;
      speech.current = null;
      setReadingId(null);
      return true;
    };
    utterance.onend = finish;
    utterance.onerror = () => { if (finish()) setNotice({ text: "Браузер не смог озвучить ответ." }); };
    window.speechSynthesis.speak(utterance);
  }
  function rateReply(entryId, key, value) {
    const chatId = route.id;
    patch(previous => {
      const currentHistory = previous.chats?.[chatId];
      if (!currentHistory) return {};
      const history = currentHistory.map((item, index) => {
        if ((item.id || chatId + ":" + index) !== entryId) return item;
        const ratings = { ...item.ratings };
        if (ratings[key] === value) delete ratings[key];
        else ratings[key] = value;
        return { ...item, ratings };
      });
      return { chats: { ...previous.chats, [chatId]: history } };
    });
  }
  function blockSource(block) {
    const { id: key, kind, origin } = block;
    const source = getReport(origin.sourceId);
    const file = getReportSource(origin.fileReportId);
    const sourceData = file ? importAnswer(file, origin.fileMode ?? "preview")
      : origin.answer !== undefined ? answerData(origin.answer, origin.scope, origin.followUp) : null;
    return sourceData && {
      ...origin, key, kind, data: sourceData, source: file ?? source, edited: block.edited, block,
    };
  }
  function replyToolbar(responses, entry, entryId, canAssemble = true) {
    const response = responses[0];
    const blocks = responses.flatMap(responseBlocks);
    const text = blocks.map(blockText).filter(Boolean).join("\n\n");
    const sourceGroups = new Map();
    for (const source of blocks.map(blockSource).filter(Boolean)) {
      const id = JSON.stringify([source.source?.id, source.answer, source.scope, source.followUp, source.fileMode]);
      if (!sourceGroups.has(id) || source.edited) sourceGroups.set(id, source);
    }
    const sources = [...sourceGroups.values()];
    return <ReplyToolbar timestamp={entry.answeredAt ?? response.timestamp} rating={entry.ratings?.[response.key]} reading={readingId === entryId}
      onCopy={() => copyChatText(text)}
      onRate={value => rateReply(entryId, response.key, value)} onSpeak={() => readReply(entryId, text)}
      onSources={sources.length ? event => showReportPanel(event.currentTarget, "sources", {
        ...sources[0], sources, reviewKey: entryId, response,
      }, entry) : undefined}
      onEdit={canAssemble ? event => openReportBuilder(event.currentTarget, response, undefined, entry) : undefined}
      editLabel={response.existingId ? "Редактировать отчёт" : "В отчёт"} />;
  }
  function finishDialog(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    if (!name || modal.kind !== "renameChat") return;
    patch(previous => ({ reportChatTitles: { ...previous.reportChatTitles, [modal.id]: name } }));
    setModal(null);
    setNotice({ text: "Чат переименован." });
  }
  function reportMenu(report) {
    return [
      [
        ["Открыть отчёт", FileText, () => openReport(report.id)],
      ],
      [
        ["Удалить отчёт", Trash2, () => setModal({ kind: "deleteReport", ids: [report.id], name: report.name }), "destructive"],
      ],
    ];
  }
  const visible = reports.filter(report => normalized(report.name).includes(normalized(query)));
  const searching = Boolean(query.trim());
  const tableReports = reportRows(visible, reports, true, collapsedReportIds, searching);
  const selectedTableReports = tableReports.filter(({ report }) => selectedReportIds.has(report.id));
  const allReportsSelected = tableReports.length > 0 && selectedTableReports.length === tableReports.length;
  function selectReport(id, checked) {
    setSelectedReportIds(previous => {
      const next = new Set(previous);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }
  function toggleReportChildren(id) {
    const next = new Set(collapsedReportIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setCollapsedReportIds(next);
    if (selectedReportIds.size) {
      const visibleIds = new Set(reportRows(visible, reports, true, next, searching).map(({ report }) => report.id));
      setSelectedReportIds(previous => new Set([...previous].filter(reportId => visibleIds.has(reportId))));
    }
  }
  const batchDelete = modal?.kind === "deleteReport" && modal.ids.length > 1;
  const modalTitles = { renameChat: "Переименовать чат", deleteChat: "Удалить чат?", deleteReport: batchDelete ? "Удалить выбранные отчёты?" : "Удалить отчёт?" };
  const shownNotes = new Set();
  const chatEntries = messages.map((entry, index) => {
    const id = entry.id || route.id + ":" + index;
    const responses = entryResponses(entry, id).map(response => {
      if (!response.data.note || response.editorial?.composition) return response;
      if (shownNotes.has(response.data.note)) return { ...response, data: { ...response.data, note: undefined } };
      shownNotes.add(response.data.note);
      return response;
    });
    return { entry, id, responses };
  });
  const reportResponses = chatEntries.flatMap(({ entry, responses }) => responses.map(response => ({ ...response, entry })));
  const candidates = reportResponses.flatMap(responseBlocks);
  const builderBase = reportResponses.at(-1);
  const assembling = panel?.mode === "edit";
  const inlinePanel = Boolean(panel && splitWorkspace);
  const parentsById = new Map(reports.map(report => [report.id, report]));
  const recentSaved = reports.filter(report => report.type === "saved")
    .sort((a, b) => (b.savedAt ?? 0) - (a.savedAt ?? 0)).slice(0, 5);
  const reviewId = panel?.reviewKey && panel.reviewKey + "/" + panel.key;
  const reportPanel = panel && <ReportPanel key={panel.mode + ":" + (panel.reviewKey ?? panel.key)}
    panel={panel} inline={inlinePanel} onClose={closeReportPanel} returnFocus={panelTrigger}
    builder={assembling && reportDraft && <ReportBuilder draft={reportDraft} candidates={candidates}
      parents={reports.filter(report => !isReportDescendant(report, reportDraft.base.existingId, parentsById))}
      savedReports={recentSaved} onPreview={(trigger, report) => showReportPanel(trigger, "preview", reportResponse(report))}
      onChange={updateReportDraft} onAdd={addReportBlock} onSave={saveReportDraft} onClose={closeReportPanel} />} onDownload={download}
    onExport={id => void exportReport(getReport(id))}
    onEdit={event => openReportBuilder(event.currentTarget, panel)}
    onResume={reportDraft ? event => openReportBuilder(event.currentTarget, reportDraft.base) : undefined}
    onSelectSource={id => setPanel(current => {
      const source = current.sources.find(item => item.key === id);
      return source ? { ...current, ...source } : current;
    })}
    review={workspace.reviews?.[reviewId]} onSaveReview={review => {
      patch(previous => ({ reviews: { ...previous.reviews, [reviewId]: review } }));
    }}
    onUseCorrection={(trigger, block) => openReportBuilder(trigger, { ...panel.response, existingId: undefined }, block, panel.entry)} />;
  const extraContext = selectedReports.filter(report => report.id !== currentReport?.id);
  const showPicker = route.page === "chat" && !currentReport;
  const pickerRows = showPicker ? reportRows(reports, reports, true, new Set(), false) : [];
  const pickerSections = [...folders, { id: null, name: "Без раздела" }]
    .map(section => ({ ...section, rows: pickerRows.filter(({ report }) => (reportGroup(report) ?? null) === section.id) }))
    .filter(section => section.rows.length);
  const picker = showPicker && <ReportPicker sections={pickerSections} selected={selectedIds} onToggle={toggleReportContext}
    onUpload={() => browseFiles(null, route.id, true)} />;
  const fileActions = selectedReports.some(report => (getReportSource(report.fileReportId) ?? report).sample);
  const allTopics = selectedReports.length === 0 || selectedReports.some(report => report.id === demoReport.id);
  const actionClass = "h-auto min-h-8 rounded-full rounded-bl-sm py-1 text-left whitespace-normal";
  const tableActions = fileActions && <>
    <Button variant="secondary" size="sm" className={actionClass} onClick={() => ask("Покажи данные отчёта")}>Показать данные</Button>
    <Button variant="secondary" size="sm" className={actionClass} onClick={() => ask("Посчитай итоги по числовым столбцам")}>Посчитать итоги</Button>
  </>;
  const quickActions = <div className="flex flex-wrap gap-2" role="group" aria-label="Действия по отчёту">
    {analysisActions.map((label, answer) => (allTopics || selectedReports.some(report => report.answer === answer && !report.fileReportId)) &&
      <Button key={label} variant="secondary" size="sm" className={actionClass} onClick={() => ask(label, answer)}>{label}</Button>)}
    {tableActions}
    {selectedReports.some(report => report.type !== "imported" && report.id !== demoReport.id) && <Button variant="secondary" size="sm" className={actionClass}
      onClick={() => ask("Покажи сводку по выбранным отчётам")}>Показать сводку</Button>}
  </div>;
  const composer = <div className="chat-column chat-dock">
    <ChatComposer value={draft} onChange={setDraft} focus={route.focusComposer}
    onSubmit={ask} onAttach={() => browseFiles(reportGroup(currentReport), route.id)}
    onFiles={files => void importFiles(files, reportGroup(currentReport), route.id)} onSearch={openSearch}
    onVoice={() => setNotice({ text: "Голосовой ввод появится в следующей версии." })} /></div>;

  return <LayoutGroup><SidebarProvider className="relative isolate bg-background" style={{ "--sidebar-width": "15.25rem", "--sidebar-width-icon": "4rem" }}
    open={sidebarOpen && !(panel && narrowWorkspace)} onOpenChange={setSidebarOpen}>
    <WorkspaceBackdrop theme={theme} mode={route.page} />
    <VectorSidebar reports={reports} chats={chats} reportChatTitles={reportChatTitles} route={route} onCatalog={catalog} onNewChat={newChat}
      onChat={id => navigate("chat", id)}
      onSearch={openSearch} onDelete={(id, name) => setModal({ kind: "deleteChat", id, name })}
      onRename={(id, name) => setModal({ kind: "renameChat", id, name })}
      theme={theme} onThemeChange={value => patch({ theme: value })} />
    <ResizablePanelGroup orientation="horizontal" className="relative min-w-0 flex-1">
    <ResizablePanel id="workspace-main" minSize={inlinePanel ? "360px" : undefined}>
    <SidebarInset className={"workspace-frame isolate min-w-0 overflow-hidden bg-transparent " + (route.page !== "catalog" ? "chat-workspace" : "")}>
      <header className={"workspace-header flex h-12 shrink-0 items-center gap-2 px-4 md:h-[5.5rem] lg:px-6 " + (route.page === "catalog" ? "home-header" : "")}>
        <SidebarTrigger className="md:hidden" aria-label="Открыть боковую панель" />
        {route.page !== "catalog" && <>
          <Separator orientation="vertical" className="mx-1 data-[orientation=vertical]:h-4 md:hidden" />
          <Breadcrumb className="min-w-0" aria-label="Путь к текущему разделу">
            <BreadcrumbList>
              <BreadcrumbItem><BreadcrumbLink render={<button type="button" onClick={catalog} />}>Отчёты</BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbSeparator />
              {route.page === "chat" && currentReport && <>
                <BreadcrumbItem><BreadcrumbLink render={<button type="button" className="max-w-40 truncate sm:max-w-64"
                  title={currentReport.name} onClick={event => showReportPanel(event.currentTarget, "preview", reportResponse(currentReport))} />}>{currentReport.name}</BreadcrumbLink></BreadcrumbItem>
                <BreadcrumbSeparator />
              </>}
              <BreadcrumbItem className="min-w-0"><BreadcrumbPage className="block min-w-0 max-w-36 truncate" title={reportChatTitles[route.id]}>
                {reportChatTitles[route.id] !== currentReport?.name ? reportChatTitles[route.id] ?? "Чат" : "Чат"}
              </BreadcrumbPage></BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </>}
        {route.page === "chat" && extraContext.length === 1 && <Button variant="ghost" size="sm" className="min-w-0"
          title={extraContext[0].name} onClick={event => showReportPanel(event.currentTarget, "preview", reportResponse(extraContext[0]))}>
          <FileText data-icon="inline-start" /><span className="truncate">{extraContext[0].name}</span>
        </Button>}
        {route.page === "chat" && extraContext.length > 1 && <DropdownMenu>
          <DropdownMenuTrigger render={<Button ref={reportContextTrigger} variant="ghost" size="sm" />}>
            <FileText data-icon="inline-start" />Отчёты ({extraContext.length})<ChevronDown data-icon="inline-end" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="max-w-72">
            <DropdownMenuGroup>
              {extraContext.map(report => <DropdownMenuItem key={report.id}
                onClick={() => showReportPanel(reportContextTrigger.current, "preview", reportResponse(report))}>
                <FileText /><span className="truncate">{report.name}</span>
              </DropdownMenuItem>)}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>}
        {builderBase && <Button data-guide="builder" variant="outline" size="sm" className="ml-auto shrink-0" aria-expanded={assembling}
          aria-label="Собрать отчёт" onClick={event => openReportBuilder(event.currentTarget,
            { ...builderBase, existingId: undefined }, undefined, builderBase.entry)}>
          <FilePenLine data-icon="inline-start" /><span className="hidden sm:inline">Собрать отчёт</span>
        </Button>}
      </header>
      <Input ref={fileInput} type="file" multiple hidden onChange={event => {
        const files = Array.from(event.currentTarget.files);
        event.currentTarget.value = "";
        const { folder, chatId, reportOnly } = fileTarget.current;
        if (files.length) void importFiles(files, folder, chatId, reportOnly);
      }} />
      {route.page === "catalog" && <div className="report-library flex flex-col gap-10 md:gap-12">
        <div className="grid gap-4">
          <ProjectDetails author={profileName} />
          <div className="grid gap-3 sm:grid-cols-2" role="group" aria-label="Быстрые действия">
            <CatalogActionCard icon={Bot} title="Чат с AI-аналитиком" description="Задать вопрос по отчётам" onClick={newChat} />
            <CatalogActionCard icon={FileUp} title="Загрузить отчёт" description="Выбрать файл для каталога" onClick={() => browseFiles()} />
          </div>
        </div>
        <section data-report-library data-drag-over={dropTarget || undefined} aria-labelledby="library-title"
          onDragOver={event => {
            if (event.dataTransfer.types.includes("Files")) {
              event.preventDefault();
              setDropTarget(true);
            }
          }}
          onDragLeave={event => {
            if (!event.currentTarget.contains(event.relatedTarget)) setDropTarget(false);
          }}
          onDrop={event => {
            if (event.dataTransfer.files.length) {
              event.preventDefault();
              setDropTarget(false);
              void importFiles(Array.from(event.dataTransfer.files), null);
            }
          }}>
          <div className="library-heading flex flex-wrap items-center justify-between gap-3">
            <h1 id="library-title" className="catalog-section-title" data-guide="catalog">Отчёты</h1>
            {reports.length > 0 && <InputGroup className="w-64 max-w-full sm:w-72">
                <InputGroupInput className="h-full appearance-none py-0 leading-5" type="search" aria-label="Поиск по отчётам" placeholder="Поиск по отчётам" value={query}
                  onChange={event => {
                    setQuery(event.target.value);
                    setSelectedReportIds(new Set());
                  }} />
                <InputGroupAddon><Search aria-hidden="true" /></InputGroupAddon>
            </InputGroup>}
          </div>
          {reports.length > 0 && <>
            {selectedTableReports.length > 0 && <div className="library-toolbar flex justify-end">
              <Button variant="destructive" size="sm" onClick={() => setModal({
                kind: "deleteReport",
                ids: selectedTableReports.map(({ report }) => report.id),
                name: selectedTableReports[0].report.name,
              })}><Trash2 data-icon="inline-start" />Удалить выбранные ({selectedTableReports.length})</Button>
            </div>}
            {tableReports.length > 0 ? <div className="overflow-hidden rounded-lg border bg-card"><Table>
              <TableHeader className="bg-muted/45"><TableRow>
                <TableHead className="w-9 pl-3">
                  <Checkbox aria-label="Выбрать все показанные отчёты" checked={allReportsSelected}
                    indeterminate={!allReportsSelected && selectedTableReports.length > 0}
                    className="data-indeterminate:[&_[data-slot=checkbox-indicator]]:hidden data-indeterminate:before:h-0.5 data-indeterminate:before:w-2 data-indeterminate:before:bg-current"
                    onCheckedChange={() => setSelectedReportIds(new Set(allReportsSelected ? [] : tableReports.map(({ report }) => report.id)))} />
                </TableHead>
                <TableHead className="pl-4">Название</TableHead>
                <TableHead>Главный вывод</TableHead>
                <TableHead>Период</TableHead>
                <TableHead>Статус</TableHead>
                <TableHead className="w-12"><span className="sr-only">Действия</span></TableHead>
              </TableRow></TableHeader>
              <TableBody><AnimatePresence initial={false}>
                {tableReports.map(row => {
                  const { report } = row;
                  return <CatalogReportRow key={report.id} row={row} searching={searching}
                    selected={selectedReportIds.has(report.id)} onSelect={checked => selectReport(report.id, checked)}
                    onToggle={() => toggleReportChildren(report.id)} onOpen={() => openReport(report.id)}
                    menu={reportMenu(report)} />;
                })}
              </AnimatePresence></TableBody>
            </Table></div> : <Empty>
              <EmptyHeader><EmptyDescription>По этому запросу ничего не найдено.</EmptyDescription></EmptyHeader>
            </Empty>}
          </>}
          {reports.length === 0 && <Empty className="relative min-h-44 border">
            <Button variant="ghost" className="absolute inset-0 size-full rounded-xl" aria-label="Выбрать файл" onClick={() => browseFiles()} />
            <EmptyHeader className="pointer-events-none relative">
              <EmptyDescription>Перетащите отчёт сюда или нажмите, чтобы выбрать файл.</EmptyDescription>
            </EmptyHeader>
          </Empty>}
        </section>
        {hasDemo && <section className="grid gap-3" aria-labelledby="quarter-highlights-title">
          <h2 id="quarter-highlights-title" className="catalog-section-title">Что требует внимания</h2>
          <div className="grid gap-3 lg:grid-cols-3">
            {quarterHighlights.map(({ topic, title, value, detail, chart, action }) => <Card key={topic} size="sm">
              <CardHeader>
                <CardTitle><h3>{title}</h3></CardTitle>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col gap-2">
                <p className="text-2xl leading-tight font-semibold tracking-tight proportional-nums">{value}</p>
                <QuarterHighlightChart {...chart} />
                <CardDescription>{detail}</CardDescription>
              </CardContent>
              <CardFooter>
                <Button variant="ghost" size="sm" onClick={() => askFromHighlight(topic)}>
                  {action}<ChevronRight data-icon="inline-end" />
                </Button>
              </CardFooter>
            </Card>)}
          </div>
        </section>}
      </div>}
      {route.page === "chat" && <section className="chat-stage" aria-label={currentReport ? "Чат по отчёту «" + currentReport.name + "»" : "Чат с AI-аналитиком"}>
        <MessageScrollerProvider key={route.id} autoScroll>
          <MessageScroller className="chat-thread">
            <MessageScrollerViewport className="chat-viewport">
              <MessageScrollerContent className="chat-column gap-0 pt-3 pb-3" aria-live="polite">
                <MessageScrollerItem messageId="welcome" className="chat-intro">
                  <ChatMessage animate={!messages.length}>
                    <Bubble variant="ghost"><BubbleContent>
                      <p className="font-medium">Здравствуйте! {currentReport ? "Что разберём в этом отчёте?" : "Чем могу помочь?"}</p>
                      <p>{currentReport ? <><strong className="font-medium">{currentReport.name}.</strong> Выберите действие или задайте свой вопрос.</>
                        : "Выберите отчёт или задайте вопрос о показателях."}</p>
                    </BubbleContent></Bubble>
                    <div className="grid gap-2">
                      {messages.length === 0 && quickActions}
                      <div className="flex flex-wrap items-center gap-2">
                        {currentReport && messages.length === 0 && <Button variant="outline" size="sm" className={actionClass}
                          onClick={event => showReportPanel(event.currentTarget, "preview", reportResponse(currentReport))}>
                          <FileText data-icon="inline-start" />Посмотреть отчёт
                        </Button>}
                        {picker}
                        {route.historyStart > 0 && <Button variant="ghost" size="sm" onClick={() => setRoute(current => ({ ...current, historyStart: 0 }))}>
                          Показать историю
                        </Button>}
                      </div>
                    </div>
                  </ChatMessage>
                </MessageScrollerItem>
                {chatEntries.map(({ entry, id, responses }, index) => {
                  if (entry.attachmentIds?.length) {
                    const attachments = entry.attachmentIds.map(id => getReport(id) ?? workspace.chatFiles?.[id]).filter(Boolean);
                    return <React.Fragment key={id}>
                      <MessageScrollerItem className="chat-question" messageId={id + ":files"} scrollAnchor>
                        <ChatMessage align="end" animate={animatedMessageId === entry.id}>
                          <MessageHeader className="gap-2 px-0">
                            <span className="chat-question-time"><AnswerTime timestamp={entry.askedAt} /></span>Вы
                          </MessageHeader>
                          <AttachmentGroup className="max-w-full">
                            {attachments.map(file => <ChatAttachment key={file.id} file={file}
                              onOpen={event => file.imageType ? setPhoto(file)
                                : showReportPanel(event.currentTarget, "preview", reportResponse(file))}
                              onDownload={() => void download(file)} />)}
                            {attachments.length < entry.attachmentIds.length && <Badge variant="outline">Отчёт удалён</Badge>}
                          </AttachmentGroup>
                        </ChatMessage>
                      </MessageScrollerItem>
                      {attachments.length > 0 && <MessageScrollerItem messageId={id + ":next"}>
                        <ChatMessage animate={animatedMessageId === entry.id}>
                          <p>{attachments.some(file => !file.imageType)
                            ? "Отчёт добавлен. Что хотите с ним сделать?"
                            : "Фото добавлено в чат. Для расчётов выберите или загрузите отчёт."}</p>
                          {index === messages.length - 1 && <div className="flex flex-col items-start gap-2">{quickActions}{picker}</div>}
                        </ChatMessage>
                      </MessageScrollerItem>}
                    </React.Fragment>;
                  }
                  const clarification = entry.clarification;
                  const questionReports = (entry.contextIds ?? []).map(getReport).filter(Boolean);
                  const showContext = questionReports.length > 1 || (questionReports.length === 1 && questionReports[0].id !== currentReport?.id);
                  const fallbackText = entry.fileContextOnly
                    ? "Для этого действия в прикреплённом файле не определены нужные показатели. Для CSV, TSV и табличного TXT можно посмотреть строки или суммы числовых столбцов."
                    : entry.noContextMatch
                    ? "В выбранных отчётах нет данных для этого действия. Выберите другой отчёт или задайте вопрос об этих данных."
                    : "Попробуйте спросить о выручке, налогах, пенях или контрагентах из отчётов.";
                  return <React.Fragment key={id}>
                    <MessageScrollerItem className="chat-question" messageId={id + ":question"} scrollAnchor>
                        <ChatMessage align="end" animate={animatedMessageId === entry.id}>
                          <MessageHeader className="gap-2 px-0">
                            <span className="chat-question-time"><AnswerTime timestamp={entry.askedAt} /></span>Вы
                          </MessageHeader>
                          <Bubble align="end" variant="secondary"><BubbleContent className="rounded-br-sm">{entry.text}</BubbleContent></Bubble>
                        </ChatMessage>
                      {showContext && <div className="mt-1 flex justify-end">
                        <Popover>
                          <PopoverTrigger render={<Button type="button" variant="ghost" size="xs" className="text-muted-foreground" />}>
                            Контекст ({questionReports.length})<ChevronDown />
                          </PopoverTrigger>
                          <PopoverContent align="end">
                            <PopoverTitle>Выбраны для этого вопроса</PopoverTitle>
                            <ul className="grid gap-1">
                              {questionReports.map(report => <li key={report.id}>{report.name}</li>)}
                            </ul>
                          </PopoverContent>
                        </Popover>
                      </div>}
                    </MessageScrollerItem>
                    <MessageScrollerItem messageId={id + ":answer"}>
                      <ChatMessage animate={animatedMessageId === entry.id}>
                      {entry.greeting ? <><p>Здравствуйте! {currentReport ? "Задайте вопрос об этом отчёте." : "Выберите отчёт или задайте вопрос о показателях."}</p>
                        <div className="flex flex-wrap gap-2">{picker}{quickActions}</div></>
                      : clarification ? <ChatClarification kind={clarification} resolved={index !== messages.length - 1} onChoose={value => {
                        if (clarification === "revenue") ask(value === "trade" ? "Только Вектор-Торг" : "Вся группа", 2, value === "trade" ? "trade" : undefined);
                        else ask(questions[Number(value)], Number(value));
                      }} /> : responses.length ? responses.map(response =>
                        <React.Fragment key={response.key}>
                            <Answer response={response} draggable={assembling} />
                            {responses.length === 1 && replyToolbar(responses, entry, id)}
                            {index === messages.length - 1 && responses.length === 1 && !entry.summaryReportIds && reportFollowUps[response.answer] &&
                              <ChatFollowUp topic={response.answer} quickActions={quickActions}
                                onChoose={choice => ask(choice.label, response.answer, choice.scope, choice.value)} />}
                        </React.Fragment>
                      ) : <><Answer response={{ key: id, data: { text: fallbackText } }} />
                        {entry.fileContextOnly && tableActions}
                        {entry.noContextMatch && picker}
                        {replyToolbar([{ key: id, data: { text: fallbackText } }], entry, id, false)}</>}
                      {responses.length > 1 && replyToolbar(responses, entry, id)}
                      </ChatMessage>
                    </MessageScrollerItem>
                  </React.Fragment>;
                })}
              </MessageScrollerContent>
            </MessageScrollerViewport>
            {messages.length > 0 && <MessageScrollerButton aria-label="К последнему сообщению" />}
          </MessageScroller>
        </MessageScrollerProvider>
        {composer}
      </section>}
    </SidebarInset>
    </ResizablePanel>
    {inlinePanel && <ResizableHandle withHandle className="bg-transparent [&>div]:opacity-60 hover:[&>div]:opacity-100 focus-visible:[&>div]:opacity-100"
      aria-label="Ширина панели отчёта" />}
    {inlinePanel && <ResizablePanel id="report-panel" className="h-dvh" defaultSize={panelSize.current} minSize="300px"
      maxSize="58%" onResize={size => { if (size.asPercentage > 0) panelSize.current = size.asPercentage + "%"; }}>
      {reportPanel}
    </ResizablePanel>}
    </ResizablePanelGroup>
    {!inlinePanel && reportPanel}
    {photo && <PhotoPreview file={photo} onClose={() => setPhoto(null)} />}
    {(!panel || tourStep !== null) && <WorkspaceGuide step={tourStep} onStep={changeGuideStep} route={route} hasDemo={hasDemo} />}
    <WorkspaceSearch open={searchOpen} onOpenChange={setSearchOpen} reports={reports} chats={chats} reportChatTitles={reportChatTitles}
      returnFocus={searchTrigger} onSelect={entry => {
        setSearchOpen(false);
        if (entry.report) openReport(entry.id);
        else navigate(entry.page, entry.id);
      }} />
    <Dialog open={Boolean(modal)} onOpenChange={open => { if (!open) setModal(null); }}>
      {modal && <DialogContent>
        <DialogHeader><DialogTitle>{modalTitles[modal.kind]}</DialogTitle><DialogDescription>
          {modal.kind === "deleteChat" ? "История чата «" + modal.name + "» будет удалена. Связанные отчёты останутся в каталоге."
            : modal.kind === "deleteReport" ? batchDelete
              ? "Выбранные отчёты и их чаты будут удалены. Остальные отчёты останутся в каталоге."
              : "«" + modal.name + "» и его чат будут удалены. Отчёты, созданные на его основе, останутся в каталоге."
            : "Название будет видно в списке чатов."}
        </DialogDescription></DialogHeader>
        {modal.kind !== "renameChat" ? <DialogFooter>
          <Button variant="outline" onClick={() => setModal(null)}>Отмена</Button>
          <Button variant="destructive" onClick={modal.kind === "deleteReport" ? deleteReports : deleteChat}>
            {modal.kind === "deleteReport" ? batchDelete ? "Удалить выбранные (" + modal.ids.length + ")" : "Удалить отчёт" : "Удалить чат"}
          </Button>
        </DialogFooter> : <form className="grid gap-4" onSubmit={finishDialog}>
          <FieldGroup>
          <Field>
            <FieldLabel htmlFor="report-chat-name">Название чата</FieldLabel>
            <Input id="report-chat-name" name="name" required maxLength={90} defaultValue={modal.name} />
          </Field>
          </FieldGroup>
          <DialogFooter><Button type="button" variant="outline" onClick={() => setModal(null)}>Отмена</Button><Button type="submit">Сохранить</Button></DialogFooter>
        </form>}
      </DialogContent>}
    </Dialog>
  </SidebarProvider></LayoutGroup>;
}

createRoot(document.getElementById("root")).render(<Toaster><App /></Toaster>);
