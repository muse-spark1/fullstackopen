import { test, expect } from '@playwright/test'
import { loginWith, createBlog } from './helper'

test.describe('Blog app', () => {
  test.beforeEach(async ({ page, request }) => {
    await request.post('http://localhost:3003/api/testing/reset')
    await request.post('http://localhost:3003/api/users', {
      data: { name: 'Superuser', username: 'root', password: 'salainen' }
    })
    await request.post('http://localhost:3003/api/users', {
      data: { name: 'Other User', username: 'other', password: 'salainen' }
    })
    await page.goto('/')
  })

  // 5.17
  test('Login form is shown', async ({ page }) => {
    await expect(page.getByText('Log in to application')).toBeVisible()
    await expect(page.getByTestId('username')).toBeVisible()
    await expect(page.getByTestId('password')).toBeVisible()
    await expect(page.getByTestId('login-button')).toBeVisible()
  })

  // 5.18
  test.describe('Login', () => {
    test('succeeds with correct credentials', async ({ page }) => {
      await loginWith(page, 'root', 'salainen')
      await expect(page.getByText('Superuser logged in')).toBeVisible()
    })

    test('fails with wrong credentials', async ({ page }) => {
      await loginWith(page, 'root', 'wrong')
      const errorDiv = page.locator('.notification.error')
      await expect(errorDiv).toContainText('wrong username or password')
      await expect(page.getByText('Superuser logged in')).toHaveCount(0)
    })
  })

  test.describe('When logged in', () => {
    test.beforeEach(async ({ page }) => {
      await loginWith(page, 'root', 'salainen')
    })

    // 5.19
    test('a new blog can be created', async ({ page }) => {
      await createBlog(page, 'a blog created by playwright', 'Playwright Author', 'https://example.com/playwright')
      await expect(page.getByText('a blog created by playwright Playwright Author')).toBeVisible()
    })

    test.describe('and a blog exists', () => {
      test.beforeEach(async ({ page }) => {
        await createBlog(page, 'another blog', 'Blog Author', 'https://example.com/another')
      })

      // 5.20
      test('a blog can be liked', async ({ page }) => {
        const blog = page.locator('.blog', { hasText: 'another blog' })
        await blog.getByRole('button', { name: 'view' }).click()
        await expect(blog.getByText('likes 0')).toBeVisible()
        await blog.getByRole('button', { name: 'like' }).click()
        await expect(blog.getByText('likes 1')).toBeVisible()
      })

      // 5.21
      test('user who added the blog can delete it', async ({ page }) => {
        const blog = page.locator('.blog', { hasText: 'another blog' })
        await blog.getByRole('button', { name: 'view' }).click()
        page.once('dialog', dialog => dialog.accept())
        await blog.getByRole('button', { name: 'remove' }).click()
        await expect(page.getByText('another blog Blog Author')).toHaveCount(0)
      })

      // 5.22
      test('only the creator sees the delete button', async ({ page }) => {
        const blog = page.locator('.blog', { hasText: 'another blog' })
        await blog.getByRole('button', { name: 'view' }).click()
        await expect(blog.getByRole('button', { name: 'remove' })).toBeVisible()

        await page.getByRole('button', { name: 'logout' }).click()
        await loginWith(page, 'other', 'salainen')
        const blogAsOther = page.locator('.blog', { hasText: 'another blog' })
        await blogAsOther.getByRole('button', { name: 'view' }).click()
        await expect(blogAsOther.getByRole('button', { name: 'remove' })).toHaveCount(0)
      })
    })

    // 5.23
    test('blogs are ordered by likes, most likes first', async ({ page }) => {
      await createBlog(page, 'first blog', 'Author One', 'https://example.com/first')
      await createBlog(page, 'second blog', 'Author Two', 'https://example.com/second')
      await createBlog(page, 'third blog', 'Author Three', 'https://example.com/third')

      const likeBlog = async (title, times) => {
        const blog = page.locator('.blog', { hasText: title })
        await blog.getByRole('button', { name: 'view' }).click()
        for (let i = 0; i < times; i++) {
          await blog.getByRole('button', { name: 'like' }).click()
          await expect(blog.getByText(`likes ${i + 1}`)).toBeVisible()
        }
        await blog.getByRole('button', { name: 'hide' }).click()
      }

      await likeBlog('first blog', 1)
      await likeBlog('second blog', 3)
      await likeBlog('third blog', 2)

      const blogs = page.locator('.blog')
      await expect(blogs.nth(0)).toContainText('second blog')
      await expect(blogs.nth(1)).toContainText('third blog')
      await expect(blogs.nth(2)).toContainText('first blog')
    })
  })
})
