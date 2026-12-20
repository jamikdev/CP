import {
  createToolchain,
  compilerDiagnostics,
  CLANG_DRIVER_DEFAULT_ARGS,
} from '@live-codes/clang-wasm/toolchain'

const maxWasmMemoryBytes = 256 * 1024 * 1024
const maxOutputBytes = 1024 * 1024

// libc++ does not ship GCC's umbrella header. Install a real header in the
// compiler's virtual file system so source lines and diagnostics stay intact.
const headers = `algorithm array bit bitset cassert cctype cerrno cfloat chrono
climits clocale cmath complex cstdint cstdio cstdlib cstring ctime deque exception
fstream functional iomanip ios iostream iterator limits list map memory numeric
queue random ratio set sstream stack stdexcept string tuple type_traits typeinfo
unordered_map unordered_set utility valarray vector forward_list initializer_list
regex scoped_allocator system_error typeindex cfenv cinttypes cstdarg cstddef
cwchar cwctype new streambuf locale`.split(/\s+/)
const umbrella = [
  '#pragma once',
  ...headers.map((name) => '#include <' + name + '>'),
  '#if __cplusplus >= 201703L',
  '#include <any>',
  '#include <optional>',
  '#include <string_view>',
  '#include <variant>',
  '#include <charconv>',
  '#endif',
  '#if __cplusplus >= 202002L',
  '#include <concepts>',
  '#include <span>',
  '#include <numbers>',
  '#include <ranges>',
  '#include <compare>',
  '#endif',
  '',
].join('\n')

export async function initCompiler(options) {
  const tools = await createToolchain(options)
  tools.addFile('include/c++/v1/bits/stdc++.h', umbrella)
  return async ({ code, input, std, name }, onExecute = () => {}) => {
    const start = performance.now()
    const build = await tools.captureCompilerOutput(() =>
      tools.runtime.compileArtifact(code, {
        language: 'CPP',
        fileName: name,
        maxWasmMemoryBytes,
        compileArgs: [...CLANG_DRIVER_DEFAULT_ARGS, '-std=gnu++' + std, '-O1', '-ferror-limit', '8'],
      }),
    )
    if (build.error) {
      return {
        status: 'Compile error',
        error: compilerDiagnostics(build.raw).join('\n') || build.error.message,
      }
    }
    const compileMs = Math.round(performance.now() - start)
    onExecute()
    const runStart = performance.now()
    let pending = input || null
    let files
    const result = await tools.execute(build.result, {
      maxWasmMemoryBytes,
      maxOutputBytes,
      stdin() {
        const chunk = pending
        pending = null
        return chunk
      },
      files: [{ path: 'input.txt', contents: input }],
      extraImports({ host }) {
        files = host.rootDirectory.contents
        return {}
      },
    })
    const runMs = Math.round(performance.now() - runStart)
    const file = files.get('output.txt')?.data
    if (file?.byteLength > maxOutputBytes) throw new Error('output.txt exceeded 1 MiB.')
    return {
      status: result.exitCode === 0 ? 'Success' : 'Exit code ' + result.exitCode,
      output: file ? new TextDecoder().decode(file) : result.stdout,
      error: result.stderr,
      compileMs,
      runMs,
    }
  }
}
