import { useEffect, useState } from 'react';
import { IconPen } from '../common/Icons';
import { api } from '../../services/api';
import UploadField from '../common/UploadField';

const EMPTY = {
  title: '', excerpt: '', content: '', category: '', tags: '', coverImage: '',
};

const NEW_TOPIC = '__new__';

export default function BlogEditorForm({ initial, onSubmit, submitLabel = 'Save', busy, serverError }) {
  const [form, setForm] = useState(EMPTY);
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});

  const [newTopic, setNewTopic] = useState('');

  useEffect(function () {
    api
      .get('/categories')
      .then(function (r) {
        setCategories(r.data);
      })
      .catch(function () {
        // Ignore, the dropdown will just be empty.
      });
  }, []);

  useEffect(function () {
    if (initial) {
      setForm({
        title: initial.title || '',
        excerpt: initial.excerpt || '',
        content: initial.content || '',
        category: initial.category?._id || initial.category || '',
        tags: (initial.tags || []).join(', '),
        coverImage: initial.coverImage || '',
      });
      setNewTopic('');
    }
  }, [initial]);

  function validate() {
    let e = {};

    let title = form.title.trim();
    if (title.length < 5) {
      e.title = 'Title must be at least 5 characters.';
    }
    if (title.length > 150) {
      e.title = 'Title cannot exceed 150 characters.';
    }

    if (!form.excerpt.trim()) {
      e.excerpt = 'An excerpt is required.';
    }
    if (form.excerpt.length > 250) {
      e.excerpt = 'Excerpt cannot exceed 250 characters.';
    }

    if (!form.content.trim()) {
      e.content = 'Content is required.';
    }

    if (form.category === NEW_TOPIC) {
      let name = newTopic.trim();
      if (!name) {
        e.category = 'Type a name for the new category.';
      } else if (name.length > 40) {
        e.category = 'Category names cannot exceed 40 characters.';
      } else {
        let exists = false;
        for (let i = 0; i < categories.length; i++) {
          if (categories[i].name.toLowerCase() === name.toLowerCase()) {
            exists = true;
            break;
          }
        }
        if (exists) {
          e.category = `“${name}” already exists — pick it from the list.`;
        }
      }
    } else if (!form.category) {
      e.category = 'Pick a category or create one.';
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function buildPayload(status) {
    let payload = {
      title: form.title.trim(),
      excerpt: form.excerpt.trim(),
      content: form.content,
      tags: form.tags
        .split(',')
        .map(function (t) {
          return t.trim();
        })
        .filter(function (t) {
          return Boolean(t);
        }),
      coverImage: form.coverImage.trim() || undefined,
      status: status,
    };

    if (form.category === NEW_TOPIC) {
      payload.categoryName = newTopic.trim().replace(/\s+/g, ' ');
    } else {
      payload.category = form.category;
    }

    return payload;
  }

  function submit(status) {
    if (!validate()) return;
    onSubmit(buildPayload(status), status);
  }

  return (
    <div className="editor-layout">
      <div className="card card-body">
        {serverError && <div className="alert alert-error">{serverError}</div>}

        <div className="form-group">
          <label className="form-label" htmlFor="e-title">Title</label>
          <input id="e-title" className="form-input" placeholder="An attention-grabbing headline" maxLength={150}
            value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <div className="form-hint">{form.title.length}/150 characters</div>
          {errors.title && <div className="form-error">{errors.title}</div>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="e-excerpt">Excerpt</label>
          <textarea id="e-excerpt" className="form-textarea" style={{ minHeight: 70 }} maxLength={250}
            placeholder="One or two sentences that appear on cards and previews."
            value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} />
          <div className="form-hint">{form.excerpt.length}/250 characters</div>
          {errors.excerpt && <div className="form-error">{errors.excerpt}</div>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="e-content">Content</label>
          <textarea id="e-content" className="form-textarea" style={{ minHeight: 340, fontFamily: 'var(--font-sans)' }}
            placeholder={'Write your article…\n\nUse "## " at the start of a line for a section heading and "- " for list items.'}
            value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
          <div className="form-hint">{form.content.trim() ? form.content.trim().split(/\s+/).length : 0} words</div>
          {errors.content && <div className="form-error">{errors.content}</div>}
        </div>
      </div>

      <aside className="card card-body" style={{ position: 'sticky', top: 84 }}>
        <h3 style={{ fontSize: '1.05rem' }}>Publish settings</h3>

        <div className="form-group">
          <label className="form-label" htmlFor="e-category">Category</label>
          <select
            id="e-category"
            className="form-select"
            value={form.category}
            onChange={(e) => {
              setForm({ ...form, category: e.target.value });
              if (e.target.value !== NEW_TOPIC) setNewTopic('');
            }}
          >
            <option value="">Select a category…</option>
            {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            <option value={NEW_TOPIC}>New category…</option>
          </select>

          {form.category === NEW_TOPIC && (
            <div className="new-topic">
              <input
                id="e-category-name"
                className="form-input"
                placeholder="e.g. TypeScript"
                maxLength={40}
                value={newTopic}
                onChange={(e) => setNewTopic(e.target.value)}
                aria-label="New category name"
                autoFocus
              />
              <p className="form-hint">
                It will be created when you save and offered to other authors afterwards.
              </p>
            </div>
          )}

          {errors.category && <div className="form-error">{errors.category}</div>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="e-tags">Tags</label>
          <input id="e-tags" className="form-input" placeholder="react, hooks, beginner"
            value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} />
          <div className="form-hint">Comma separated, lowercase recommended.</div>
        </div>

        <UploadField
          label="Cover image"
          endpoint="/uploads/cover"
          field="cover"
          maxMB={5}
          value={form.coverImage}
          onChange={(url) => setForm((f) => ({ ...f, coverImage: url }))}
          hint="Uploaded images are stored on the server and served from /uploads."
        />

        <div className="flex gap-2 mt-4" style={{ flexDirection: 'column' }}>
          <button type="button" className="btn btn-primary btn-block" disabled={busy} onClick={() => submit('published')}>
            {busy ? 'Saving…' : (<><IconPen /> Publish</>)}
          </button>
          <button type="button" className="btn btn-outline btn-block" disabled={busy} onClick={() => submit('draft')}>
            Save as draft
          </button>
          <span className="small muted center">{submitLabel}</span>
        </div>
      </aside>
    </div>
  );
}
