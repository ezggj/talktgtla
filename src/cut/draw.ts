/** Original frames that fill the picture. No stock footage. */
export function drawFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  scene: string,
  caption: string,
  local: number,
) {
  const sky = ctx.createLinearGradient(0, 0, 0, height)
  sky.addColorStop(0, '#1a2744')
  sky.addColorStop(0.45, '#0c1428')
  sky.addColorStop(1, '#070b14')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, width, height)

  const moon = ctx.createRadialGradient(width * 0.78, height * 0.22, 4, width * 0.78, height * 0.22, width * 0.42)
  moon.addColorStop(0, 'rgba(186, 214, 255, 0.35)')
  moon.addColorStop(1, 'rgba(186, 214, 255, 0)')
  ctx.fillStyle = moon
  ctx.fillRect(0, 0, width, height)

  if (scene === 'slate' || scene === 'mistake') {
    slate(ctx, width, height)
  } else if (scene === 'counter' || scene === 'bowl' || scene === 'window') {
    counter(ctx, width, height, local)
  } else if (scene === 'dim') {
    street(ctx, width, height, local, true)
  } else {
    street(ctx, width, height, local, false)
  }

  if (caption) subtitle(ctx, width, height, caption)
}

function street(ctx: CanvasRenderingContext2D, width: number, height: number, local: number, quiet: boolean) {
  ctx.fillStyle = quiet ? '#121826' : '#10192e'
  ctx.fillRect(0, height * 0.62, width, height * 0.38)
  ctx.fillStyle = '#1c2438'
  for (let i = 0; i < 7; i += 1) {
    const x = width * (0.02 + i * 0.14)
    const h = height * (0.18 + ((i * 37) % 5) * 0.03)
    ctx.fillRect(x, height * 0.62 - h, width * 0.12, h)
    ctx.fillStyle = i % 2 ? 'rgba(94,214,255,0.35)' : 'rgba(139,108,255,0.4)'
    ctx.fillRect(x + 8, height * 0.62 - h + 10, 10, 8)
    ctx.fillStyle = '#1c2438'
  }
  const shopX = width * 0.28
  const shopW = width * 0.44
  const shopY = height * 0.28
  const shopH = height * 0.4
  ctx.fillStyle = quiet ? '#152033' : '#123044'
  ctx.fillRect(shopX, shopY, shopW, shopH)
  const glass = ctx.createLinearGradient(shopX, shopY, shopX + shopW, shopY + shopH)
  glass.addColorStop(0, quiet ? 'rgba(80,100,130,0.35)' : 'rgba(94,214,255,0.35)')
  glass.addColorStop(1, 'rgba(139,108,255,0.25)')
  ctx.fillStyle = glass
  ctx.fillRect(shopX + 10, shopY + 36, shopW - 20, shopH - 48)
  ctx.fillStyle = '#e8f6ff'
  ctx.font = `700 ${Math.round(height * 0.055)}px "PingFang HK", sans-serif`
  ctx.textAlign = 'center'
  ctx.fillText(quiet ? '靜音' : '出片啦', shopX + shopW / 2, shopY + 28)
  ctx.textAlign = 'left'
  const flicker = 0.55 + Math.sin(local * 4) * 0.08
  ctx.fillStyle = `rgba(94,214,255,${quiet ? 0.15 : flicker})`
  ctx.fillRect(width * 0.1, height * 0.78, width * 0.8, 3)
}

function counter(ctx: CanvasRenderingContext2D, width: number, height: number, local: number) {
  ctx.fillStyle = '#121a2e'
  ctx.fillRect(0, height * 0.55, width, height * 0.45)
  ctx.fillStyle = '#243044'
  ctx.beginPath()
  ctx.ellipse(width * 0.5, height * 0.62, width * 0.28, height * 0.11, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#5ed6ff'
  ctx.beginPath()
  ctx.ellipse(width * 0.5, height * 0.6, width * 0.16, height * 0.06, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = 'rgba(232,246,255,0.55)'
  ctx.lineWidth = 2
  for (let i = 0; i < 3; i += 1) {
    const y = height * 0.42 - i * height * 0.06 + Math.sin(local * 2 + i) * 6
    ctx.beginPath()
    ctx.arc(width * 0.5, y, width * 0.06 + i * 12, Math.PI * 1.15, Math.PI * 1.85)
    ctx.stroke()
  }
}

function slate(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.fillStyle = '#10192c'
  ctx.fillRect(width * 0.1, height * 0.16, width * 0.8, height * 0.62)
  ctx.fillStyle = '#e8f6ff'
  for (let i = 0; i < 8; i += 1) {
    if (i % 2 === 0) ctx.fillRect(width * 0.1 + i * (width * 0.1), height * 0.16, width * 0.1, height * 0.08)
  }
  ctx.fillStyle = '#8b6cff'
  ctx.fillRect(width * 0.1, height * 0.24, width * 0.8, 4)
  ctx.fillStyle = '#e8f6ff'
  ctx.font = `700 ${Math.round(height * 0.09)}px "PingFang HK", sans-serif`
  ctx.textAlign = 'center'
  ctx.fillText('再講一次', width / 2, height * 0.55)
  ctx.font = `500 ${Math.round(height * 0.04)}px "PingFang HK", sans-serif`
  ctx.fillStyle = '#8ea0bd'
  ctx.fillText('呢段唔留', width / 2, height * 0.66)
  ctx.textAlign = 'left'
}

function subtitle(ctx: CanvasRenderingContext2D, width: number, height: number, text: string) {
  ctx.font = `600 ${Math.round(height * 0.07)}px "PingFang HK", sans-serif`
  ctx.textAlign = 'center'
  const pad = 22
  const textWidth = Math.min(width * 0.84, ctx.measureText(text).width)
  const box = textWidth + pad * 2
  const x = (width - box) / 2
  const y = height * 0.78
  ctx.fillStyle = 'rgba(6, 10, 20, 0.78)'
  roundRect(ctx, x, y, box, height * 0.12, 10)
  ctx.fill()
  ctx.fillStyle = '#f4fbff'
  ctx.fillText(text, width / 2, y + height * 0.08, width * 0.8)
  ctx.textAlign = 'left'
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
