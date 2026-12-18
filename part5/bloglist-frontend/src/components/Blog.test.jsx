import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Blog from './Blog'

const blog = {
  id: '1',
  title: 'Component testing is done with react-testing-library',
  author: 'Test Author',
  url: 'https://example.com/blog',
  likes: 5,
  user: { id: 'u1', username: 'root', name: 'Superuser' }
}

describe('Blog component', () => {
  // 5.13
  test('renders title and author, but not url or likes by default', () => {
    render(<Blog blog={blog} />)
    expect(screen.getByText(/Component testing is done with react-testing-library/)).toBeDefined()
    expect(screen.getByText(/Test Author/)).toBeDefined()
    expect(screen.queryByText('https://example.com/blog')).toBeNull()
    expect(screen.queryByText(/likes 5/)).toBeNull()
  })

  // 5.14
  test('shows url and likes when view button is clicked', async () => {
    const user = userEvent.setup()
    render(<Blog blog={blog} />)
    await user.click(screen.getByText('view'))
    expect(screen.getByText('https://example.com/blog')).toBeDefined()
    expect(screen.getByText(/likes 5/)).toBeDefined()
  })

  // 5.15
  test('clicking like button twice calls handler twice', async () => {
    const user = userEvent.setup()
    const updateBlog = vi.fn()
    render(<Blog blog={blog} updateBlog={updateBlog} />)
    await user.click(screen.getByText('view'))
    const likeButton = screen.getByText('like')
    await user.click(likeButton)
    await user.click(likeButton)
    expect(updateBlog.mock.calls).toHaveLength(2)
  })
})
