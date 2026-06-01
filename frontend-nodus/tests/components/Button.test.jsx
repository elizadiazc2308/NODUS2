import { render, screen } from '@testing-library/react'
import Button from '../../src/components/ui/Button.jsx'

describe('Button', () => {
  test('renders children', () => {
    render(<Button>Click</Button>)
    expect(screen.getByText('Click')).toBeInTheDocument()
  })
})
