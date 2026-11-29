/** Original frame painter. No stock footage and no third-party stills. */
export function drawFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  scene: string,
  caption: string,
  local: number,
) {
  const sky = ctx.createLinearGradient(0, 0, 0, height)
  sky.addColorStop(0, scene === 'dim' ? '#1a1612' : '#2a2118')
  sky.addColorStop(0.55, '#16130f')
  sky.addColorStop(1, '#0e0c0a')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, width, height)

  const lampX = width * (0.72 + Math.sin(local * 1.3) * 0.01)
  const lampY = height * 0.28
  const glow = ctx.createRadialGradient(lampX, lampY, 8, lampX, lampY, width * 0.46)
  glow.addColorStop(0, 'rgba(227, 154, 74, 0.55)')
  glow.addColorStop(1, 'rgba(227, 154, 74, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, width, height)

  if (scene === 'street' || scene === 'night' || scene === 'sign') {
    ctx.fillStyle = '#c4452d'
    roundRect(ctx, width * 0.12, height * 0.34, width * 0.34, height * 0.16, 18)
    ctx.fill()
    ctx.fillStyle = '#f3ecdf'
    ctx.font = `600 ${Math.round(width * 0.055)}px Palatino, "Songti TC", serif`
    ctx.fillText('出片啦', width * 0.16, height * 0.44)
  }
  if (scene === 'counter' || scene === 'bowl' || scene === 'window') {
    ctx.fillStyle = '#e39a4a'
    ctx.beginPath()
    ctx.ellipse(width * 0.5, height * 0.58, width * 0.22, height * 0.08, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = 'rgba(243,236,223,0.45)'
    ctx.lineWidth = 2
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath()
      ctx.arc(width * 0.5, height * (0.42 - i * 0.04) - Math.sin(local * 2 + i) * 6, 18 + i * 10, Math.PI, 0)
      ctx.stroke()
    }
  }
  if (scene === 'slate' || scene === 'mistake') {
    ctx.fillStyle = '#f3ecdf'
    roundRect(ctx, width * 0.16, height * 0.3, width * 0.68, height * 0.28, 16)
    ctx.fill()
    ctx.fillStyle = '#c4452d'
    ctx.font = `700 ${Math.round(width * 0.07)}px Palatino, "Songti TC", serif`
    ctx.fillText('再講一次', width * 0.24, height * 0.48)
  }
  if (scene === 'dim') {
    ctx.strokeStyle = 'rgba(227,154,74,0.35)'
    ctx.beginPath()
    ctx.moveTo(width * 0.15, height * 0.62)
    ctx.lineTo(width * 0.85, height * 0.62)
    ctx.stroke()
  }

  ctx.fillStyle = 'rgba(14,12,10,0.72)'
  ctx.fillRect(0, height - Math.max(72, height * 0.16), width, Math.max(72, height * 0.16))
  if (caption) {
    ctx.fillStyle = '#f3ecdf'
    ctx.font = `600 ${Math.round(Math.min(width, height) * 0.045)}px "PingFang HK", "Songti TC", sans-serif`
    ctx.fillText(caption, 28, height - Math.max(36, height * 0.07), width - 56)
  }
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
