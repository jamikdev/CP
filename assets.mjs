import { cp, mkdir, readdir, copyFile } from 'node:fs/promises'

const assets = 'node_modules/@live-codes/clang-wasm/assets'
const out = 'public/clang-0.3.0'
await mkdir(out, { recursive: true })
for (const part of ['bin', 'runtime-manifest.v1.json']) {
  await cp(assets + '/' + part, out + '/' + part, { recursive: true })
}

// Distribute runtime, font and library notices alongside the compiled app.
const packages = await import('./package-lock.json', { with: { type: 'json' } })
for (const [dir, pkg] of Object.entries(packages.default.packages)) {
  if (!dir || pkg.dev || pkg.optional) continue
  const target = 'public/licenses/' + dir.substring('node_modules/'.length)
  await mkdir(target, { recursive: true })
  for (const file of await readdir(dir)) {
    if (/^(licen[cs]e|third-party-notices|copying|ofl)/i.test(file)) {
      await copyFile(dir + '/' + file, target + '/' + file + '.txt')
    }
  }
}
