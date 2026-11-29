/** Original frame painter. Cool studio light, no stock footage. */
export function drawFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  scene: string,
  caption: string,
  local: number,
) {
  const sky = ctx.createLinearGradient(0, 0, width, height)
  sky.addColorStop(0, '#10182c')
  sky.addColorStop(0.5, '#070b16')
  sky.addColorStop(1, '#120a22')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, width, height)

  const glowX = width * (0.68 + Math.sin(local) * 0.02)
  const glowY = height * 0.32
  const glow = ctx.createRadialGradient(glowX, glowY, 4, glowX, glowY, width * 0.55)
  glow.addColorStop(0, 'rgba(94, 214, 255, 0.45)')
  glow.addColorStop(0.45, 'rgba(140, 110, 255, 0.18)')
  glow.addColorStop(1, 'rgba(94, 214, 255, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, width, height)

  ctx.strokeStyle = 'rgba(186, 230, 255, 0.35)'
  ctx.lineWidth = 2
  corner(ctx, 18, 18, 28, 1, 1)
  corner(ctx, width - 18, 18, 28, -1, 1)
  corner(ctx, 18, height - 18, 28, 1, -1)
  corner(ctx, width - 18, height - 18, 28, -1, -1)

  if (scene === 'street' || scene === 'night' || scene === 'sign') {
    ctx.fillStyle = '#5ed6ff'
    roundRect(ctx, width * 0.14, height * 0.36, width * 0.42, height * 0.14, 8)
    ctx.fill()
    ctx.fillStyle = '#071018'
    ctx.font = `700 ${Math.round(width * 0.05)}px "PingFang HK", sans-serif`
    ctx.fillText('出片啦', width * 0.18, height * 0.45)
  }
  if (scene === 'counter' || scene === 'bowl' || scene === 'window') {
    ctx.strokeStyle = '#8b6cff'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.ellipse(width * 0.5, height * 0.56, width * 0.2, height * 0.07, 0, 0, Math.PI * 2)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(94,214,255,0.7)'
    for (let i = 0; i < 4; i += 1) {
      const y = height * (0.48 - i * 0.035) + Math.sin(local * 3 + i) * 4
      ctx.beginPath()
      ctx.moveTo(width * 0.32, y)
      ctx.quadraticCurveTo(width * 0.5, y - 16, width * 0.68, y)
      ctx.stroke()
    }
  }
  if (scene === 'slate' || scene === 'mistake') {
    ctx.strokeStyle = '#8b6cff'
    ctx.strokeRect(width * 0.18, height * 0.32, width * 0.64, height * 0.26)
    ctx.fillStyle = '#e8f6ff'
    ctx.font = `700 ${Math.round(width * 0.06)}px "PingFang HK", sans-serif`
    ctx.fillText('再講一次', width * 0.28, height * 0.48)
  }
  if (scene === 'dim') {
    ctx.strokeStyle = 'rgba(94,214,255,0.25)'
    ctx.beginPath()
    ctx.moveTo(width * 0.12, height * 0.58)
    ctx.lineTo(width * 0.88, height * 0.58)
    ctx.stroke()
  }

  const bar = Math.max(64, height * 0.14)
  ctx.fillStyle = 'rgba(4, 8, 16, 0.78)'
  ctx.fillRect(0, height - bar, width, bar)
  if (caption) {
    ctx.fillStyle = '#e8f6ff'
    ctx.font = `600 ${Math.round(Math.min(width, height) * 0.042)}px "PingFang HK", sans-serif`
    ctx.fillText(caption, 24, height - bar * 0.42, width - 48)
  }
}

function corner(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, dx: number, dy: number) {
  ctx.beginPath()
  ctx.moveTo(x, y + dy * size)
  ctx.lineTo(x, y)
  ctx.lineTo(x + dx * size, y)
  ctx.stroke()
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}
