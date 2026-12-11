import "@fontsource-variable/onest";
import { AutoHeight } from "@animate-ui/react/primitives/effects/auto-height";
import { Effect } from "@animate-ui/react/primitives/effects/effect";
import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Bar, BarChart, LabelList, ReferenceLine, XAxis, YAxis } from "recharts";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  ArrowUp, BadgeCheck, Bell, ChevronDown, ChevronRight, ChevronsUpDown, CreditCard, EllipsisVertical, FilePenLine, FileText, FileUp, Folder, FolderOpen,
  FolderInput, FolderMinus, FolderPlus, GlobeIcon, LayoutGrid, List, LogOut, MessageSquare, Moon, MoreHorizontal, PanelLeftClose, PanelLeftOpen, PaperclipIcon, Pencil, Plus, Search, Sparkles, Sun, Trash2,
} from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader,
  SidebarInset, SidebarMenu, SidebarMenuAction, SidebarMenuButton, SidebarMenuItem, SidebarMenuSub, SidebarMenuSubItem, SidebarMenuSubButton, SidebarProvider, SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ChartContainer } from "@/components/ui/chart";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupTextarea } from "@/components/ui/input-group";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Message, MessageContent } from "@/components/ui/message";
import { MessageScroller, MessageScrollerProvider, MessageScrollerViewport, MessageScrollerContent, MessageScrollerItem, MessageScrollerButton } from "@/components/ui/message-scroller";
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription } from "@/components/ui/empty";
import { Questionnaire, QuestionnaireActions, QuestionnaireChoice, QuestionnaireChoices, QuestionnaireDescription, QuestionnaireError, QuestionnaireItem, QuestionnaireSubmit, QuestionnaireTitle } from "@/components/ui/questionnaire";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Toaster, toast } from "@/components/ui/toast";
import { answerData, dominantQuestion, format, groups, importAnswer, period, questions, reportNames, reportOverview, starter } from "./data";
import { fileAccess, filesInSession, inspectFile } from "./files";
import logoMarkup from "./fns-logo.svg";
import markMarkup from "./fns-mark.svg";
import profileAvatar from "./shadcn-avatar.jpg";
import DotGrid from "./react-bits/DotGrid";

const storageKey = "vector-workspace-v1";
const clarificationsEnabled = false;
const types = { typical: "Типовой", saved: "Сохранённый", imported: "Загруженный" };
const reportStatuses = {
  attention: { label: "Требует внимания", variant: "destructive", order: 0 },
  info: { label: "К сведению", variant: "secondary", order: 1 },
  pending: { label: "Ожидает анализа", variant: "outline", order: 2 },
};
const reportIcons = { typical: FileText, saved: FilePenLine, imported: FileUp };
const idFor = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
const normalized = text => text.trim().toLocaleLowerCase("ru");
const allowed = ["csv", "tsv", "txt", "pdf", "xlsx"];
const reportPlural = new Intl.PluralRules("ru");
const reportTotal = count => count + " " + ({ one: "отчёт", few: "отчёта", many: "отчётов" }[reportPlural.select(count)] || "отчёта");
function readWorkspace() {
  try { return JSON.parse(localStorage.getItem(storageKey)) || {}; }
  catch { return {}; }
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
          {items.map(([name, Icon, action]) => <DropdownMenuItem key={name} onClick={action}><Icon />{name}</DropdownMenuItem>)}
        </DropdownMenuGroup>
      </React.Fragment>)}
    </DropdownMenuContent>
  </DropdownMenu>;
}

function ReportBadge({ type }) {
  return <Badge variant={type === "saved" ? "secondary" : "outline"}>{types[type]}</Badge>;
}

function sourceReportId(report) {
  if (report?.type === "typical") return report.id;
  return report?.sourceReportId ?? (report?.id === "saved-example" ? "revenue" : undefined);
}

function reportRows(visible, reports) {
  const typicalReports = new Map(reports.filter(report => report.type === "typical").map(report => [report.id, report]));
  const roots = new Map();
  function getRoot(report) {
    if (!roots.has(report.id)) {
      const { summary, status } = reportOverview(report);
      roots.set(report.id, { report, summary, status: reportStatuses[status], children: [] });
    }
    return roots.get(report.id);
  }
  for (const report of visible) {
    const source = report.type === "saved" ? typicalReports.get(sourceReportId(report)) : undefined;
    if (!source) {
      getRoot(report);
      continue;
    }
    const { summary, status } = reportOverview(report);
    getRoot(source).children.push({ report, summary, status: reportStatuses[status], sourceName: source.name });
  }
  return [...roots.values()]
    .sort((a, b) => Number(b.report.type === "typical") - Number(a.report.type === "typical") || a.status.order - b.status.order)
    .flatMap(row => [row, ...row.children]);
}

function ReportTitleLink({ report, sourceName, onOpen }) {
  const Icon = reportIcons[report.type];
  return <Tooltip>
    <TooltipTrigger render={<Button variant="ghost" className="h-auto min-h-8 max-w-60 justify-start px-2 py-1 text-left whitespace-normal"
      aria-description={sourceName ? "На основе отчёта «" + sourceName + "»" : undefined} onClick={onOpen} />}>
      <Icon aria-hidden="true" />{report.name}
    </TooltipTrigger>
    <TooltipContent>{types[report.type]} отчёт</TooltipContent>
  </Tooltip>;
}

function EvidenceTable({ headings, rows }) {
  return <Table>
    <TableHeader><TableRow>{headings.map((label, index) => <TableHead key={index}>{label}</TableHead>)}</TableRow></TableHeader>
    <TableBody>{rows.map((row, i) => <TableRow key={i}>{row.map((value, j) => <TableCell className="whitespace-normal" key={j}>{value}</TableCell>)}</TableRow>)}</TableBody>
  </Table>;
}

const reportChartConfig = { value: { label: "Значение", color: "var(--primary)" } };

function ReportChart({ bars, unit }) {
  const data = bars.map(([company, value]) => ({ company, value }));
  const max = Math.max(1, ...data.map(({ value }) => Math.abs(value)));
  const signed = data.some(({ value }) => value < 0);
  const height = Math.max(72, 32 * data.length);
  return <figure aria-label="Сравнение показателей">
    <ChartContainer config={reportChartConfig} className="aspect-auto w-full" style={{ height }} initialDimension={{ width: 460, height }}>
      <BarChart accessibilityLayer data={data} layout="vertical">
        <XAxis type="number" hide domain={[signed ? -max : 0, max * 1.4]} />
        <YAxis type="category" dataKey="company" width={113} tickLine={false} axisLine={false} />
        {signed && <ReferenceLine x={0} stroke="var(--border)" />}
        <Bar dataKey="value" fill="var(--color-value)" barSize={12} radius={4} isAnimationActive={false}>
          <LabelList dataKey="value" position="right" className="fill-foreground" formatter={value => format(value) + unit} />
        </Bar>
      </BarChart>
    </ChartContainer>
    <ul className="sr-only">
      {data.map(({ company, value }) => <li key={company}>{company} {format(value)}{unit}</li>)}
    </ul>
  </figure>;
}

function Answer({ data, onSave, embedded = false }) {
  const Surface = embedded ? "div" : Card;
  const Heading = embedded ? "div" : CardHeader;
  const Details = embedded ? "div" : CardContent;
  return <Surface className={embedded ? "thread-answer" : "gap-4"}>
    <Heading>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h2 className={embedded ? "text-lg font-semibold" : "text-xl font-semibold"}>{data.title}</h2>
      </div>
      <p className={(embedded ? "mt-2 text-sm leading-6" : "text-sm text-muted-foreground") + " max-w-[72ch]"}>{data.text}</p>
    </Heading>
    {(data.stats || data.bars || data.headings || data.note) && <Details className="grid gap-4">
      {data.stats && <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {data.stats.map(([label, value]) => <Card key={label} size="sm">
          <CardContent><dl><dt className="text-xs text-muted-foreground">{label}</dt><dd className="numeric text-lg font-semibold">{value}</dd></dl></CardContent>
        </Card>)}
      </div>}
      {data.bars && <ReportChart bars={data.bars} unit={data.unit} />}
      {data.headings && <Collapsible defaultOpen={!data.bars} className={embedded ? "group/evidence" : "group/evidence rounded-lg border"}>
        <CollapsibleTrigger render={<Button variant="ghost" className="w-full justify-between px-3" />}>На чём основан вывод<ChevronDown className="group-data-[open]/evidence:rotate-180" /></CollapsibleTrigger>
        <CollapsibleContent className="px-3 pb-3">
          <EvidenceTable headings={data.headings} rows={data.rows} />
          {data.detail && <p className="mt-2 text-xs text-muted-foreground">{data.detail}</p>}
        </CollapsibleContent>
      </Collapsible>}
      {data.note && <Alert role="note"><AlertDescription>{data.note}</AlertDescription></Alert>}
    </Details>}
    {onSave && <Button size="sm" variant="ghost" className="w-fit text-muted-foreground" onClick={onSave}>Сохранить как отчёт</Button>}
  </Surface>;
}

const clarificationTopics = ["Причины просрочки", "Налоговая нагрузка", "Выручка", "Пени", "Общие контрагенты"];
const clarificationOptions = {
  revenue: [{ value: "group", label: "Вся группа" }, { value: "trade", label: "Только Вектор-Торг" }],
  topic: clarificationTopics.map((label, index) => ({ value: String(index), label })),
};
function ChatClarification({ kind, resolved, onChoose }) {
  const title = kind === "revenue" ? "Чью выручку сравнить за II и III кварталы?" : "Какой показатель вы хотите посмотреть?";
  if (resolved) return <p className="text-sm text-muted-foreground">{title}</p>;
  const choices = clarificationOptions[kind];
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

function ChatReply({ data, animate, onSave, children }) {
  const [characters, setCharacters] = useState(animate ? 0 : data.text.length);
  useEffect(() => {
    if (!animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCharacters(data.text.length);
      return;
    }
    let cursor = 0;
    const step = Math.max(5, Math.ceil(data.text.length / 30));
    const timer = setInterval(() => {
      cursor = Math.min(data.text.length, cursor + step);
      setCharacters(cursor);
      if (cursor === data.text.length) clearInterval(timer);
    }, 35);
    return () => clearInterval(timer);
  }, [animate, data.text]);
  if (animate && characters < data.text.length) {
    return <div className="thread-answer" aria-busy="true">
      <h2 className="text-lg font-semibold">{data.title}</h2>
      <p className="thread-stream text-sm leading-6" aria-hidden="true">{data.text.slice(0, characters)}</p>
    </div>;
  }
  return <><Answer embedded data={data} onSave={onSave} />{children}</>;
}

// Prompt markup from the shadcn/ui Base Rhea Chat demo.
function ChatComposer({ value, onChange, onSubmit, onAttach, onSearch }) {
  const formRef = useRef(null);
  const menuTrigger = useRef(null);
  const canSend = value.trim().length > 0;

  function submit(event) {
    event.preventDefault();
    if (canSend) onSubmit(value.trim());
  }

  return <form ref={formRef} onSubmit={submit} className="hero-composer w-full">
    <InputGroup className="bg-card! opacity-100!">
      <InputGroupTextarea
        value={value}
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
              <DropdownMenuItem onClick={onAttach}><PaperclipIcon /> Прикрепить отчёт</DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={() => onSearch(menuTrigger.current)}><GlobeIcon /> Найти отчёт или чат</DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        <InputGroupButton type="submit" variant="default" size="icon-sm" disabled={!canSend} className="ml-auto">
          <ArrowUp />
          <span className="sr-only">Отправить вопрос</span>
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  </form>;
}

function HomeBackdrop({ theme }) {
  const [animated, setAnimated] = useState(false);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    function sync() { setAnimated(!preference.matches && typeof WebGL2RenderingContext !== "undefined"); }
    sync();
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, []);

  return <div className="home-backdrop" aria-hidden="true">
    <div className="hero-dots" aria-hidden="true">
      {animated && <DotGrid dotSize={1.65} gap={16} baseColor={theme === "dark" ? "#3e505f" : "#c4c4c4"}
        activeColor={theme === "dark" ? "#60a3ff" : "#777777"} proximity={164} strength={0.17}
        swell={0.6} opacity={0.88} glow={0.12} fade={0} intro={false} clickShock={false} dpr={1.25} />}
    </div>
  </div>;
}

function HomePrompt({ onAsk, onAttach, onSearch }) {
  const [query, setQuery] = useState("");
  return <section className="home-hero" aria-labelledby="home-title">
    <div className="hero-copy">
      <h1 id="home-title">Задайте вопрос по отчётам</h1>
      <ChatComposer value={query} onChange={setQuery} onSubmit={onAsk} onAttach={onAttach} onSearch={onSearch} />
    </div>
  </section>;
}

function WorkspaceSearch({ open, onOpenChange, reports, chats, onSelect, returnFocus }) {
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);
  const term = normalized(query);
  const reportResults = reports.filter(report => normalized(report.name).includes(term))
    .map(report => ({ id: report.id, title: report.name, type: types[report.type], page: "view" }));
  const chatResults = Object.entries(chats).reverse().flatMap(([id, messages]) => {
    const report = reports.find(item => item.id === id);
    if (!messages.length || (term && ![report?.name || "", ...messages.map(message => message.text)].some(value => normalized(value).includes(term)))) return [];
    return [{ id, title: messages[0].text, type: report?.name || "Общий чат", page: "chat" }];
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
            {entries.map(entry => <CommandItem key={entry.id} value={entry.page + ":" + entry.id} className="workspace-search-result"
              onSelect={() => { setQuery(""); onSelect(entry); }}>
              <Icon />
              <span className="min-w-0 flex-1 truncate">{entry.title}</span>
              <span className="max-w-[35%] truncate text-xs text-muted-foreground">{entry.type}</span>
            </CommandItem>)}
          </CommandGroup>)}
        </CommandList>
      </Command>
    </DialogContent>
  </Dialog>;
}

function SidebarChatActions({ title, onDelete }) {
  const { isMobile } = useSidebar();
  return <DropdownMenu>
    <DropdownMenuTrigger render={<SidebarMenuAction showOnHover className="transition-opacity motion-reduce:transition-none" aria-label={"Действия чата: " + title} />}>
      <MoreHorizontal />
    </DropdownMenuTrigger>
    <DropdownMenuContent side={isMobile ? "bottom" : "right"} align={isMobile ? "end" : "start"}>
      <DropdownMenuGroup>
        <DropdownMenuItem onClick={onDelete}><Trash2 /> Удалить чат</DropdownMenuItem>
      </DropdownMenuGroup>
    </DropdownMenuContent>
  </DropdownMenu>;
}

function SidebarReport({ report, messages, active, onChat, onDelete }) {
  const [open, setOpen] = useState(active);
  useEffect(() => { if (active) setOpen(true); }, [active]);
  if (!messages?.length) {
    return <SidebarMenuItem>
      <SidebarMenuButton isActive={active} onClick={() => onChat(report.id)}>
        <FileText /><span>{report.name}</span>
      </SidebarMenuButton>
    </SidebarMenuItem>;
  }
  return <Collapsible open={open} onOpenChange={setOpen} render={<SidebarMenuItem />}>
    <CollapsibleTrigger render={<SidebarMenuButton className="sidebar-report-trigger" />}>
      <FileText /><span className="min-w-0 flex-1 truncate">{report.name}</span><ChevronRight className="sidebar-report-chevron" />
    </CollapsibleTrigger>
    <SidebarChatActions title={report.name} onDelete={() => onDelete(report.id, report.name)} />
    <CollapsibleContent>
      <SidebarMenuSub><SidebarMenuSubItem>
        <SidebarMenuSubButton className="w-full text-left" render={<button type="button" onClick={() => onChat(report.id)} />} isActive={active}>
          <span>{messages[0].text}</span>
        </SidebarMenuSubButton>
      </SidebarMenuSubItem></SidebarMenuSub>
    </CollapsibleContent>
  </Collapsible>;
}

function SidebarAccount({ isMobile }) {
  const accountAvatar = <Avatar className="h-8 w-8 rounded-lg">
    <AvatarImage src={profileAvatar} alt="" />
    <AvatarFallback className="rounded-lg">ФД</AvatarFallback>
  </Avatar>;
  return <SidebarFooter>
    <SidebarMenu><SidebarMenuItem>
      <DropdownMenu>
        <DropdownMenuTrigger render={<SidebarMenuButton size="lg" className="group-data-[collapsible=icon]:mx-auto data-popup-open:bg-sidebar-accent data-popup-open:text-sidebar-accent-foreground" aria-label="Аккаунт финансового директора" />}>
          {accountAvatar}
          <div className="sidebar-label grid min-w-0 flex-1 text-left text-sm leading-tight">
            <span className="truncate font-medium">Финансовый директор</span>
            <span className="truncate text-xs">m@example.com</span>
          </div>
          <ChevronsUpDown className="sidebar-label ml-auto" />
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-(--anchor-width) min-w-56 rounded-lg" side={isMobile ? "bottom" : "right"} align="end" sideOffset={4}>
          <DropdownMenuGroup><DropdownMenuLabel className="p-0 font-normal">
            <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
              {accountAvatar}
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">Финансовый директор</span>
                <span className="truncate text-xs">m@example.com</span>
              </div>
            </div>
          </DropdownMenuLabel></DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup><DropdownMenuItem><Sparkles /> Перейти на Pro</DropdownMenuItem></DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem><BadgeCheck /> Аккаунт</DropdownMenuItem>
            <DropdownMenuItem><CreditCard /> Оплата</DropdownMenuItem>
            <DropdownMenuItem><Bell /> Уведомления</DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup><DropdownMenuItem><LogOut /> Выйти</DropdownMenuItem></DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </SidebarMenuItem></SidebarMenu>
  </SidebarFooter>;
}

function VectorSidebar({ reports, chats, route, onCatalog, onNewChat, onChat, onSearch, onDelete }) {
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
  const recent = Object.entries(chats).filter(([key, messages]) => (key.startsWith("chat-") || key === "general") && messages.length).slice(-5).reverse();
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
    <SidebarContent>
      <SidebarGroup><SidebarMenu>
        <SidebarMenuItem><SidebarMenuButton className={primaryActionClass} tooltip="Новый чат" aria-label="Новый чат" onClick={onNewChat}><Plus /><span className="sidebar-label">Новый чат</span></SidebarMenuButton></SidebarMenuItem>
        <SidebarMenuItem><SidebarMenuButton className={primaryActionClass} tooltip="Поиск" aria-label="Поиск по чатам и отчётам" aria-haspopup="dialog" onClick={event => onSearch(event.currentTarget)}><Search /><span className="sidebar-label">Поиск</span></SidebarMenuButton></SidebarMenuItem>
        <SidebarMenuItem><SidebarMenuButton className={primaryActionClass} tooltip="Все отчёты" aria-label="Все отчёты" onClick={onCatalog} isActive={route.page === "catalog"}><LayoutGrid /><span className="sidebar-label">Все отчёты</span></SidebarMenuButton></SidebarMenuItem>
      </SidebarMenu></SidebarGroup>
      <SidebarGroup className="group-data-[collapsible=icon]:hidden">
        <SidebarGroupLabel>Чаты по отчётам</SidebarGroupLabel>
        <SidebarGroupContent><SidebarMenu>
          {reports.map(report => <SidebarReport key={report.id} report={report} messages={chats[report.id]} active={active === report.id} onChat={onChat} onDelete={onDelete} />)}
        </SidebarMenu></SidebarGroupContent>
      </SidebarGroup>
      {recent.length > 0 && <SidebarGroup className="group-data-[collapsible=icon]:hidden">
        <SidebarGroupLabel>Недавние чаты</SidebarGroupLabel>
        <SidebarGroupContent><SidebarMenu>
          {recent.map(([id, messages]) => <SidebarMenuItem key={id}>
            <SidebarMenuButton isActive={active === id} onClick={() => onChat(id)}><MessageSquare /><span>{messages[0].text}</span></SidebarMenuButton>
            <SidebarChatActions title={messages[0].text} onDelete={() => onDelete(id, messages[0].text)} />
          </SidebarMenuItem>)}
        </SidebarMenu></SidebarGroupContent>
      </SidebarGroup>}
    </SidebarContent>
    <SidebarAccount isMobile={isMobile} />
  </Sidebar>;
}

function App() {
  const [workspace, update] = useState(readWorkspace);
  const reports = workspace.reports ?? starter;
  const folders = workspace.folders ?? groups;
  const chats = workspace.chats ?? {};
  const theme = workspace.theme === "light" ? "light" : "dark";
  const [route, setRoute] = useState({ page: "catalog" });
  const [group, setGroup] = useState(null);
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [layout, setLayout] = useState("list");
  const [modal, setModal] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchTrigger = useRef(null);
  const noticeId = useRef(null);
  const [draft, setDraft] = useState("");
  const [streamId, setStreamId] = useState(null);
  const [dropTarget, setDropTarget] = useState(null);
  const fileInput = useRef(null);
  const fileGroup = useRef(null);
  const dragged = useRef(null);
  const getReport = id => reports.find(report => report.id === id);
  const getFolder = id => folders.find(folder => folder.id === id);
  const currentReport = getReport(route.id);
  const messages = route.page === "chat" ? chats[route.id] ?? [] : [];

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
        children: notice.page === "chat" ? "Начать чат" : "Открыть отчёт",
        onClick: () => navigate(notice.page, notice.id),
      } : undefined,
    }) : null;
  }
  function navigate(page, id) { setRoute({ page, id }); setDraft(""); setStreamId(null); setNotice(null); window.scrollTo(0, 0); }
  function resetFilters() { setFilter("all"); setQuery(""); }
  function catalog() { resetFilters(); setGroup(null); navigate("catalog"); }
  function newChat() { navigate("chat", "chat-" + idFor()); }
  function openSearch(trigger) { searchTrigger.current = trigger; setSearchOpen(true); }
  function browseFiles(folder = group) { fileGroup.current = folder; fileInput.current.click(); }
  function patch(change) { update(previous => typeof change === "function" ? { ...previous, ...change(previous) } : { ...previous, ...change }); }
  function updateReports(change) { patch(previous => ({ reports: change(previous.reports ?? starter) })); }
  function moveReport(id, target) {
    updateReports(items => items.map(report => report.id === id ? { ...report, group: target } : report));
    setNotice({ text: target ? "Отчёт перемещён." : "Отчёт убран из группы." });
  }
  function startGroup(ids = []) { setModal({ kind: "group", ids, name: "" }); }
  function changeGroup(id) { setGroup(id); }
  async function importFiles(files, target) {
    const additions = [];
    for (const file of files) {
      const extension = file.name.split(".").at(-1).toLowerCase();
      if (!file.size || !allowed.includes(extension)) continue;
      const id = idFor();
      const report = { id, filename: file.name, name: file.name.slice(0, -(extension.length + 1)), period: "—", type: "imported", group: target };
      filesInSession.set(id, file);
      await fileAccess(id, file);
      if (["csv", "tsv", "txt"].includes(extension) && file.size <= 5 * 1024 * 1024) {
        try { report.sample = await inspectFile(file, extension); } catch { /* Keep the original file as an attachment. */ }
      }
      additions.push(report);
    }
    if (!additions.length) { setNotice({ text: "Выберите непустые файлы CSV, TSV, TXT, PDF или XLSX." }); return; }
    updateReports(items => [...additions, ...items]);
    navigate("catalog");
    setGroup(target);
    resetFilters();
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
  function recordQuestion(chatId, value, answer, scope) {
    const text = value.trim();
    if (!text) return;
    const entry = { id: idFor(), text };
    const previous = chats[chatId]?.at(-1);
    if (getReport(chatId)?.type === "imported") entry.fileMode = /итог|сумм|сколько/i.test(text) ? "totals" : "preview";
    else if (scope || (/^(только|по).*торг/i.test(text) && (previous?.answer === 2 || previous?.clarification === "revenue"))) { entry.answer = 2; entry.scope = "trade"; }
    else {
      entry.answer = answer ?? dominantQuestion(text);
      if (entry.answer === 2 && /только.*торг/i.test(text)) entry.scope = "trade";
      if (clarificationsEnabled && answer === undefined && entry.answer === 2 && !entry.scope && !/сравн|квартал|рост|групп|торг/i.test(text)) {
        entry.clarification = "revenue";
        delete entry.answer;
      } else if (clarificationsEnabled && entry.answer === undefined) entry.clarification = "topic";
    }
    setStreamId(entry.id);
    patch(previous => ({ chats: { ...previous.chats, [chatId]: [...(previous.chats?.[chatId] ?? []), entry] } }));
  }
  function ask(value, answer, scope) {
    recordQuestion(route.id, value, answer, scope);
    setDraft("");
  }
  function askFromHome(value) {
    const id = "chat-" + idFor();
    navigate("chat", id);
    recordQuestion(id, value);
  }
  function deleteChat() {
    const { id } = modal;
    patch(previous => {
      const nextChats = { ...previous.chats };
      delete nextChats[id];
      return { chats: nextChats };
    });
    if (route.page === "chat" && route.id === id) {
      if (getReport(id)) navigate("view", id);
      else newChat();
    }
    setModal(null);
    setNotice({ text: "Чат удалён." });
  }
  function finishDialog(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    if (modal.kind !== "move" && !name) return;
    if (modal.kind === "group") {
      const id = idFor();
      patch(previous => ({
        folders: [...(previous.folders ?? groups), { id, name }],
        reports: (previous.reports ?? starter).map(report => modal.ids.includes(report.id) ? { ...report, group: id } : report),
      }));
      setGroup(id); resetFilters(); setNotice({ text: "Группа создана." });
    } else if (modal.kind === "rename") {
      patch(previous => ({ folders: (previous.folders ?? groups).map(folder => folder.id === modal.id ? { ...folder, name } : folder) }));
    } else if (modal.kind === "move") {
      moveReport(modal.id, data.get("folder"));
    } else {
      const entry = modal.entry;
      const id = idFor();
      updateReports(items => [{
        id, name, type: "saved", group: currentReport?.group ?? null,
        sourceReportId: sourceReportId(currentReport),
        period: [1, 2].includes(entry.answer) ? "II–III кварталы 2026" : period,
        answer: entry.answer, scope: entry.scope, question: entry.text,
      }, ...items]);
      setNotice({ text: "Отчёт сохранён.", id, page: "view" });
    }
    setModal(null);
  }
  function reportMenu(report) {
    return [
      [
        ["Открыть отчёт", FileText, () => navigate("view", report.id)],
        ["Чат по отчёту", MessageSquare, () => navigate("chat", report.id)],
      ],
      [
        ["Создать группу", FolderPlus, () => startGroup([report.id])],
        ...(folders.length ? [["Переместить в группу", FolderInput, () => setModal({ kind: "move", id: report.id })]] : []),
      ],
      ...(report.group ? [[["Убрать из группы", FolderMinus, () => moveReport(report.id, null)]]] : []),
    ];
  }
  function dropOn(event, target, type) {
    if (!dragged.current || dragged.current === target) return;
    event.preventDefault(); event.stopPropagation();
    const from = dragged.current;
    dragged.current = null; setDropTarget(null);
    if (type === "folder") moveReport(from, target);
    else startGroup([from, target]);
  }
  function dragProps(id, type) {
    return {
      onDragOver(event) { if (dragged.current && dragged.current !== id) { event.preventDefault(); setDropTarget(id); } },
      onDragLeave(event) { if (!event.currentTarget.contains(event.relatedTarget)) setDropTarget(null); },
      onDrop(event) { dropOn(event, id, type); },
      ...(type === "report" && {
        draggable: true,
        onDragStart(event) { dragged.current = id; event.dataTransfer.effectAllowed = "move"; event.dataTransfer.setData("text/plain", id); },
        onDragEnd() { dragged.current = null; setDropTarget(null); },
      }),
    };
  }

  const matching = reports.filter(report => (filter === "all" || report.type === filter) && normalized(report.name).includes(normalized(query)));
  const visible = matching.filter(report => !group || report.group === group);
  const tableReports = layout === "list" ? reportRows(visible, reports) : [];
  const folderOverview = layout === "folders" && !group;
  const reportCards = folderOverview ? visible.filter(report => !getFolder(report.group)) : visible;
  const visibleFolders = folderOverview ? folders
    .map(folder => ({ ...folder, count: matching.filter(report => report.group === folder.id).length }))
    .filter(folder => folder.count > 0 || (filter === "all" && (!query.trim() || normalized(folder.name).includes(normalized(query))))) : [];
  const modalTitles = { group: "Создать группу", rename: "Переименовать группу", move: "Переместить в группу", save: "Сохранить как отчёт", deleteChat: "Удалить чат?" };
  const imported = currentReport?.type === "imported";
  const composer = <div className="chat-column chat-dock"><ChatComposer value={draft} onChange={setDraft}
    onSubmit={value => {
      if (route.page === "view") navigate("chat", route.id);
      ask(value);
    }} onAttach={() => browseFiles(currentReport?.group ?? null)} onSearch={openSearch} /></div>;

  return <SidebarProvider className="relative isolate bg-background" style={{ "--sidebar-width": "15.25rem", "--sidebar-width-icon": "4rem" }}>
    <VectorSidebar reports={reports} chats={chats} route={route} onCatalog={catalog} onNewChat={newChat}
      onChat={id => navigate("chat", id)}
      onSearch={openSearch} onDelete={(id, name) => setModal({ kind: "deleteChat", id, name })} />
    {route.page === "catalog" && <HomeBackdrop theme={theme} />}
    <SidebarInset className={"workspace-frame min-w-0 overflow-hidden bg-transparent " + (route.page !== "catalog" ? "chat-workspace" : "")}>
      <header className={"workspace-header flex h-12 shrink-0 items-center gap-2 px-4 md:h-[5.5rem] lg:px-6 " + (route.page === "catalog" ? "home-header" : "")}>
        <SidebarTrigger className="md:hidden" aria-label="Открыть боковую панель" />
        {route.page !== "catalog" && <>
          <Separator orientation="vertical" className="mx-1 data-[orientation=vertical]:h-4 md:hidden" />
          <Breadcrumb aria-label="Путь к текущему разделу">
            <BreadcrumbList>
              <BreadcrumbItem><BreadcrumbLink render={<button type="button" onClick={catalog} />}>Отчёты</BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem><BreadcrumbPage>{route.page === "chat" ? "AI-аналитик" : currentReport?.name}</BreadcrumbPage></BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </>}
        <ToggleGroup value={[theme]} onValueChange={([value]) => value && patch({ theme: value })} variant="outline" size="sm" spacing={0} data-horizontal="" className="ml-auto shrink-0" aria-label="Цветовая тема">
          <ToggleGroupItem value="light" aria-label="Светлая тема" title="Светлая тема"><Sun /></ToggleGroupItem>
          <ToggleGroupItem value="dark" aria-label="Тёмная тема" title="Тёмная тема"><Moon /></ToggleGroupItem>
        </ToggleGroup>
      </header>
      <Input ref={fileInput} type="file" accept=".csv,.tsv,.txt,.pdf,.xlsx" multiple hidden onChange={event => {
        const files = Array.from(event.currentTarget.files);
        event.currentTarget.value = "";
        if (files.length) void importFiles(files, fileGroup.current);
      }} />
      {route.page === "catalog" && <div>
        <HomePrompt onAsk={askFromHome} onAttach={() => browseFiles(null)} onSearch={openSearch} />
        <section className={"report-library " + (dropTarget === "upload" ? "folder-target" : "")} aria-labelledby="library-title"
          onDragOver={event => {
            if (!dragged.current && Array.from(event.dataTransfer.types).includes("Files")) {
              event.preventDefault();
              setDropTarget("upload");
            }
          }}
          onDragLeave={event => {
            if (!event.currentTarget.contains(event.relatedTarget)) setDropTarget(null);
          }}
          onDrop={event => {
            if (!dragged.current && event.dataTransfer.files.length) {
              event.preventDefault();
              setDropTarget(null);
              void importFiles(Array.from(event.dataTransfer.files), group);
            }
          }}>
          <div className="library-heading flex flex-wrap items-center justify-between gap-3">
            <h2 id="library-title">Отчёты</h2>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={() => startGroup()}><Folder data-icon="inline-start" />Создать группу</Button>
              <Button variant="outline" size="sm" onClick={() => browseFiles()}><Plus data-icon="inline-start" />Добавить отчёт</Button>
            </div>
          </div>
          <Tabs className="flex-col gap-0" data-horizontal="" value={filter} onValueChange={setFilter} aria-label="Тип отчёта">
            <div className="library-toolbar flex flex-wrap items-center justify-between gap-3">
              <TabsList>{[["all","Все"],["typical","Типовые"],["saved","Сохранённые"],["imported","Загруженные"]].map(([value, name]) =>
                <TabsTrigger key={value} value={value}>{name}</TabsTrigger>
              )}</TabsList>
              <div className="flex flex-wrap items-center gap-2">
                <InputGroup className="w-44 sm:w-56">
                  <InputGroupInput className="h-full appearance-none py-0 leading-5" type="search" aria-label="Поиск по отчётам" placeholder="Поиск по отчётам" value={query} onChange={event => setQuery(event.target.value)} />
                  <InputGroupAddon><Search aria-hidden="true" /></InputGroupAddon>
                </InputGroup>
                <ToggleGroup variant="outline" spacing={0} data-horizontal="" value={[layout]} onValueChange={([value]) => value && setLayout(value)} aria-label="Вид отчётов">
                  <ToggleGroupItem value="folders" aria-label="Папки" title="Папки"><Folder /></ToggleGroupItem>
                  <ToggleGroupItem value="list" aria-label="Список" title="Список"><List /></ToggleGroupItem>
                </ToggleGroup>
              </div>
            </div>
            <AutoHeight className="-m-px p-px" deps={[filter]} transition={{ duration: 0.22, ease: "easeOut" }}>
              <TabsContent value={filter} render={<Effect key={filter} fade={{ initialOpacity: 0.35 }}
                slide={{ direction: "up", offset: 4 }} transition={{ duration: 0.18, ease: "easeOut" }} />}>
                {group && <Breadcrumb className="mb-4" aria-label="Путь к папке">
                  <BreadcrumbList>
                    <BreadcrumbItem><BreadcrumbLink render={<button type="button" onClick={() => changeGroup(null)} />}>Все папки</BreadcrumbLink></BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem><BreadcrumbPage>{getFolder(group)?.name}</BreadcrumbPage></BreadcrumbItem>
                  </BreadcrumbList>
                </Breadcrumb>}
                {!!visibleFolders.length && <div className="library-gallery">
                  {visibleFolders.map(folder => <Card key={folder.id} className={"library-tile " + (dropTarget === folder.id ? "folder-target" : "")} {...dragProps(folder.id, "folder")}>
                    <div className="tile-menu"><Actions label={"Действия группы " + folder.name} sections={[[
                      ["Переименовать группу", Pencil, () => setModal({ kind: "rename", id: folder.id, name: folder.name })],
                      ["Добавить отчёт в группу", FolderPlus, () => browseFiles(folder.id)],
                    ]]} /></div>
                    <Button variant="ghost" className="tile-open" onClick={() => changeGroup(folder.id)}>
                      <FolderOpen className="tile-symbol" />
                      <span className="tile-title">{folder.name}</span>
                      <span className="tile-meta">{reportTotal(folder.count)}</span>
                    </Button>
                  </Card>)}
                </div>}
                {!(visible.length || visibleFolders.length) && <Empty>
                  <EmptyHeader><EmptyDescription>{query ? "По этому запросу ничего не найдено." : "В этом разделе пока нет отчётов."}</EmptyDescription></EmptyHeader>
                </Empty>}
                {!!tableReports.length && <div className="library-table overflow-hidden rounded-lg border"><Table>
                  <TableHeader className="bg-muted/45"><TableRow>
                    <TableHead className="pl-4">Название</TableHead>
                    <TableHead>Главный вывод</TableHead>
                    <TableHead>Папка</TableHead>
                    <TableHead>Период</TableHead>
                    <TableHead>Статус</TableHead>
                    <TableHead className="w-12"><span className="sr-only">Действия</span></TableHead>
                  </TableRow></TableHeader>
                  <TableBody>{tableReports.map(({ report, summary, status, sourceName }) => <TableRow key={report.id} className={dropTarget === report.id ? "folder-target" : ""} {...dragProps(report.id, "report")}>
                    <TableCell className={sourceName ? "pl-9" : "pl-3"}><ReportTitleLink report={report} sourceName={sourceName} onOpen={() => navigate("view", report.id)} /></TableCell>
                    <TableCell className="min-w-52 whitespace-normal">{summary}</TableCell>
                    <TableCell>{getFolder(report.group)?.name || "—"}</TableCell>
                    <TableCell>{report.period}</TableCell>
                    <TableCell><Badge variant={status.variant}>{status.label}</Badge></TableCell>
                    <TableCell><Actions label={"Действия отчёта " + report.name} sections={reportMenu(report)} /></TableCell>
                  </TableRow>)}</TableBody>
                </Table></div>}
                {layout === "folders" && !!reportCards.length && <div className="library-gallery">
                  {reportCards.map(report => <Card key={report.id} className={"library-tile " + (dropTarget === report.id ? "folder-target" : "")} {...dragProps(report.id, "report")}>
                    <div className="tile-menu"><Actions label={"Действия отчёта " + report.name} sections={reportMenu(report)} /></div>
                    <Button variant="ghost" className="tile-open" onClick={() => navigate("view", report.id)}>
                      <FileText className="tile-symbol" />
                      <span className="tile-title">{report.name}</span>
                      <span className="tile-meta">{types[report.type]} · {report.period}</span>
                    </Button>
                  </Card>)}
                </div>}
              </TabsContent>
            </AutoHeight>
          </Tabs>
        </section>
      </div>}
      {route.page === "chat" && <section className="chat-stage" aria-label={currentReport ? "Чат по отчёту «" + currentReport.name + "»" : "Чат с AI-аналитиком"}>
        <MessageScrollerProvider key={route.id} autoScroll>
          {messages.length === 0 ? <div className="min-h-0 overflow-auto"><Empty className="min-h-full px-4 py-6">
            <EmptyHeader>
              <EmptyTitle>Что хотите узнать?</EmptyTitle>
              <EmptyDescription>Задайте вопрос по финансовым данным или выберите готовый.</EmptyDescription>
            </EmptyHeader>
            <div className="chat-column grid auto-rows-fr gap-2 sm:grid-cols-2">
              {(imported ? ["Покажи данные отчёта", "Какие итоги по числовым столбцам?"] : questions).map((question, index) =>
                <Button key={question} variant="outline" className="h-full min-h-16 w-full justify-start py-2 text-left whitespace-normal" onClick={() => ask(question, imported ? undefined : index)}>{question}</Button>
              )}
            </div>
          </Empty></div> : <MessageScroller className="chat-thread">
            <MessageScrollerViewport className="chat-viewport">
              <MessageScrollerContent className="chat-column gap-6 pt-4" aria-live="polite">
                {messages.map((entry, index) => {
                  const data = entry.answer !== undefined ? answerData(entry.answer, entry.scope)
                    : entry.fileMode ? importAnswer(currentReport, entry.fileMode) : null;
                  const id = entry.id || (route.id + ":" + index);
                  const clarification = clarificationsEnabled && (entry.clarification || (!data ? "topic" : undefined));
                  return <React.Fragment key={id}>
                    <MessageScrollerItem messageId={id + ":question"} scrollAnchor>
                      <Effect asChild fade slide={{ direction: "up", offset: 6 }} initial={streamId === entry.id ? "hidden" : false}
                        transition={{ duration: 0.2, ease: "easeOut" }}>
                        <Message align="end"><MessageContent>
                          <Bubble align="end" variant="muted"><BubbleContent>{entry.text}</BubbleContent></Bubble>
                        </MessageContent></Message>
                      </Effect>
                    </MessageScrollerItem>
                    {(clarification || data) && <MessageScrollerItem messageId={id + ":answer"}>
                      <Message><MessageContent className="gap-3">
                      {clarification ? <ChatClarification kind={clarification} resolved={index !== messages.length - 1} onChoose={value => {
                        if (clarification === "revenue") ask(value === "trade" ? "Только Вектор-Торг" : "Вся группа", 2, value === "trade" ? "trade" : undefined);
                        else ask(questions[Number(value)], Number(value));
                      }} /> : <ChatReply data={data} animate={Boolean(entry.id) && streamId === entry.id} onSave={entry.answer === undefined ? undefined : () => {
                        const name = entry.scope === "trade" ? "Выручка Вектор-Торг" : reportNames[entry.answer];
                        setModal({ kind: "save", name, entry });
                      }}>
                        {entry.answer === 2 && !entry.scope && <Button variant="outline" className="w-fit" onClick={() => ask("Только Вектор-Торг", 2, "trade")}>Только Вектор-Торг</Button>}
                      </ChatReply>}
                      </MessageContent></Message>
                    </MessageScrollerItem>}
                  </React.Fragment>;
                })}
              </MessageScrollerContent>
            </MessageScrollerViewport>
            {messages.length > 0 && <MessageScrollerButton aria-label="К последнему сообщению" />}
          </MessageScroller>}
        </MessageScrollerProvider>
        {composer}
      </section>}
      {route.page === "view" && currentReport && <section className="chat-stage" aria-label={currentReport.name}>
        <div className="min-h-0 overflow-auto">
          <div className="mx-auto grid w-full max-w-4xl gap-4 p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div><h1 className="text-2xl font-semibold">{currentReport.name}</h1><div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground"><ReportBadge type={currentReport.type} />{currentReport.period}</div></div>
              {imported && <Button variant="outline" onClick={() => download(currentReport)}>Скачать файл</Button>}
            </div>
            {currentReport.question && <p className="text-sm text-muted-foreground">{currentReport.question}</p>}
            <Answer data={imported ? importAnswer(currentReport, "preview") : answerData(currentReport.answer, currentReport.scope)} />
          </div>
        </div>
        {composer}
      </section>}
    </SidebarInset>
    <WorkspaceSearch open={searchOpen} onOpenChange={setSearchOpen} reports={reports} chats={chats}
      returnFocus={searchTrigger} onSelect={entry => { setSearchOpen(false); navigate(entry.page, entry.id); }} />
    <Dialog open={Boolean(modal)} onOpenChange={open => { if (!open) setModal(null); }}>
      {modal && <DialogContent>
        <DialogHeader><DialogTitle>{modalTitles[modal.kind]}</DialogTitle><DialogDescription>
          {modal.kind === "deleteChat" ? "История чата «" + modal.name + "» будет удалена. Связанные отчёты останутся в каталоге."
            : modal.kind === "group" && modal.ids.length ? "Отчёты: " + modal.ids.map(id => getReport(id)?.name).join(", ") : modal.kind === "save" ? "Отчёт появится в общем каталоге." : modal.kind === "move" ? getReport(modal.id)?.name : "Название будет видно в каталоге."}
        </DialogDescription></DialogHeader>
        {modal.kind === "deleteChat" ? <DialogFooter>
          <Button variant="outline" onClick={() => setModal(null)}>Отмена</Button>
          <Button variant="destructive" onClick={deleteChat}>Удалить чат</Button>
        </DialogFooter> : <form className="grid gap-4" onSubmit={finishDialog}>
          <FieldGroup>
          {modal.kind === "move" ? <Field>
            <FieldLabel htmlFor="report-folder">Группа</FieldLabel>
            <NativeSelect className="w-full" id="report-folder" name="folder" defaultValue={getReport(modal.id)?.group ?? folders[0]?.id}>
              {folders.map(folder => <NativeSelectOption key={folder.id} value={folder.id}>{folder.name}</NativeSelectOption>)}
            </NativeSelect>
          </Field> : <Field>
            <FieldLabel htmlFor="report-name">Название</FieldLabel>
            <Input id="report-name" name="name" required maxLength={90} defaultValue={modal.name} />
          </Field>}
          </FieldGroup>
          <DialogFooter><Button type="button" variant="outline" onClick={() => setModal(null)}>Отмена</Button><Button type="submit">{modal.kind === "group" ? "Создать" : modal.kind === "move" ? "Переместить" : "Сохранить"}</Button></DialogFooter>
        </form>}
      </DialogContent>}
    </Dialog>
  </SidebarProvider>;
}

createRoot(document.getElementById("root")).render(<Toaster><App /></Toaster>);
