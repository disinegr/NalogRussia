import { useEffect, useRef, useState } from "react";
import { Bold, Italic, Strikethrough } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent } from "@/components/ui/popover";

const formats = [
  { command: "bold", label: "Полужирный", icon: Bold },
  { command: "italic", label: "Курсив", icon: Italic },
  { command: "strikeThrough", label: "Зачёркнутый", icon: Strikethrough },
];

function runStyle({ bold, italics, strike }) {
  return { fontWeight: bold ? "bold" : undefined, fontStyle: italics ? "italic" : undefined,
    textDecoration: strike ? "line-through" : undefined };
}

export function FormattedReportText({ value, runs }) {
  return runs?.length ? runs.map((run, index) => <span key={index} style={runStyle(run)}>{run.text}</span>) : value;
}

function readRuns(editor, limit) {
  const runs = [];
  let length = 0;
  function append(text, marks) {
    const clipped = text.slice(0, limit - length);
    if (!clipped) return;
    length += clipped.length;
    const last = runs.at(-1);
    if (last && last.bold === marks.bold && last.italics === marks.italics && last.strike === marks.strike) last.text += clipped;
    else runs.push({ text: clipped, bold: marks.bold, italics: marks.italics, strike: marks.strike });
  }
  function read(node, marks) {
    if (node.nodeType === Node.TEXT_NODE) {
      append(node.textContent, marks);
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    if (node.tagName === "BR") {
      if (node.nextSibling) append("\n", marks);
      return;
    }
    if (["DIV", "P"].includes(node.tagName) && node.previousSibling) append("\n", marks);
    const { fontWeight, fontStyle, textDecoration } = node.style;
    const nested = {
      bold: marks.bold || ["B", "STRONG"].includes(node.tagName) || fontWeight === "bold" || Number(fontWeight) >= 600,
      italics: marks.italics || ["I", "EM"].includes(node.tagName) || fontStyle === "italic",
      strike: marks.strike || ["S", "STRIKE", "DEL"].includes(node.tagName) || textDecoration.includes("line-through"),
    };
    node.childNodes.forEach(child => read(child, nested));
  }
  editor.childNodes.forEach(node => read(node, { bold: false, italics: false, strike: false }));
  return runs;
}

export function InlineReportText({ value = "", runs, label, onChange, multiline = false, className = "", limit = 180, as: Element = "div" }) {
  const editor = useRef(null);
  const snapshot = useRef(null);
  const [selection, setSelection] = useState(null);
  const [activeFormats, setActiveFormats] = useState([]);
  useEffect(() => {
    const next = JSON.stringify([value, runs]);
    if (snapshot.current === next) return;
    snapshot.current = next;
    if (!runs?.length) {
      editor.current.textContent = value;
      return;
    }
    editor.current.replaceChildren(...runs.map(run => {
      const span = document.createElement("span");
      span.textContent = run.text;
      for (const [property, style] of Object.entries(runStyle(run))) {
        if (style) span.style[property] = style;
      }
      return span;
    }));
  }, [value, runs]);

  function updateSelection() {
    const selected = document.getSelection();
    if (!multiline || !selected?.rangeCount || selected.isCollapsed || !editor.current?.contains(selected.anchorNode)
      || !editor.current.contains(selected.focusNode)) {
      setSelection(null);
      return;
    }
    setSelection(selected.getRangeAt(0).cloneRange());
    setActiveFormats(formats.filter(({ command }) => document.queryCommandState(command)).map(({ command }) => command));
  }

  useEffect(() => {
    if (!multiline) return;
    document.addEventListener("selectionchange", updateSelection);
    return () => document.removeEventListener("selectionchange", updateSelection);
  }, [multiline]);

  function commit() {
    const parts = readRuns(editor.current, limit);
    const text = parts.map(part => part.text).join("");
    const marked = multiline && parts.some(part => part.bold || part.italics || part.strike) ? parts : undefined;
    const next = JSON.stringify([text, marked]);
    if (snapshot.current === next) return;
    snapshot.current = next;
    onChange(text, marked);
  }

  function formatSelection(command) {
    if (!selection || !editor.current.contains(selection.commonAncestorContainer)) return;
    editor.current.focus({ preventScroll: true });
    const selected = document.getSelection();
    selected.removeAllRanges();
    selected.addRange(selection);
    document.execCommand(command);
    commit();
    updateSelection();
  }

  return <>
    <Element ref={editor} contentEditable={multiline ? true : "plaintext-only"} suppressContentEditableWarning
      role="textbox" aria-label={label} aria-multiline={multiline || undefined} data-placeholder={label}
      className={"report-inline-text min-w-0 wrap-anywhere whitespace-pre-wrap " + className}
      onInput={commit}
      onBeforeInput={event => {
        if (event.nativeEvent.data && value.length - (document.getSelection()?.toString().length ?? 0)
          + event.nativeEvent.data.length > limit) event.preventDefault();
      }}
      onPaste={event => {
        event.preventDefault();
        const remaining = limit - value.length + (document.getSelection()?.toString().length ?? 0);
        const plain = event.clipboardData.getData("text/plain");
        document.execCommand("insertText", false, (multiline ? plain : plain.replace(/\s*\r?\n\s*/g, " ")).slice(0, Math.max(0, remaining)));
        commit();
      }}
      onKeyDown={event => {
        if (event.key === "Escape" && selection) {
          event.stopPropagation();
          document.getSelection()?.collapseToEnd();
        }
        if (!multiline && event.key === "Enter") {
          event.preventDefault();
          event.currentTarget.blur();
        }
      }}
    />
    {multiline && <Popover open={Boolean(selection)} onOpenChange={open => { if (!open) setSelection(null); }}>
      {selection && <PopoverContent
        anchor={{ contextElement: editor.current, getBoundingClientRect: () => selection.getBoundingClientRect() }}
        side="top" sideOffset={8} initialFocus={false} finalFocus={false}
        className="w-auto flex-row gap-1 p-1" role="toolbar" aria-label="Форматирование текста">
        {formats.map(({ command, label, icon: Icon }) => <Button key={command} type="button" size="icon-sm"
          variant={activeFormats.includes(command) ? "secondary" : "ghost"} aria-label={label}
          aria-pressed={activeFormats.includes(command)} onMouseDown={event => event.preventDefault()}
          onClick={() => formatSelection(command)}><Icon /></Button>)}
      </PopoverContent>}
    </Popover>}
  </>;
}
