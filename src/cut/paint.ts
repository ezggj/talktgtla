import { stillFor, stillIsQuiet } from './stills'

const loaded = new Map<string, HTMLImageElement>()

function load(src: string): Promise<HTMLImageElement> {
  const hit = loaded.get(src)
  if (hit) return Promise.resolve(hit)
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => {
      loaded.set(src, image)
      resolve(image)
    }
    image.onerror = () => reject(new Error(src))
    image.src = src
  })
}

/** Burns a still and a caption into a 16:9 frame for local export. */
export async function paintStill(ctx: CanvasRenderingContext2D, width: number, height: number, scene: string, caption: string) {
  ctx.fillStyle = '#090a0c'
  ctx.fillRect(0, 0, width, height)
  const src = stillFor(scene)
  if (src) {
    const image = await load(src)
    const scale = Math.max(width / image.width, height / image.height)
    const dw = image.width * scale
    const dh = image.height * scale
    ctx.drawImage(image, (width - dw) / 2, (height - dh) / 2, dw, dh)
    if (stillIsQuiet(scene)) {
      ctx.fillStyle = 'rgba(0,0,0,0.5)'
      ctx.fillRect(0, 0, width, height)
    }
  } else {
    ctx.fillStyle = '#f4f1ea'
    ctx.textAlign = 'center'
    ctx.font = `700 ${Math.round(height * 0.12)}px "Songti TC", serif`
    ctx.fillText('再講一次', width / 2, height * 0.48)
    ctx.font = `500 ${Math.round(height * 0.045)}px "PingFang HK", sans-serif`
    ctx.fillStyle = '#9c978e'
    ctx.fillText('呢段唔留', width / 2, height * 0.58)
    ctx.textAlign = 'left'
  }
  if (!caption) return
  ctx.font = `600 ${Math.round(height * 0.055)}px "PingFang HK", sans-serif`
  ctx.textAlign = 'center'
  const textWidth = Math.min(width * 0.8, ctx.measureText(caption).width)
  const boxW = textWidth + 36
  const boxH = height * 0.12
  const x = (width - boxW) / 2
  const y = height * 0.78
  ctx.fillStyle = 'rgba(9,10,12,0.78)'
  ctx.fillRect(x, y, boxW, boxH)
  ctx.fillStyle = '#f4f1ea'
  ctx.fillText(caption, width / 2, y + boxH * 0.66, width * 0.78)
  ctx.textAlign = 'left'
}
