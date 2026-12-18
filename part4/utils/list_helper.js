// Helper functions for exercises 4.3-4.6. Pure functions, unit tested in
// tests/list_helper.test.js without a database.

const dummy = (blogs) => 1

const totalLikes = (blogs) =>
  blogs.reduce((sum, blog) => sum + (blog.likes || 0), 0)

const favouriteBlog = (blogs) => {
  if (blogs.length === 0) {
    return null
  }
  const favourite = blogs.reduce(
    (best, blog) => ((blog.likes || 0) > (best.likes || 0) ? blog : best),
    blogs[0]
  )
  return {
    title: favourite.title,
    author: favourite.author,
    likes: favourite.likes || 0,
  }
}

const countByAuthor = (blogs, valueOf) => {
  const totals = new Map()
  blogs.forEach((blog) => {
    totals.set(blog.author, (totals.get(blog.author) || 0) + valueOf(blog))
  })
  return totals
}

const topAuthor = (blogs, valueOf) => {
  if (blogs.length === 0) {
    return null
  }
  let best = null
  countByAuthor(blogs, valueOf).forEach((value, author) => {
    if (best === null || value > best.value) {
      best = { author, value }
    }
  })
  return best
}

const mostBlogs = (blogs) => {
  const top = topAuthor(blogs, () => 1)
  return top === null ? null : { author: top.author, blogs: top.value }
}

const mostLikes = (blogs) => {
  const top = topAuthor(blogs, (blog) => blog.likes || 0)
  return top === null ? null : { author: top.author, likes: top.value }
}

module.exports = { dummy, totalLikes, favouriteBlog, mostBlogs, mostLikes }
