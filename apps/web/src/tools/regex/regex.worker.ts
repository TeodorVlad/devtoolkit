import { testRegex } from './regex.utils'

self.onmessage = event => {
  const { pattern, flags, text } = event.data
  self.postMessage(testRegex(pattern, flags, text))
}
