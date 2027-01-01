import React, { useRef, useLayoutEffect } from 'react';
import { EditorView, basicSetup } from 'codemirror';
import { EditorState, Compartment } from '@codemirror/state';
import { keymap } from '@codemirror/view';
import { indentWithTab } from '@codemirror/commands';
import { javascript } from '@codemirror/lang-javascript';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import { json } from '@codemirror/lang-json';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { tags as t } from '@lezer/highlight';
const colors = HighlightStyle.define([
  { tag: [t.keyword, t.modifier], color: '#6520e5' },
  { tag: [t.function(t.variableName), t.function(t.propertyName), t.tagName], color: '#1d1eea' },
  { tag: [t.number, t.bool], color: '#008180' },
  { tag: [t.comment], color: '#147023' },
  { tag: [t.string, t.attributeValue], color: '#a04116' },
  { tag: [t.propertyName, t.attributeName], color: '#245399' },
]);
const theme = EditorView.theme({
  '&': { height: '100%', fontSize: 'var(--code-size)', background: 'white' },
  '&.cm-focused': { outline: 'none' },
  '.cm-scroller': { fontFamily: '"JetBrains Mono", monospace', lineHeight: '1.38' },
  '.cm-content': { padding: '9px 0' },
  '.cm-line': { padding: '0 10px' },
  '.cm-gutters': {
    border: 'none',
    color: '#596283',
    background: '#f6f7fc',
    fontSize: '.86em',
    paddingLeft: '4px',
  },
  '.cm-activeLine, .cm-activeLineGutter': { background: 'transparent' },
  '&.cm-focused .cm-activeLine': { background: '#f7f7ff' },
  '.cm-foldGutter': { width: '13px' },
  '.cm-lineNumbers .cm-gutterElement': { minWidth: '28px' },
});
const languages = { js: javascript, html, css, json, svg: html };
export default function Editor({ file, value, onChange, locked }) {
  const host = useRef(),
    instance = useRef(),
    callback = useRef(),
    permission = useRef(new Compartment());
  const latest = useRef();
  latest.current = value;
  callback.current = onChange;
  useLayoutEffect(() => {
    const lang = languages[file.split('.').at(-1)];
    const view = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: value,
        extensions: [
          basicSetup,
          theme,
          lang ? lang() : [],
          syntaxHighlighting(colors),
          EditorView.lineWrapping,
          keymap.of([indentWithTab]),
          permission.current.of(EditorState.readOnly.of(locked)),
          EditorView.contentAttributes.of({ 'aria-label': 'Edit ' + file }),
          EditorView.updateListener.of((u) => {
            if (u.docChanged && u.state.doc.toString() !== latest.current)
              callback.current(u.state.doc.toString());
          }),
        ],
      }),
    });
    instance.current = view;
    return () => view.destroy();
  }, [file]);
  useLayoutEffect(() => {
    const v = instance.current;
    v.dispatch({ effects: permission.current.reconfigure(EditorState.readOnly.of(locked)) });
  }, [locked]);
  useLayoutEffect(() => {
    const v = instance.current;
    if (v.state.doc.toString() !== value)
      v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: value } });
  }, [value]);
  return <div className="editor" ref={host} />;
}
