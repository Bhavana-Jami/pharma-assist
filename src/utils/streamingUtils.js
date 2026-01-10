/**
 * Fake streaming utility - Simulates ChatGPT-style typing effect
 * Chunks text into words and displays them progressively
 */

/**
 * Splits text into chunks (words with spaces preserved)
 * @param {string} text - The full text to chunk
 * @returns {string[]} Array of text chunks
 */
export function chunkText(text) {
  if (!text || typeof text !== 'string') return []
  
  // Split by spaces but keep spaces with words
  const words = text.split(/(\s+)/)
  const chunks = []
  
  for (let i = 0; i < words.length; i++) {
    const word = words[i]
    if (word.trim()) {
      // Add word with its trailing space if next is space
      const chunk = word + (i + 1 < words.length && words[i + 1] === ' ' ? ' ' : '')
      chunks.push(chunk)
      // Skip the space if we added it
      if (i + 1 < words.length && words[i + 1] === ' ') {
        i++
      }
    } else if (word) {
      // Preserve multiple spaces
      chunks.push(word)
    }
  }
  
  return chunks.filter(chunk => chunk.length > 0)
}

/**
 * Simulates streaming text with callback
 * @param {string} fullText - Complete text to stream
 * @param {Function} onChunk - Callback called with (displayedText, isComplete) for each chunk
 * @param {Object} options - Configuration options
 * @returns {Function} Cancel function to stop streaming
 */
export function simulateStreaming(fullText, onChunk, options = {}) {
  const {
    chunkDelay = 40, // ms per chunk (40ms = ~25 chunks/sec, similar to ChatGPT)
    minDelay = 0, // Minimum delay before starting
  } = options

  if (!fullText || typeof fullText !== 'string') {
    onChunk('', true)
    return () => {}
  }

  const chunks = chunkText(fullText)
  let currentIndex = 0
  let displayedText = ''
  let intervalId = null
  let startTimeoutId = null

  const streamNext = () => {
    if (currentIndex >= chunks.length) {
      // Streaming complete
      onChunk(displayedText, true)
      if (intervalId) {
        clearInterval(intervalId)
      }
      return
    }

    // Add next chunk
    displayedText += chunks[currentIndex]
    currentIndex++
    
    // Notify with current displayed text
    onChunk(displayedText, false)
  }

  // Start streaming after minimum delay
  if (minDelay > 0) {
    startTimeoutId = setTimeout(() => {
      intervalId = setInterval(streamNext, chunkDelay)
      // Stream first chunk immediately
      streamNext()
    }, minDelay)
  } else {
    // Start immediately
    intervalId = setInterval(streamNext, chunkDelay)
    // Stream first chunk immediately
    streamNext()
  }

  // Return cancel function
  return () => {
    if (startTimeoutId) clearTimeout(startTimeoutId)
    if (intervalId) clearInterval(intervalId)
  }
}
