const SVG_NS = 'http://www.w3.org/2000/svg'

export function downloadChartPng(selector: string, filename: string) {
  const original = document.querySelector<SVGSVGElement>(`${selector} svg.recharts-surface`)
  if (!original) return

  const bounds = original.getBoundingClientRect()
  const width = Math.max(1, Math.ceil(Number(original.getAttribute('width')) || bounds.width))
  const height = Math.max(1, Math.ceil(Number(original.getAttribute('height')) || bounds.height))
  const scale = 2
  const svg = original.cloneNode(true) as SVGSVGElement
  svg.setAttribute('xmlns', SVG_NS)
  svg.setAttribute('width', String(width * scale))
  svg.setAttribute('height', String(height * scale))
  svg.setAttribute('viewBox', original.getAttribute('viewBox') || `0 0 ${width} ${height}`)
  svg.setAttribute('font-family', 'Arial, sans-serif')

  const background = document.createElementNS(SVG_NS, 'rect')
  background.setAttribute('width', '100%')
  background.setAttribute('height', '100%')
  background.setAttribute('fill', '#10151e')
  svg.insertBefore(background, svg.firstChild)

  const svgUrl = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml;charset=utf-8' }))
  const image = new Image()
  image.onload = () => {
    const canvas = document.createElement('canvas')
    canvas.width = width * scale
    canvas.height = height * scale
    const context = canvas.getContext('2d')
    context?.drawImage(image, 0, 0, canvas.width, canvas.height)
    canvas.toBlob(blob => {
      URL.revokeObjectURL(svgUrl)
      if (!blob) return
      const pngUrl = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = pngUrl
      link.download = filename
      link.click()
      window.setTimeout(() => URL.revokeObjectURL(pngUrl), 1000)
    }, 'image/png')
  }
  image.onerror = () => URL.revokeObjectURL(svgUrl)
  image.src = svgUrl
}
