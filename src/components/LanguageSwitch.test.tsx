import { fireEvent, render, screen } from '@testing-library/react'
import { LanguageSwitch } from './LanguageSwitch'

it('marks the language in use and reports the other one', () => {
  const onChange = vi.fn()
  render(<LanguageSwitch lang="en" onChange={onChange} />)
  expect(screen.getByRole('group', { name: 'Language' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'English' })).toHaveAttribute('aria-pressed', 'true')
  const indonesian = screen.getByRole('button', { name: 'Bahasa Indonesia' })
  expect(indonesian).toHaveAttribute('aria-pressed', 'false')
  fireEvent.click(indonesian)
  expect(onChange).toHaveBeenCalledWith('id')
})
