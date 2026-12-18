import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BlogForm from './BlogForm'

describe('BlogForm component', () => {
  // 5.16
  test('calls handler with correct details when a new blog is created', async () => {
    const user = userEvent.setup()
    const createBlog = vi.fn()
    render(<BlogForm createBlog={createBlog} />)

    await user.type(screen.getByPlaceholderText('title'), 'A new blog title')
    await user.type(screen.getByPlaceholderText('author'), 'Jane Author')
    await user.type(screen.getByPlaceholderText('url'), 'https://example.com/new')
    await user.click(screen.getByText('create'))

    expect(createBlog.mock.calls).toHaveLength(1)
    expect(createBlog.mock.calls[0][0]).toEqual({
      title: 'A new blog title',
      author: 'Jane Author',
      url: 'https://example.com/new'
    })
  })
})
