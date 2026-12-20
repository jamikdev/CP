// Original pixel sprites. Every character in a row occupies a single pixel.
function sprite(ctx, left, top, palette, rows) {
  rows
    .trimEnd()
    .split('\n')
    .forEach((line, y) => {
      for (const [x, key] of [...line].entries()) {
        if (!palette[key]) continue
        ctx.fillStyle = palette[key]
        ctx.fillRect(x + left, y + top, 1, 1)
      }
    })
}
function brush(canvas) {
  const c = canvas.getContext('2d')
  c.clearRect(0, 0, canvas.width, canvas.height)
  const rect = (x, y, w, h, color) => {
    c.fillStyle = color
    c.fillRect(Math.round(x), Math.round(y), w, h)
  }
  const sparkle = (x, y, col, size = 1) => {
    rect(x - size, y, 2 * size + 1, 1, col)
    rect(x, y - size, 1, 2 * size + 1, col)
    if (size === 2) rect(x, y, 1, 1, '#fff0ff')
  }
  return { c, rect, sparkle }
}

export function sleep(canvas) {
  const { c, rect, sparkle } = brush(canvas)
  const palette = {
    d: '#594875',
    u: '#8168ae',
    p: '#b59cde',
    m: '#cfb6f3',
    l: '#e1ceff',
    h: '#f3e4ff',
    e: '#ff97c1',
    b: '#f7b3d5',
    s: '#433455',
    z: '#b9a0f0',
  }
  rect(12, 30, 42, 1, '#9872d655')
  rect(17, 31, 31, 1, '#9872d622')
  sprite(
    c,
    13,
    11,
    palette,
    `                    hhhhhhhhhh
                  hhllllllllllhh
                hhlllppplllpplllhh
   hh         hhllllllppplllppllllh
  hllh      hhlllllllllppllllppllllh
  hhelhh   hllllhhllllllplllllllllllh
  hbeellhhhllhhhllhllllllllllllllllmlh
  hbeelllllhhlleelhllllllllllllllllmlh
  hbeellllhllbeeblhlllllllllllllllmmmh
 hllllllppplllbbelhllllllllllllllmmmlh
 hlllllllppllllbelhlllllllllllllmmmmmh
hllllllllllllllblllhlllllllllllmmmmph
hllllllllllllllllllhlllllllllmmmmppllh
hllsssllllllsssllllhllllllmmmmphhllllh
hllbblllslllbbllllmhllllmmmmpplllmppmh
hmlbbllslsllbblllmmpmmmmppllhlllppppmuh
 pmmmlllllllllmmmpupuuupppuhllmmmpuudd
  uppphhhhmmhhhpuudddddddduppppuud
   ddplllpddplllpddddddddddddddd
      uuu    uuu`,
  )
  c.save()
  c.translate(60, 0)
  c.scale(-1, 1)
  sprite(
    c,
    4,
    19,
    palette,
    ` ssh
slllh
slmlh
slmmph
 upmmlhh
  upmmlllhhh
   upmmmlllmh
    dupppmmpu
      duuuud`.replaceAll('s', 'h'),
  )
  c.restore()
  sprite(
    c,
    9,
    4,
    palette,
    `zzzzz
   zz
  zz
 zz
zzzzz`,
  )
  sprite(
    c,
    17,
    9,
    palette,
    `zzz
  z
 z
zzz`,
  )
  sparkle(56, 14, '#f8c5df', 2)
  sparkle(38, 5, '#d6b5fc', 1)
  sparkle(6, 15, '#f4bfd8')
  rect(28, 4, 1, 1, '#ddcbfc')
  rect(59, 23, 1, 1, '#9988ce')
  rect(49, 9, 1, 1, '#aa93d2')
}

// Layered mountains, pine woods and a little night watcher. Render at a
// fixed pixel grid so the art stays sharp at different editor widths.
export function landscape(canvas, light) {
  const { c, rect, sparkle } = brush(canvas)
  const w = canvas.width,
    h = canvas.height
  let seed = 93491
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const sky = c.createLinearGradient(0, 0, 0, h)
  const colors = light
    ? ['#fdfcff', '#e7e0ff', '#dfcbff', '#ffcce2', '#ffe2d6']
    : ['#1a1b2a', '#25233d', '#413462', '#845795', '#da88ac']
  ;[0, 0.34, 0.55, 0.74, 0.88].forEach((n, i) => sky.addColorStop(n, colors[i]))
  rect(0, 0, w, h, sky)
  for (let i = 0; i < 96; i++) {
    const x = rand() * w,
      y = rand() * 54
    rect(x, y, 1, 1, ['#f2bdfeaa', '#cdb7ff88', '#ba95f544', '#ebdffe88'][i % 4])
  }
  for (const [x, y, n] of [
    [23, 24, 1],
    [94, 18, 1],
    [135, 35, 1],
    [178, 13, 1],
    [209, 28, 1],
    [256, 10, 1],
    [286, 26, 1],
    [228, 40, 1],
    [146, 20, 2],
  ]) {
    sparkle(x, y, n === 2 ? '#fad5e9' : '#cfb6f9', n)
  }
  function streak(x, y, len) {
    for (let i = 0; i < len; i++) {
      c.globalAlpha = (1 - i / len) ** 2
      rect(x + i, y - Math.floor(i / 2), 2, 1, '#f9cfff')
    }
    c.globalAlpha = 1
    sparkle(x, y, '#fff4fc')
  }
  streak(185, 31, 26)
  streak(116, 25, 12)
  // Moonlight fades into the sky.
  const glow = c.createRadialGradient(235, 22, 3, 235, 22, 19)
  glow.addColorStop(0, '#ffe6fb30')
  glow.addColorStop(1, '#ffd5ff00')
  rect(213, 0, 44, 44, glow)
  for (let x = -8; x <= 8; x++)
    for (let y = -8; y <= 8; y++) {
      if (x * x + y * y <= 57 && (x - 3) ** 2 + (y + 3) ** 2 > 45)
        rect(235 + x, 22 + y, 1, 1, y > 4 ? '#ffdbeb' : '#ffeff7')
    }
  function cloud(x, y, width, color, edge) {
    for (let i = 0; i < width; i++) {
      const height = Math.max(
        1,
        Math.round(
          1 + Math.sin((i / width) * Math.PI) * (2 + 1.5 * Math.cos(i * 0.39) + 1.6 * Math.sin(i * 0.2)),
        ),
      )
      rect(x + i, y - height, 1, height, color)
      rect(x + i, y - height, 1, 1, edge)
    }
    rect(x - 5, y - 1, 7, 1, color)
    rect(x + 9, y + 1, 15, 1, color)
  }
  c.globalAlpha = 0.6
  cloud(74, 41, 55, '#985fa4', '#c37aba')
  cloud(134, 48, 44, '#a365a1', '#e18dbc')
  cloud(259, 35, 53, '#644a90', '#8860a3')
  cloud(187, 52, 59, '#cd78a5', '#e59fbc')
  cloud(20, 49, 42, '#a761ab', '#df94cb')
  c.globalAlpha = 1
  function ridge(points, color, trees = 0) {
    let segment = 0,
      noise = 0
    for (let x = 0; x < w; x++) {
      while (x > points[segment + 1][0]) segment++
      const [x1, y1] = points[segment],
        [x2, y2] = points[segment + 1]
      noise = noise * 0.73 + (rand() - 0.5) * 1.9
      const y = Math.round(y1 + ((y2 - y1) * (x - x1)) / (x2 - x1) + noise)
      rect(x, y, 1, h - y, color)
      if (trees > 0 && rand() < 0.4) pine(x, y + 2, Math.floor(rand() * trees) + 4, color)
    }
  }
  function pine(x, y, size, color) {
    rect(x, y - size, 1, size, color)
    for (let k = 2; k < size - 1; k++) {
      const width = Math.floor(((k % 4) + k * 0.5) * 0.31)
      rect(x - width, y - size + k, 2 * width + 1, 1, color)
    }
  }
  ridge(
    [
      [0, 61],
      [44, 47],
      [60, 55],
      [83, 48],
      [104, 54],
      [131, 41],
      [142, 49],
      [155, 45],
      [177, 54],
      [200, 48],
      [220, 53],
      [255, 40],
      [281, 46],
      [300, 40],
    ],
    light ? '#baa5de' : '#705085',
  )
  ridge(
    [
      [0, 44],
      [20, 43],
      [63, 56],
      [86, 54],
      [94, 50],
      [118, 57],
      [142, 53],
      [161, 55],
      [182, 61],
      [223, 53],
      [257, 58],
      [300, 35],
    ],
    light ? '#a08acb' : '#4d406f',
  )
  ridge(
    [
      [0, 45],
      [30, 52],
      [66, 50],
      [84, 56],
      [109, 59],
      [118, 57],
      [141, 63],
      [165, 65],
      [198, 70],
      [217, 62],
      [245, 58],
      [270, 51],
      [300, 46],
    ],
    light ? '#876eb1' : '#372e56',
    6,
  )
  const front = light ? '#5e5488' : '#211e3a'
  ridge(
    [
      [0, 57],
      [57, 63],
      [86, 57],
      [116, 62],
      [145, 67],
      [199, 74],
      [233, 64],
      [250, 66],
      [300, 57],
    ],
    front,
    9,
  )
  pine(284, 63, 32, front)
  pine(296, 62, 40, front)
  pine(92, 63, 19, front)
  pine(101, 66, 24, front)
  pine(128, 68, 13, front)
  const grass = light ? '#423a66' : '#141427'
  for (let x = 197; x < w; x++) {
    const y = Math.round(61 + Math.max(0, 232 - x) ** 2 / 95 + Math.sin(x * 0.19) * 0.8 + rand())
    rect(x, y, 1, h - y, grass)
    if (rand() < 0.48) rect(x, y - 1 - rand() * 2, 1, 3, grass)
    if (rand() < 0.3) rect(x, y - 2 - rand() * 2, 1, 1, rand() < 0.5 ? '#b976b1' : '#7962a2')
  }
  sprite(
    c,
    233,
    40,
    { l: '#f9c9ee', p: '#ca98d8', s: '#9673b4', m: '#745797', d: '#211b39', b: '#ff9ab5' },
    `   l           l
   ll         lp
   lpl       lpp
   lpplllllllppp
   lppppsspspppp
  lpppppsspspppps
  lppppppppppppps
  lppppppppppppps
  lppppppppppppss
   lpppppppppsss
    bbbbbbbbbbb
     lppppppps
    lppppppppps
    lppppppppss
    lppppppssps
   lpppppppppsss
   lppppppppppss           pp
  lpppppppppppsss         ppp
  lpppppppppsssss        pps
  lppppppppssssmm       ppss
  pspppppsssmmsssppllpplpss
   sssssssmmmmmmsssspssss
                 mmmmmm`,
  )
}
