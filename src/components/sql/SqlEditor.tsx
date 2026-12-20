"use client";

import { useImperativeHandle, useMemo, useRef, type Ref } from "react";
import CodeMirror, { EditorView, type ReactCodeMirrorRef } from "@uiw/react-codemirror";
import { sql, SQLDialect } from "@codemirror/lang-sql";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { tags } from "@lezer/highlight";
import type { TableMeta } from "@/lib/sql/schema";

// The stock dialect paints `data`, `local` and `tipo` as keywords; here they are names of columns.
const dialect = SQLDialect.define({
  keywords:
    "select distinct from where and or not in is null like glob between exists order by asc desc limit offset group having " +
    "join inner left right full outer cross natural on using as union all intersect except case when then else end " +
    "with recursive over partition cast collate insert into values update set delete create drop alter",
  builtin: "count sum avg min max round abs length upper lower trim substr replace coalesce strftime date time row_number rank lag lead",
  operatorChars: "*+-%<>!=&|/~",
  identifierQuotes: '"`',
});

const theme = [
  EditorView.theme(
    {
      "&": { backgroundColor: "#0f1215", color: "#efe7d6", fontSize: "16px", height: "100%" },
      ".cm-content": { fontFamily: "var(--font-mono)", lineHeight: "26px", padding: "12px 0", caretColor: "#e8a94b" },
      ".cm-cursor": { borderLeftColor: "#e8a94b", borderLeftWidth: "2px" },
      ".cm-gutters": { backgroundColor: "#0f1215", color: "#5d6570", border: "none", fontFamily: "var(--font-mono)" },
      ".cm-activeLine, .cm-activeLineGutter": { backgroundColor: "rgb(239 231 214 / 0.05)" },
      "&.cm-focused .cm-selectionBackground, .cm-selectionBackground": { backgroundColor: "rgb(232 169 75 / 0.28) !important" },
      ".cm-placeholder": { color: "#8c877c" },
      ".cm-tooltip": { backgroundColor: "#16191e", border: "1px solid #333a44", borderRadius: "6px", color: "#efe7d6" },
      ".cm-tooltip-autocomplete > ul > li": { padding: "6px 10px", fontFamily: "var(--font-mono)" },
      ".cm-tooltip-autocomplete > ul > li[aria-selected]": { backgroundColor: "#e8a94b", color: "#17120a" },
    },
    { dark: true }
  ),
  syntaxHighlighting(
    HighlightStyle.define([
      { tag: tags.keyword, color: "#e8a94b", fontWeight: "600" },
      { tag: [tags.string, tags.special(tags.string)], color: "#9bd0b4" },
      { tag: [tags.number, tags.bool, tags.null], color: "#ff9f8a" },
      { tag: [tags.operator, tags.punctuation, tags.paren], color: "#b3aa99" },
      { tag: tags.comment, color: "#8c877c", fontStyle: "italic" },
      { tag: [tags.typeName, tags.standard(tags.name)], color: "#8fc7cf" },
    ])
  ),
];

export interface SqlEditorHandle {
  insert: (text: string) => void;
}

export function SqlEditor({
  value,
  tables,
  onChange,
  onRun,
  ref,
}: {
  value: string;
  tables: TableMeta[];
  onChange: (value: string) => void;
  /** Receives the selected text, or everything when nothing is selected. */
  onRun: (sql: string) => void;
  ref?: Ref<SqlEditorHandle>;
}) {
  const editor = useRef<ReactCodeMirrorRef>(null);
  useImperativeHandle(ref, () => ({
    insert(text) {
      const view = editor.current?.view;
      if (!view) return;
      const { from } = view.state.selection.main;
      const before = view.state.sliceDoc(Math.max(0, from - 1), from);
      const gap = before && !/[\s(.]/.test(before) ? " " : "";
      view.dispatch(view.state.replaceSelection(gap + text));
      // On a phone, focus would open the keyboard at every touch.
      if (matchMedia("(hover: hover)").matches) view.focus();
    },
  }));

  const extensions = useMemo(
    () => [
      theme,
      EditorView.lineWrapping,
      EditorView.contentAttributes.of({ "aria-label": "Pergunta em SQL" }),
      sql({
        dialect,
        upperCaseKeywords: true,
        schema: Object.fromEntries(tables.map((t) => [t.name, t.columns.map((c) => c.name)])),
      }),
    ],
    [tables]
  );

  return (
    <div
      className="h-full"
      // Before the editor sees it: there, Mod-Enter opens a blank line.
      onKeyDownCapture={(event) => {
        const state = editor.current?.view?.state;
        if (!state || event.key !== "Enter" || !(event.metaKey || event.ctrlKey)) return;
        event.preventDefault();
        event.stopPropagation();
        const { from, to } = state.selection.main;
        onRun(from === to ? state.doc.toString() : state.sliceDoc(from, to));
      }}
    >
      <CodeMirror
        ref={editor}
        value={value}
        height="100%"
        className="h-full"
        theme="none"
        placeholder="Escreva a pergunta aqui"
        extensions={extensions}
        onChange={onChange}
        basicSetup={{ foldGutter: false, searchKeymap: false }}
      />
    </div>
  );
}
