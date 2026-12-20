import { initCompiler } from './compiler.js'

let compiler
self.onmessage = async ({ data }) => {
  let stage = 'Loading compiler'
  try {
    if (!compiler) {
      compiler = await initCompiler({
        baseUrl: new URL('/clang-0.3.0/', location.href),
        onProgress: (n) => self.postMessage({ stage, progress: Math.floor(n * 100) }),
      })
    }
    stage = 'Compiling'
    self.postMessage({ stage })
    const result = await compiler(data, () => {
      stage = 'Running'
      self.postMessage({ stage })
    })
    self.postMessage({ result })
  } catch (e) {
    const status =
      stage === 'Running' ? 'Runtime error' : stage === 'Compiling' ? 'Compile error' : 'Load failed'
    self.postMessage({
      result: {
        status,
        error: (status === 'Load failed' ? 'Check your connection and run again.\n' : '') + e.message,
      },
    })
  }
}
