/**
 * Saves `data` as a pretty-printed JSON file through a temporary object URL.
 * The URL is revoked on the next task, after the browser has started the download.
 */
export function downloadJson({ fileName, data }: { fileName: string, data: unknown }) {
  const blob = new Blob([`${JSON.stringify(data, null, 2)}\n`], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  setTimeout(() => URL.revokeObjectURL(url))
}
