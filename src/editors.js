import { basicSetup, minimalSetup } from 'codemirror'
import { Compartment, EditorState } from '@codemirror/state'
import { EditorView, keymap, lineNumbers, placeholder } from '@codemirror/view'
import { indentWithTab } from '@codemirror/commands'
import { cpp, cppLanguage } from '@codemirror/lang-cpp'
import { HighlightStyle, indentUnit, syntaxHighlighting } from '@codemirror/language'
import { completeFromList, completeAnyWord } from '@codemirror/autocomplete'
import { tags as t } from '@lezer/highlight'

const colors = HighlightStyle.define([
  { tag: [t.keyword, t.processingInstruction, t.modifier], color: 'var(--keyword)' },
  { tag: t.controlKeyword, color: 'var(--atom)' },
  { tag: t.typeName, color: 'var(--type)' },
  { tag: t.namespace, color: 'var(--std)' },
  { tag: [t.string, t.character, t.escape], color: 'var(--string)' },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: 'var(--fn)' },
  { tag: t.number, color: 'var(--num)' },
  { tag: [t.bool, t.null, t.self], color: 'var(--atom)' },
  { tag: [t.operator, t.angleBracket], color: 'var(--op)' },
  { tag: [t.brace, t.squareBracket], color: 'var(--bracket)' },
  { tag: t.comment, color: 'var(--sub)', fontStyle: 'italic' },
  { tag: [t.separator, t.paren], color: 'var(--fg)' },
])
const vocabulary = {
  keyword:
    'auto break case class const constexpr continue default do else enum false for if inline namespace nullptr private public return sizeof static struct switch template true typedef using void while',
  type: 'bool char int long double float unsigned string vector array queue set map stack pair unordered_set unordered_map multiset priority_queue deque size_t',
  variable: 'cin cout cerr endl std',
  function:
    'sort max min lower_bound upper_bound reverse accumulate push_back emplace_back resize size begin end main',
}
const suggestions = Object.entries(vocabulary).flatMap(([type, words]) =>
  words.split(' ').map((label) => ({ label, type })),
)
const cppCompletion = cppLanguage.data.of({ autocomplete: completeFromList(suggestions) })
const anyWord = cppLanguage.data.of({
  autocomplete: (context) => {
    const token = context.matchBefore(/\w+/)
    return context.explicit || token?.text.length >= 2 ? completeAnyWord(context) : null
  },
})
const config = new Compartment()
const settings = (prefs) => [
  EditorState.tabSize.of(prefs.indent),
  indentUnit.of(' '.repeat(prefs.indent)),
  prefs.wrap ? EditorView.lineWrapping : [],
  EditorView.theme({}, { dark: !prefs.light }),
]
export function createEditors(prefs, onChange) {
  const root = document.querySelector('#editor')
  const getState = (field, text) => {
    const source = field === 'code'
    return EditorState.create({
      doc: text,
      extensions: [
        source
          ? [
              basicSetup,
              cpp(),
              syntaxHighlighting(colors),
              cppCompletion,
              anyWord,
              keymap.of([indentWithTab]),
              placeholder('Write your C++ code here…'),
            ]
          : [minimalSetup, lineNumbers(), placeholder('Enter input here…')],
        config.of(settings(prefs)),
        EditorView.contentAttributes.of({
          'aria-label': source ? 'C++ source code' : 'Standard input',
          autocapitalize: 'off',
          autocorrect: 'off',
          spellcheck: 'false',
        }),
        EditorView.updateListener.of((u) => {
          if (u.docChanged) onChange(field, u.state.doc.toString())
          if (source && (u.selectionSet || u.docChanged || u.geometryChanged || u.viewportChanged))
            updateStatus(u.view)
        }),
      ],
    })
  }
  function updateStatus(view) {
    const { state } = view
    const offset = state.selection.main.head
    const line = state.doc.lineAt(offset)
    document.querySelector('#pos').textContent =
      'Ln ' + line.number + ', Col ' + (1 + offset - line.from)
    root.classList.toggle('crowded', view.contentHeight > root.clientHeight * 0.97)
  }
  const code = new EditorView({ parent: root, state: getState('code', '') })
  const input = new EditorView({
    parent: document.querySelector('#input'),
    state: getState('input', ''),
  })
  function configure() {
    for (const view of [code, input]) view.dispatch({ effects: config.reconfigure(settings(prefs)) })
    requestAnimationFrame(() => updateStatus(code))
  }
  const cache = new WeakMap()
  function show(file, previous) {
    if (previous)
      cache.set(previous, [code.state, input.state, code.scrollSnapshot(), input.scrollSnapshot()])
    const [a, b, scrollA, scrollB] = cache.get(file) ?? [
      getState('code', file.code),
      getState('input', file.input),
    ]
    code.setState(a)
    input.setState(b)
    configure()
    if (scrollA) {
      code.dispatch({ effects: scrollA })
      input.dispatch({ effects: scrollB })
    }
    updateStatus(code)
  }
  return { code, input, show, configure }
}
