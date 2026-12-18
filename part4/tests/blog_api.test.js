const { test, after, beforeEach, describe } = require('node:test')
const assert = require('node:assert')
const mongoose = require('mongoose')
const supertest = require('supertest')
const bcrypt = require('bcrypt')
const app = require('../app')
const Blog = require('../models/blog')
const User = require('../models/user')
const helper = require('./test_helper')

const api = supertest(app)

let token

const loginAs = async (username, password) => {
  const response = await api
    .post('/api/login')
    .send({ username, password })
    .expect(200)
  return response.body.token
}

beforeEach(async () => {
  await Blog.deleteMany({})
  await User.deleteMany({})

  const passwordHash = await bcrypt.hash('sekret', 10)
  const user = new User({ username: 'root', name: 'Superuser', passwordHash })
  await user.save()

  // 4.23: blog creation tests authenticate with a real token
  token = await loginAs('root', 'sekret')

  const blogObjects = helper.initialBlogs.map(
    (blog) => new Blog({ ...blog, user: user._id })
  )
  const savedBlogs = await Promise.all(blogObjects.map((blog) => blog.save()))
  user.blogs = savedBlogs.map((blog) => blog._id)
  await user.save()
})

describe('when there are initially some blogs saved', () => {
  // 4.8 (+ GET stays public, 4.22)
  test('blogs are returned as json without a token', async () => {
    await api
      .get('/api/blogs')
      .expect(200)
      .expect('Content-Type', /application\/json/)
  })

  test('all blogs are returned', async () => {
    const response = await api.get('/api/blogs')
    assert.strictEqual(response.body.length, helper.initialBlogs.length)
  })

  // 4.9
  test('the unique identifier property is named id', async () => {
    const response = await api.get('/api/blogs')
    response.body.forEach((blog) => {
      assert.ok(blog.id)
      assert.strictEqual(blog._id, undefined)
    })
  })

  // 4.17
  test('blogs contain the creator information', async () => {
    const response = await api.get('/api/blogs')
    assert.strictEqual(response.body[0].user.username, 'root')
    assert.strictEqual(response.body[0].user.name, 'Superuser')
  })

  test('a specific blog can be viewed', async () => {
    const blogsAtStart = await helper.blogsInDb()
    const blogToView = blogsAtStart[0]

    const resultBlog = await api
      .get(`/api/blogs/${blogToView.id}`)
      .expect(200)
      .expect('Content-Type', /application\/json/)

    assert.strictEqual(resultBlog.body.title, blogToView.title)
  })
})

describe('addition of a new blog', () => {
  // 4.10 / 4.19 / 4.23
  test('succeeds with valid data and a token', async () => {
    const newBlog = {
      title: 'async/await simplifies making async calls',
      author: 'Matti Luukkainen',
      url: 'https://fullstackopen.com/en/part4/testing_the_backend',
      likes: 5,
    }

    await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(201)
      .expect('Content-Type', /application\/json/)

    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length + 1)

    const titles = blogsAtEnd.map((blog) => blog.title)
    assert.ok(titles.includes('async/await simplifies making async calls'))
  })

  // 4.23
  test('fails with status code 401 if a token is not provided', async () => {
    const newBlog = {
      title: 'no token, no blog',
      author: 'Anonymous',
      url: 'http://example.com',
      likes: 1,
    }

    await api.post('/api/blogs').send(newBlog).expect(401)

    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
  })

  // 4.11
  test('likes default to 0 when not given', async () => {
    const newBlog = {
      title: 'blog without likes',
      author: 'Matti Luukkainen',
      url: 'http://example.com',
    }

    const response = await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(201)

    assert.strictEqual(response.body.likes, 0)
  })

  // 4.12
  test('fails with status code 400 if title is missing', async () => {
    const newBlog = { author: 'Matti Luukkainen', url: 'http://example.com', likes: 5 }

    await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(400)

    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
  })

  test('fails with status code 400 if url is missing', async () => {
    const newBlog = { title: 'blog without url', author: 'Matti Luukkainen', likes: 5 }

    await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(400)

    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
  })
})

describe('deletion of a blog', () => {
  // 4.13 / 4.21
  test('succeeds with status code 204 for the creator', async () => {
    const blogsAtStart = await helper.blogsInDb()
    const blogToDelete = blogsAtStart[0]

    await api
      .delete(`/api/blogs/${blogToDelete.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(204)

    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length - 1)

    const titles = blogsAtEnd.map((blog) => blog.title)
    assert.ok(!titles.includes(blogToDelete.title))
  })

  // 4.21
  test('fails with status code 401 for another user', async () => {
    await api
      .post('/api/users')
      .send({ username: 'other', name: 'Other User', password: 'sekret' })
      .expect(201)
    const otherToken = await loginAs('other', 'sekret')

    const blogsAtStart = await helper.blogsInDb()
    const blogToDelete = blogsAtStart[0]

    await api
      .delete(`/api/blogs/${blogToDelete.id}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .expect(401)

    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
  })

  test('fails with status code 401 without a token', async () => {
    const blogsAtStart = await helper.blogsInDb()
    await api.delete(`/api/blogs/${blogsAtStart[0].id}`).expect(401)
  })
})

describe('updating a blog', () => {
  // 4.14
  test('succeeds and returns the updated blog', async () => {
    const blogsAtStart = await helper.blogsInDb()
    const blogToUpdate = blogsAtStart[0]

    const response = await api
      .put(`/api/blogs/${blogToUpdate.id}`)
      .send({ ...blogToUpdate, likes: blogToUpdate.likes + 1 })
      .expect(200)

    assert.strictEqual(response.body.likes, blogToUpdate.likes + 1)
    assert.strictEqual(response.body.title, blogToUpdate.title)
  })
})

after(async () => {
  await mongoose.connection.close()
})
