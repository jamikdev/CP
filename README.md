# Mochi IDE

A C++ playground with an editor, input.txt, and output.txt. Everything compiles and runs inside the browser using Clang 22 and WebAssembly. There is no server-side execution or compiler API key.

## Using the editor

- Choose C++17, C++20, or C++23. Use **Run** or **Ctrl + Enter** to start or stop the program.
- The sample reads five numbers and prints their sum, 15.
- Type into input.txt or import a text file. The runtime supplies the contents as standard input and as a virtual file named input.txt. If the program creates output.txt, the output panel shows that file. Otherwise it shows stdout.
- Each tab is a separate program. Use **+** to create one, double-click the active tab to rename it, or use Settings to open a local source file.
- **Ctrl + S** downloads the current source. **Alt + Shift + F** formats it using clang-format. Use Command in place of Ctrl on macOS.
- Drag the panel boundaries to resize. Double-click a divider to reset it.
- Source files, inputs, and preferences stay in local storage for the current browser and origin. Clearing the site's data removes them. Download important work.

## Runtime

The first run fetches about 29 MB of compressed compiler assets from the site. A dedicated worker compiles C++ to wasm32-wasi, then runs it with a fresh in-memory filesystem. Execution has a five second limit, a 256 MiB linear memory limit, and a 1 MiB stdout and stderr limit. Compilation has a separate 45 second timeout.

Clang uses libc++. A compatibility header provides common standard library headers through `<bits/stdc++.h>`. GCC-specific libraries such as PBDS, native OS access, and interactive terminal input are outside this runtime. Integer and pointer widths can differ from a 64-bit Linux judge. The elapsed time shown measures local execution, and hovering over it shows compilation time.

## Development

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

The dev and build scripts copy the pinned compiler binaries and dependency notices from node_modules. The production site is the static dist directory. Deploy with the Vite preset on Vercel from the main branch. If the compiler package is upgraded, update the asset directory version in assets.mjs, src/compiler.worker.js, and vercel.json together.

Built with CodeMirror 6, @live-codes/clang-wasm, @wasm-fmt/clang-format, Lucide, and locally hosted JetBrains Mono, Inter, and Nunito fonts.
