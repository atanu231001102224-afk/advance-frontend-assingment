import { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import './Assignment9.css'

const BLOGS_API = 'http://localhost:3001/blogs'
const EMPTY_FORM = { title: '', author: '', contentType: 'text', content: '', mediaUrl: '' }

function wordCount(value) {
  return value.trim() ? value.trim().split(/\s+/).length : 0
}

function formatDate(value) {
  if (!value) return 'Just now'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Recently' : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}

function apiError(error, action) {
  if (!error.response) return `Could not ${action}: JSON Server is not responding. Start it at http://localhost:3001 and try again.`
  return `Could not ${action}. The blog server returned ${error.response.status}. Please try again.`
}

function ContentPreview({ blog, compact = false }) {
  return (
    <div className={`a9-content-preview${compact ? ' a9-content-compact' : ''}`}>
      {blog.content && <p>{blog.content}</p>}
      {blog.contentType === 'image' && blog.mediaUrl && (
        <img src={blog.mediaUrl} alt={blog.title ? `Image for ${blog.title}` : 'Blog post image'} loading="lazy" />
      )}
      {blog.contentType === 'video' && blog.mediaUrl && (
        <video controls preload="metadata" aria-label={blog.title ? `Video for ${blog.title}` : 'Blog post video'}>
          <source src={blog.mediaUrl} />
          Your browser does not support embedded video.
        </video>
      )}
    </div>
  )
}

export default function Assignment9({ onBack }) {
  const [blogs, setBlogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [query, setQuery] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [viewingBlog, setViewingBlog] = useState(null)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [form, setForm] = useState(EMPTY_FORM)
  const words = wordCount(form.content)

  async function loadBlogs() {
    setLoading(true)
    setError('')
    try {
      const response = await axios.get(BLOGS_API)
      setBlogs(Array.isArray(response.data) ? response.data : [])
    } catch (requestError) {
      setError(apiError(requestError, 'load blogs'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadBlogs()
  }, [])

  useEffect(() => {
    if (!viewingBlog) return undefined
    function closeOnEscape(event) {
      if (event.key === 'Escape') setViewingBlog(null)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [viewingBlog])

  const visibleBlogs = useMemo(() => {
    const search = query.trim().toLowerCase()
    return blogs
      .filter((blog) => !search || `${blog.title || ''} ${blog.author || ''} ${blog.content || ''}`.toLowerCase().includes(search))
      .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0))
  }, [blogs, query])

  function startCreate() {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setFormError('')
    setNotice('')
    setFormOpen(true)
  }

  function startEdit(blog) {
    setViewingBlog(null)
    setEditingId(blog.id)
    setForm({
      title: blog.title || '',
      author: blog.author || '',
      contentType: blog.contentType || 'text',
      content: blog.content || '',
      mediaUrl: blog.mediaUrl || '',
    })
    setFormError('')
    setNotice('')
    setFormOpen(true)
  }

  function closeForm() {
    if (saving) return
    setFormOpen(false)
    setFormError('')
  }

  async function saveBlog(event) {
    event.preventDefault()
    if (words > 1000) {
      setFormError('Please keep the post under 1,000 words.')
      return
    }
    if (form.contentType !== 'text' && !form.mediaUrl.trim()) {
      setFormError(`Add a ${form.contentType} URL to publish this post.`)
      return
    }
    setSaving(true)
    setFormError('')
    setNotice('')
    const timestamp = new Date().toISOString()
    const payload = {
      title: form.title.trim(),
      author: form.author.trim() || 'Studyspace writer',
      contentType: form.contentType,
      content: form.content.trim(),
      mediaUrl: form.contentType === 'text' ? '' : form.mediaUrl.trim(),
      ...(editingId == null ? { createdAt: timestamp } : {}),
      updatedAt: timestamp,
    }
    try {
      if (editingId == null) {
        const response = await axios.post(BLOGS_API, payload)
        setBlogs((current) => [response.data, ...current])
        setNotice('Your post has been published.')
      } else {
        const response = await axios.put(`${BLOGS_API}/${encodeURIComponent(editingId)}`, payload)
        setBlogs((current) => current.map((blog) => String(blog.id) === String(editingId) ? response.data : blog))
        setNotice('Your changes have been saved.')
      }
      setFormOpen(false)
      setForm(EMPTY_FORM)
      setEditingId(null)
    } catch (requestError) {
      setFormError(apiError(requestError, editingId == null ? 'publish your post' : 'save your changes'))
    } finally {
      setSaving(false)
    }
  }

  async function deleteBlog(blog) {
    if (!window.confirm(`Delete “${blog.title}”? This cannot be undone.`)) return
    setError('')
    setNotice('')
    try {
      await axios.delete(`${BLOGS_API}/${encodeURIComponent(blog.id)}`)
      setBlogs((current) => current.filter((item) => String(item.id) !== String(blog.id)))
      if (String(viewingBlog?.id) === String(blog.id)) setViewingBlog(null)
      setNotice('The post was deleted.')
    } catch (requestError) {
      setError(apiError(requestError, 'delete this post'))
    }
  }

  return (
    <main className="a9-workspace">
      <header className="a9-topbar">
        <div className="a9-breadcrumb">Workspace <span>/</span> Assignments <span>/</span> Assignment 09</div>
        <span className="a9-top-tag">STUDYSPACE WORKSPACE</span>
      </header>
      <div className="a9-content">
        {onBack && <button className="a9-back" type="button" onClick={onBack}>← Back to assignments</button>}
        <section className="a9-hero">
          <div>
            <div className="a9-eyebrow"><span /> ASSIGNMENT 09 · YOUR WRITING SPACE</div>
            <h1>Good ideas deserve<br />a place to <em>land.</em></h1>
            <p>Write, collect, and share the stories you want to remember.</p>
          </div>
          <div className="a9-hero-art" aria-hidden="true"><span className="a9-paper"><i /><i /><i /><b>✳</b></span><span className="a9-art-dot" /></div>
        </section>

        <section className="a9-toolbar" aria-label="Blog collection tools">
          <div className="a9-collection-title"><span className="a9-collection-icon" aria-hidden="true">▤</span><div><small>YOUR COLLECTION</small><h2>Blog posts <span>{blogs.length}</span></h2></div></div>
          <label className="a9-search"><span aria-hidden="true">⌕</span><input type="search" aria-label="Search blog posts" placeholder="Search posts..." value={query} onChange={(event) => setQuery(event.target.value)} /></label>
          <button type="button" className="a9-create-button" onClick={startCreate}><span aria-hidden="true">＋</span> Write a post</button>
        </section>

        {notice && <p className="a9-notice" role="status"><span aria-hidden="true">✓</span>{notice}<button type="button" onClick={() => setNotice('')} aria-label="Dismiss message">×</button></p>}
        {error && <div className="a9-error" role="alert"><span aria-hidden="true">!</span><p>{error}</p><button type="button" onClick={loadBlogs} disabled={loading}>Try again</button></div>}

        {loading ? (
          <div className="a9-state-card" role="status"><span className="a9-spinner" aria-hidden="true" /><strong>Gathering your stories...</strong><p>Connecting to your blog collection.</p></div>
        ) : !error && visibleBlogs.length === 0 ? (
          <div className="a9-state-card a9-empty"><span aria-hidden="true">✳</span><strong>{query ? 'No matching posts' : 'A blank page, full of possibility.'}</strong><p>{query ? 'Try another search, or clear the search field.' : 'Your blog collection is ready for its first story.'}</p>{!query && <button type="button" className="a9-create-button" onClick={startCreate}>Write your first post <span aria-hidden="true">↗</span></button>}</div>
        ) : !error && (
          <>
            <div className="a9-results-heading"><h2>All stories</h2><span>{visibleBlogs.length} {visibleBlogs.length === 1 ? 'post' : 'posts'}</span></div>
            <section className="a9-blog-grid" aria-label="Blog posts">
              {visibleBlogs.map((blog, index) => (
                <article className="a9-blog-card" key={blog.id ?? `${blog.title}-${index}`}>
                  <div className={`a9-card-cover a9-cover-${blog.contentType === 'image' ? 'image' : blog.contentType === 'video' ? 'video' : 'text'}`}>
                    {blog.contentType === 'image' && blog.mediaUrl ? <img src={blog.mediaUrl} alt="" loading="lazy" /> : <span aria-hidden="true">{blog.contentType === 'video' ? '▷' : '✳'}</span>}
                    <span className="a9-type-pill">{blog.contentType === 'image' ? 'IMAGE' : blog.contentType === 'video' ? 'VIDEO' : 'STORY'}</span>
                  </div>
                  <div className="a9-card-body">
                    <div className="a9-card-meta"><span>{blog.author || 'Studyspace writer'}</span><span aria-hidden="true">·</span><time dateTime={blog.updatedAt || blog.createdAt}>{formatDate(blog.updatedAt || blog.createdAt)}</time></div>
                    <h3>{blog.title || 'Untitled post'}</h3>
                    <div className="a9-card-excerpt"><ContentPreview blog={blog} compact /></div>
                    <div className="a9-card-actions">
                      <button type="button" className="a9-view-button" onClick={() => setViewingBlog(blog)}>Read post <span aria-hidden="true">↗</span></button>
                      <button type="button" className="a9-icon-button" onClick={() => startEdit(blog)} aria-label={`Edit ${blog.title || 'untitled post'}`}>✎</button>
                      <button type="button" className="a9-icon-button a9-danger-button" onClick={() => deleteBlog(blog)} aria-label={`Delete ${blog.title || 'untitled post'}`}>⌫</button>
                    </div>
                  </div>
                </article>
              ))}
            </section>
          </>
        )}
        <footer className="a9-footer"><span>STUDYSPACE · ASSIGNMENT 09</span><span>Make room for ideas <b>✳</b></span></footer>
      </div>

      {formOpen && (
        <div className="a9-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) closeForm() }}>
          <section className="a9-modal" role="dialog" aria-modal="true" aria-labelledby="a9-form-title">
            <div className="a9-modal-heading"><div><small>{editingId == null ? 'NEW STORY' : 'EDIT STORY'}</small><h2 id="a9-form-title">{editingId == null ? 'Write a post' : 'Refine your post'}</h2></div><button type="button" className="a9-modal-close" onClick={closeForm} aria-label="Close editor" disabled={saving}>×</button></div>
            <form className="a9-blog-form" onSubmit={saveBlog}>
              <label>Post title<input required maxLength="120" placeholder="Give your story a title" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} /></label>
              <label>Byline <span className="a9-optional">(optional)</span><input maxLength="60" placeholder="Your name" value={form.author} onChange={(event) => setForm({ ...form, author: event.target.value })} /></label>
              <label>Content type<select value={form.contentType} onChange={(event) => setForm({ ...form, contentType: event.target.value })}><option value="text">Text story</option><option value="image">Image story</option><option value="video">Video story</option></select></label>
              <label>Your story <span className={`a9-word-count${words > 1000 ? ' a9-over-limit' : ''}`}>{words} / 1,000 words</span><textarea required={form.contentType === 'text'} rows="7" placeholder="What would you like to share?" value={form.content} onChange={(event) => setForm({ ...form, content: event.target.value })} aria-describedby="a9-word-help" /></label>
              <span id="a9-word-help" className="a9-help-text">Keep your post to 1,000 words or fewer.</span>
              {form.contentType !== 'text' && <label>{form.contentType === 'image' ? 'Image URL' : 'Video URL'}<input type="url" required placeholder={form.contentType === 'image' ? 'https://example.com/image.jpg' : 'https://example.com/video.mp4'} value={form.mediaUrl} onChange={(event) => setForm({ ...form, mediaUrl: event.target.value })} /><span className="a9-help-text">Use a direct public URL to the {form.contentType} file.</span></label>}
              {formError && <p className="a9-form-error" role="alert">{formError}</p>}
              <div className="a9-form-actions"><button type="button" className="a9-cancel-button" onClick={closeForm} disabled={saving}>Cancel</button><button type="submit" className="a9-create-button" disabled={saving || words > 1000}>{saving ? 'Saving...' : editingId == null ? 'Publish post' : 'Save changes'}{!saving && <span aria-hidden="true">↗</span>}</button></div>
            </form>
          </section>
        </div>
      )}

      {viewingBlog && (
        <div className="a9-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setViewingBlog(null) }}>
          <article className="a9-modal a9-reader" role="dialog" aria-modal="true" aria-labelledby="a9-reader-title">
            <div className="a9-reader-top"><span className="a9-reader-label">{viewingBlog.contentType === 'image' ? 'IMAGE STORY' : viewingBlog.contentType === 'video' ? 'VIDEO STORY' : 'A STUDYSPACE STORY'}</span><button type="button" className="a9-modal-close" onClick={() => setViewingBlog(null)} aria-label="Close post">×</button></div>
            <h2 id="a9-reader-title">{viewingBlog.title || 'Untitled post'}</h2>
            <div className="a9-reader-byline"><span>{viewingBlog.author || 'Studyspace writer'}</span><span>·</span><time dateTime={viewingBlog.updatedAt || viewingBlog.createdAt}>{formatDate(viewingBlog.updatedAt || viewingBlog.createdAt)}</time></div>
            <div className="a9-reader-content"><ContentPreview blog={viewingBlog} /></div>
            <div className="a9-reader-actions"><button type="button" className="a9-cancel-button" onClick={() => setViewingBlog(null)}>Close</button><button type="button" className="a9-create-button" onClick={() => startEdit(viewingBlog)}>Edit post <span aria-hidden="true">✎</span></button></div>
          </article>
        </div>
      )}
    </main>
  )
}
