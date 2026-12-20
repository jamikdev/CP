import './style.css'
import {
  createElement,
  ChevronDown,
  Check,
  Play,
  CornerDownLeft,
  Keyboard,
  Sun,
  Moon,
  Settings,
  Plus,
  WandSparkles,
  Copy,
  Download,
  Maximize,
  Minimize,
  CloudCheck,
  LogIn,
  Upload,
  Trash2,
  Terminal,
  X,
  Minus,
  FolderOpen,
  Square,
  CircleCheck,
  CircleAlert,
} from 'lucide'
import { landscape, sleep } from './art.js'
import { createEditors } from './editors.js'
import { starter, exampleInput, blank } from './starter.js'

const $ = (selector) => document.querySelector(selector)
const $$ = (selector) => Array.from(document.querySelectorAll(selector))
const root = document.documentElement
const icons = {
  ChevronDown,
  Check,
  Play,
  CornerDownLeft,
  Keyboard,
  Sun,
  Moon,
  Settings,
  Plus,
  WandSparkles,
  Copy,
  Download,
  Maximize,
  Minimize,
  CloudCheck,
  LogIn,
  Upload,
  Trash2,
  Terminal,
  X,
  Minus,
  FolderOpen,
  Square,
  CircleCheck,
  CircleAlert,
}
const icon = (name) => createElement(icons[name], { 'aria-hidden': 'true' })
for (const i of $$('i[data-icon]')) {
  const name = i.dataset.icon.replace(/(^|-)(\w)/g, (_, dash, c) => c.toUpperCase())
  i.replaceWith(icon(name))
}
for (const b of $$('button[aria-label]')) b.title = b.ariaLabel

let toastTimer
function toast(message) {
  const t = $('#toast')
  t.textContent = message
  t.hidden = false
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (t.hidden = true), 2200)
}
function label(button, text) {
  button.title = text
  button.setAttribute('aria-label', text)
}
for (const btn of $$('[data-open]')) btn.onclick = () => $('#' + btn.dataset.open).showModal()
for (const btn of $$('[data-close]')) btn.onclick = () => btn.closest('dialog').close()
for (const dialog of $$('dialog'))
  dialog.onclick = (e) => {
    if (e.target !== dialog) return
    const box = dialog.getBoundingClientRect()
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)
      dialog.close()
  }

// Store only user documents and preferences. A previous run's results should
// never look like a new execution when the page is reopened.
const key = 'mochi-ide.v1'
let previous
try {
  previous = JSON.parse(localStorage.getItem(key))
} catch {}
const small = matchMedia('(max-width:780px)').matches
const prefs = {
  size: small ? 14 : innerWidth > 1550 ? 17 : 16,
  weight: 600,
  indent: 4,
  light: false,
  wrap: small,
  art: true,
  std: 17,
  split: 64,
  stack: 45,
  ...previous?.prefs,
}
const files = previous?.files?.length
  ? previous.files
  : [{ name: 'main.cpp', code: starter, input: exampleInput }]
let active = files[previous?.active] || files[0]
let saveTimer
function save() {
  clearTimeout(saveTimer)
  try {
    localStorage.setItem(
      key,
      JSON.stringify({
        prefs,
        active: files.indexOf(active),
        files: files.map(({ name, code, input }) => ({ name, code, input })),
      }),
    )
    $('#saved span').textContent = 'Saved'
  } catch {
    $('#saved span').textContent = 'Not saved'
    toast('Storage unavailable or full. Download your code to keep it.')
  }
}
function queueSave() {
  $('#saved span').textContent = 'Saving…'
  clearTimeout(saveTimer)
  saveTimer = setTimeout(save, 320)
}
window.addEventListener('pagehide', () => {
  if ($('#saved span').textContent === 'Saving…') save()
})
const editors = createEditors(prefs, (field, value) => {
  active[field] = value
  if (active.result) {
    delete active.result
    showOutput()
  }
  queueSave()
})
const source = editors.code
const input = editors.input
function replace(view, text) {
  view.dispatch({
    changes: { from: 0, to: view.state.doc.length, insert: text },
    selection: { anchor: 0 },
    scrollIntoView: true,
  })
}
function splitLayout() {
  root.style.setProperty('--split', prefs.split + '%')
  root.style.setProperty('--stack', prefs.stack + '%')
}
function applyPrefs() {
  root.classList.toggle('light', prefs.light)
  root.classList.toggle('no-art', !prefs.art)
  root.style.setProperty('--text-size', prefs.size + 'px')
  root.style.setProperty('--weight', prefs.weight)
  splitLayout()
  $('#size').textContent = prefs.size + ' px'
  $('#smaller').disabled = prefs.size <= 12
  $('#larger').disabled = prefs.size >= 26
  $('#weight').value = prefs.weight
  $('#indent').value = prefs.indent
  $('#spaces').textContent = 'Spaces: ' + prefs.indent
  $('#wrap').checked = prefs.wrap
  $('#art').checked = prefs.art
  $('#theme').replaceChildren(icon(prefs.light ? 'Moon' : 'Sun'))
  label($('#theme'), prefs.light ? 'Dark theme' : 'Light theme')
  $('#standard-name').textContent = 'C++' + prefs.std
  for (const v of $$('[data-std]')) v.classList.toggle('chosen', Number(v.dataset.std) === prefs.std)
  landscape($('#landscape'), prefs.light)
  editors.configure()
}
function changePrefs(patch) {
  Object.assign(prefs, patch)
  applyPrefs()
  save()
}
sleep($('#sleeper'))
$('#theme').onclick = () => changePrefs({ light: !prefs.light })
$('#smaller').onclick = () => changePrefs({ size: prefs.size - 1 })
$('#larger').onclick = () => changePrefs({ size: prefs.size + 1 })
for (const field of ['indent', 'weight'])
  $('#' + field).onchange = (e) => changePrefs({ [field]: Number(e.target.value) })
for (const field of ['wrap', 'art'])
  $('#' + field).onchange = (e) => changePrefs({ [field]: e.target.checked })
function toggleVersions(open) {
  $('#versions').hidden = !open
  $('#standard').setAttribute('aria-expanded', String(open))
}
$('#standard').onclick = () => toggleVersions($('#versions').hidden)
document.addEventListener('click', (e) => {
  if (!e.target.closest('.picker')) toggleVersions(false)
})
for (const v of $$('[data-std]'))
  v.onclick = () => {
    toggleVersions(false)
    changePrefs({ std: Number(v.dataset.std) })
    $('#standard').focus()
  }

for (const grip of $$('.grip')) {
  const column = grip.classList.contains('horizontal')
  const field = column ? 'split' : 'stack'
  function set(value) {
    prefs[field] = Math.max(column ? 38 : 24, Math.min(column ? 73 : 72, Math.round(value * 10) / 10))
    grip.setAttribute('aria-valuenow', prefs[field])
    splitLayout()
  }
  grip.onpointerdown = (e) => {
    grip.setPointerCapture(e.pointerId)
    document.body.classList.add('dragging')
  }
  grip.onpointermove = (e) => {
    if (!grip.hasPointerCapture(e.pointerId)) return
    const b = grip.parentElement.getBoundingClientRect()
    set(
      100 *
        (column
          ? (e.clientX - b.left - grip.offsetWidth / 2) / b.width
          : (e.clientY - b.top - grip.offsetHeight / 2) / b.height),
    )
  }
  grip.onlostpointercapture = () => {
    document.body.classList.remove('dragging')
    save()
  }
  grip.ondblclick = () => {
    set(column ? 64 : 45)
    save()
  }
  grip.onkeydown = (e) => {
    if (!e.key.startsWith('Arrow')) return
    e.preventDefault()
    set(prefs[field] + (['ArrowUp', 'ArrowLeft'].includes(e.key) ? -2 : 2))
    save()
  }
}
function focusMode(enabled) {
  $('main').classList.toggle('focus', enabled)
  $('#expand').replaceChildren(icon(enabled ? 'Minimize' : 'Maximize'))
  label($('#expand'), enabled ? 'Exit focus mode' : 'Focus mode')
  if (enabled) source.focus()
}
$('#expand').onclick = () => focusMode(!$('main').classList.contains('focus'))

function drawTabs() {
  $('#tabs').replaceChildren()
  for (const file of files) {
    const tab = document.createElement('div')
    tab.className = 'tab'
    if (file === active) tab.setAttribute('aria-current', 'page')
    const button = document.createElement('button')
    const img = new Image()
    img.src = '/cpp.svg'
    img.alt = ''
    const text = document.createElement('span')
    text.textContent = file.name
    button.append(img, text)
    button.title = file.name + ' · Double-click to rename'
    button.onclick = () => {
      if (file !== active) selectFile(file)
      source.focus()
    }
    button.ondblclick = () => fileDialog(file)
    const close = document.createElement('button')
    close.className = 'icon'
    close.append(icon('X'))
    label(close, 'Close ' + file.name)
    close.onclick = () => closeFile(file)
    tab.append(button, close)
    $('#tabs').append(tab)
  }
  const tab = $('#tabs [aria-current]')
  if (tab) $('#tabs').scrollLeft = tab.offsetLeft - $('#tabs').offsetLeft
}
function selectFile(file) {
  const old = active
  active = file
  editors.show(file, old)
  drawTabs()
  showOutput()
  save()
}
function closeFile(file) {
  const dlg = $('#remove')
  $('#remove p').textContent =
    'Closing ' + file.name + ' will remove its code and input from this browser.'
  dlg.showModal()
  $('#confirm-close').onclick = () => {
    dlg.close()
    if (job?.file === file) stop()
    const i = files.indexOf(file)
    files.splice(i, 1)
    if (files.length === 0) files.push({ name: 'main.cpp', code: blank, input: '' })
    if (active === file) selectFile(files[Math.max(0, i - 1)])
    else {
      drawTabs()
      save()
    }
  }
}
function availableName(base = 'main') {
  let i = 1
  while (files.some((f) => f.name === base + (i === 1 ? '' : i) + '.cpp')) i++
  return base + (i === 1 ? '' : i) + '.cpp'
}
function fileDialog(renaming) {
  const dlg = $('#file-dialog'),
    filename = $('#filename')
  $('#file-dialog h3').textContent = renaming ? 'Rename file' : 'New file'
  $('#file-dialog button[type=submit]').textContent = renaming ? 'Rename' : 'Create file'
  filename.value = renaming?.name || availableName()
  filename.setCustomValidity('')
  filename.oninput = () => filename.setCustomValidity('')
  dlg.showModal()
  filename.setSelectionRange(0, filename.value.lastIndexOf('.'))
  $('#file-dialog form').onsubmit = (e) => {
    e.preventDefault()
    let name = filename.value.trim()
    if (!name.endsWith('.cpp')) name += '.cpp'
    if (
      !/^[\p{L}\p{N}_][\p{L}\p{N}_.-]*\.cpp$/u.test(name) ||
      files.some((f) => f !== renaming && f.name === name)
    ) {
      filename.setCustomValidity('Use a unique file name with letters, numbers, dashes or underscores.')
      filename.reportValidity()
      return
    }
    dlg.close()
    if (renaming) {
      renaming.name = name
      drawTabs()
      save()
    } else {
      const file = { name, code: blank, input: '' }
      files.push(file)
      selectFile(file)
      source.dispatch({ selection: { anchor: blank.indexOf('    return') - 1 } })
    }
    source.focus()
  }
}
$('#new').onclick = () => fileDialog()
$('#open-source').onclick = () => $('#source-file').click()
$('#upload').onclick = () => $('#input-file').click()
for (const filePicker of $$('input[type=file]'))
  filePicker.onchange = async () => {
    const selected = filePicker.files[0]
    const target = active
    if (!selected) return
    filePicker.value = ''
    if (selected.size > 1024 * 1024) return toast('Choose a file smaller than 1 MiB.')
    try {
      const text = await selected.text()
      if (filePicker.id === 'input-file') {
        if (target === active) {
          replace(input, text)
          input.focus()
        }
      } else {
        const base = selected.name
          .replace(/\.[^.]+$/, '')
          .replace(/[^a-zA-Z0-9_]/g, '_')
          .slice(0, 44)
        const file = { name: availableName(base || 'main'), code: text, input: '' }
        files.push(file)
        $('#settings').close()
        selectFile(file)
        source.focus()
      }
    } catch {
      toast('Could not open this file.')
    }
  }
function content(field) {
  if (field === 'output') return active.result?.output || active.result?.error || ''
  return active[field]
}
for (const btn of $$('[data-copy]'))
  btn.onclick = async () => {
    const field = btn.dataset.copy
    const text = content(field)
    if (!text) return toast('Nothing to copy yet.')
    try {
      await navigator.clipboard.writeText(text)
      toast({ code: 'Code', input: 'Input', output: 'Output' }[field] + ' copied')
    } catch {
      toast('Clipboard unavailable. Select the text and press Ctrl + C.')
    }
  }
for (const btn of $$('[data-download]'))
  btn.onclick = () => {
    const field = btn.dataset.download
    const text = content(field)
    if (field === 'output' && !active.result) return toast('Run your code first.')
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
    link.download = field === 'code' ? active.name : field + '.txt'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 2000)
  }
$('#clear-input').onclick = () => {
  replace(input, '')
  input.focus()
}
$('#clear-output').onclick = () => {
  if (job?.file === active) stop()
  delete active.result
  showOutput()
}

let formatter
async function formatCode() {
  const start = active.code,
    file = active
  if (!start || $('#format').disabled) return
  $('#format').disabled = true
  try {
    formatter ||= import('@wasm-fmt/clang-format/vite').then(async (lib) => {
      await lib.default()
      return lib.format
    })
    const format = await formatter
    if (file !== active || start !== active.code) return
    const formatted = format(
      start,
      active.name,
      JSON.stringify({
        BasedOnStyle: 'LLVM',
        IndentWidth: prefs.indent,
        ColumnLimit: 90,
        AllowShortLoopsOnASingleLine: true,
      }),
    )
    if (formatted !== start) replace(source, formatted)
    source.focus()
    toast('Code formatted')
  } catch {
    formatter = null
    toast('Could not format code. Check your connection and try again.')
  } finally {
    $('#format').disabled = false
  }
}
$('#format').onclick = formatCode

let job,
  worker,
  deadline,
  runs = 0
const runButton = $('#run')
const readyButton = runButton.cloneNode(true)
function showOutput() {
  const running = job?.file === active
  const result = active.result
  $('.empty').hidden = Boolean(result || running)
  $('.busy').hidden = !running
  $('.result').hidden = running || !result
  if (running || !result) return
  const ok = result.status === 'Success'
  $('#outcome').classList.toggle('error', !ok)
  $('#outcome').replaceChildren(icon(ok ? 'CircleCheck' : 'CircleAlert'), result.status)
  $('#time').textContent = result.runMs == null ? '' : result.runMs + ' ms'
  $('#time').title = result.compileMs == null ? '' : 'Compilation took ' + result.compileMs + ' ms'
  $('#stdout').textContent = result.output || ''
  $('#stderr').textContent = result.error || ''
  $('.logs').scrollTop = 0
  const position = result.error?.match(/\.cpp:(\d+):(\d+):/)
  $('#jump').hidden = !position
  if (position) {
    const line = Number(position[1])
    $('#jump').textContent = 'Go to line ' + line
    $('#jump').onclick = () => {
      const l = source.state.doc.line(Math.min(line, source.state.doc.lines))
      source.dispatch({
        selection: { anchor: Math.min(l.to, l.from + Number(position[2]) - 1) },
        scrollIntoView: true,
      })
      source.focus()
      if (small) $('.source').scrollIntoView({ block: 'center' })
    }
  }
}
function finish(result, kill = false) {
  clearTimeout(deadline)
  if (kill || ++runs >= 24) {
    worker?.terminate()
    worker = null
    runs = 0
  }
  if (job.file.code === job.code && job.file.input === job.input) {
    job.file.result = result
  } else toast('Code or input changed. Run again for updated results.')
  job = null
  runButton.classList.remove('stop')
  runButton.replaceChildren(...readyButton.cloneNode(true).childNodes)
  showOutput()
}
function stop() {
  if (job) finish({ status: 'Stopped' }, true)
}
function stage(text, progress) {
  const loading = text === 'Loading compiler'
  $('#phase').textContent = text + (loading && progress > 0 ? ' · ' + progress + '%' : '…')
  $('#load-info').textContent = loading ? 'First run downloads about 29 MB.' : ''
  clearTimeout(deadline)
  const timeout = text === 'Running' ? 5000 : loading ? 120000 : 45000
  deadline = setTimeout(
    () =>
      finish(
        {
          status: loading ? 'Download timed out' : 'Time limit exceeded',
          error: loading
            ? 'Check your connection and run again.'
            : text + ' took longer than ' + timeout / 1000 + ' seconds.',
        },
        true,
      ),
    timeout,
  )
}
function run() {
  if (job) return stop()
  if (!active.code.trim()) {
    toast('Write some C++ code first.')
    source.focus()
    return
  }
  focusMode(false)
  job = { file: active, code: active.code, input: active.input }
  runButton.classList.add('stop')
  runButton.replaceChildren(icon('Square'), 'Stop')
  stage(worker ? 'Compiling' : 'Loading compiler')
  showOutput()
  if (matchMedia('(max-width:780px)').matches)
    $('.output').scrollIntoView({ behavior: 'smooth', block: 'end' })
  try {
    worker ||= new Worker(new URL('./compiler.worker.js', import.meta.url), { type: 'module' })
    const pending = job
    worker.onmessage = ({ data }) => {
      if (job !== pending) return
      if (data.result) finish(data.result, data.result.status === 'Load failed')
      else stage(data.stage, data.progress)
    }
    worker.onerror = (e) => {
      if (job === pending)
        finish(
          {
            status: 'Compiler unavailable',
            error: e.message || 'Could not start Clang. Check your browser and connection.',
          },
          true,
        )
    }
    worker.postMessage({ code: active.code, input: active.input, name: active.name, std: prefs.std })
  } catch (e) {
    finish({ status: 'Compiler unavailable', error: e.message }, true)
  }
}
runButton.onclick = run
document.addEventListener(
  'keydown',
  (e) => {
    if ($('dialog[open]')) return
    if (e.key === 'Escape') {
      if (!$('#versions').hidden) toggleVersions(false)
      else if ($('main').classList.contains('focus')) focusMode(false)
      return
    }
    const mod = e.ctrlKey || e.metaKey
    let action
    if (mod && e.key === 'Enter') action = run
    if (mod && e.key.toLowerCase() === 's') action = () => $('[data-download=code]').click()
    if (e.altKey && e.shiftKey && e.key.toLowerCase() === 'f') action = formatCode
    if (action) {
      e.preventDefault()
      if (!e.repeat) action()
    }
  },
  true,
)

applyPrefs()
editors.show(active)
drawTabs()
showOutput()
