import { useState } from 'react'

export default function TagInput({ value = [], onChange, placeholder = 'Add tag...' }) {
  const [input, setInput] = useState('')

  function addTag(raw) {
    const tag = raw.trim().toLowerCase()
    if (tag && !value.includes(tag)) onChange([...value, tag])
    setInput('')
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      addTag(input)
    } else if (e.key === 'Backspace' && input === '' && value.length > 0) {
      onChange(value.slice(0, -1))
    }
  }

  return (
    <div className="tag-input-container" onClick={e => e.currentTarget.querySelector('input').focus()}>
      {value.map(tag => (
        <span key={tag} className="tag-pill">
          {tag}
          <button type="button" onClick={() => onChange(value.filter(t => t !== tag))}>
            ×
          </button>
        </span>
      ))}
      <input
        className="tag-input"
        value={input}
        onChange={e => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => input.trim() && addTag(input)}
        placeholder={value.length === 0 ? placeholder : ''}
      />
    </div>
  )
}
