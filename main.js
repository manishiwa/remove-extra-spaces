const input = document.getElementById('input')
const output = document.getElementById('output')
const copyBtn = document.getElementById('copy-btn')
const clearBtn = document.getElementById('clear-btn')
const trimTrailing = document.getElementById('trim-trailing')
const stats = document.getElementById('stats')
const toggleBtns = document.querySelectorAll('.toggle-btn')

let leadingMode = 'normalize'

// Toggle buttons
toggleBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    toggleBtns.forEach((b) => b.classList.remove('active'))
    btn.classList.add('active')
    leadingMode = btn.dataset.mode
    process()
  })
})

trimTrailing.addEventListener('change', process)
input.addEventListener('input', process)

// Clear
clearBtn.addEventListener('click', () => {
  input.value = ''
  output.value = ''
  stats.textContent = ''
  input.focus()
})

// Copy
copyBtn.addEventListener('click', async () => {
  if (!output.value) return
  try {
    await navigator.clipboard.writeText(output.value)
    copyBtn.textContent = 'Copied!'
    copyBtn.classList.add('copied')
    setTimeout(() => {
      copyBtn.textContent = 'Copy'
      copyBtn.classList.remove('copied')
    }, 1500)
  } catch {
    output.select()
    document.execCommand('copy')
  }
})

// Keyboard shortcut: Ctrl/Cmd+Enter to copy output
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    e.preventDefault()
    copyBtn.click()
  }
})

function process() {
  const text = input.value
  if (!text) {
    output.value = ''
    stats.textContent = ''
    return
  }

  const lines = text.split('\n')
  const shouldTrimTrailing = trimTrailing.checked

  // Process trailing whitespace
  let processed = shouldTrimTrailing
    ? lines.map((line) => line.replace(/\s+$/, ''))
    : [...lines]

  // Process leading whitespace
  if (leadingMode === 'strip') {
    processed = processed.map((line) => line.replace(/^\s+/, ''))
  } else if (leadingMode === 'normalize') {
    // Find minimum indentation across non-empty lines
    let minIndent = Infinity
    for (const line of processed) {
      if (line.length === 0) continue
      const match = line.match(/^(\s*)/)
      if (match) {
        minIndent = Math.min(minIndent, match[1].length)
      }
    }
    if (minIndent > 0 && minIndent < Infinity) {
      processed = processed.map((line) =>
        line.length === 0 ? line : line.slice(minIndent)
      )
    }
  }

  const result = processed.join('\n')
  output.value = result

  // Stats
  const charsRemoved = text.length - result.length
  if (charsRemoved > 0) {
    stats.innerHTML = `<span class="removed">${charsRemoved} character${charsRemoved !== 1 ? 's' : ''} removed</span> &middot; ${result.split('\n').length} lines`
  } else {
    stats.textContent = `No changes &middot; ${result.split('\n').length} lines`
    stats.innerHTML = `No changes &middot; ${result.split('\n').length} lines`
  }
}
