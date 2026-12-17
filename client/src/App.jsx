import React, { useEffect, useMemo, useState } from 'react';
import { api } from './api.js';
import { filterApplications, formatDate, isOverdue, STATUSES } from './utils.js';

const emptyForm = {
  company: '',
  role: '',
  status: 'Wishlist',
  location: '',
  jobUrl: '',
  nextStep: '',
  dueDate: '',
  notes: '',
};

function Icon({ name, size = 20 }) {
  const paths = {
    plus: <path d="M12 5v14M5 12h14" />,
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m16 16 4 4" />
      </>
    ),
    arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
    external: (
      <path d="M14 4h6v6m0-6-9 9M20 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h5" />
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M7 3v4m10-4v4M3 10h18" />
      </>
    ),
    close: <path d="M5 5l14 14M19 5 5 19" />,
    edit: (
      <>
        <path d="m4 20 4.5-1 11-11a2.1 2.1 0 0 0-3-3l-11 11L4 20Z" />
        <path d="m15 6 3 3" />
      </>
    ),
    trash: (
      <>
        <path d="M4 7h16M9 7V4h6v3m-9 0 1 13h10l1-13M10 11v6m4-6v6" />
      </>
    ),
    briefcase: (
      <>
        <rect x="3" y="7" width="18" height="14" rx="2" />
        <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18" />
      </>
    ),
    sparkle: (
      <>
        <path d="m12 2 2.1 6.9L21 11l-6.9 2.1L12 20l-2.1-6.9L3 11l6.9-2.1L12 2Z" />
      </>
    ),
    check: <path d="m4 12 5 5L20 6" />,
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

function ApplicationModal({ application, onClose, onSave }) {
  const [form, setForm] = useState(
    application
      ? Object.fromEntries(Object.keys(emptyForm).map((key) => [key, application[key] || '']))
      : emptyForm,
  );
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !busy) onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [busy, onClose]);

  function change(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: undefined }));
  }

  async function submit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!form.company.trim()) nextErrors.company = 'Company is required.';
    if (!form.role.trim()) nextErrors.role = 'Role is required.';
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      await onSave(form);
    } catch (error) {
      setErrors(error.details || {});
      setMessage(error.message);
      setBusy(false);
    }
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onClose();
      }}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-head">
          <div>
            <span className="eyebrow">YOUR PIPELINE</span>
            <h2 id="modal-title">{application ? 'Edit application' : 'Add an application'}</h2>
          </div>
          <button
            className="icon-button"
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Close form"
          >
            <Icon name="close" />
          </button>
        </div>
        <form onSubmit={submit} noValidate>
          <div className="form-grid">
            <label>
              Company <span>*</span>
              <input
                autoFocus
                name="company"
                value={form.company}
                onChange={change}
                maxLength="80"
                placeholder="e.g. Linear"
                aria-invalid={!!errors.company}
              />
              {errors.company && <small className="field-error">{errors.company}</small>}
            </label>
            <label>
              Role <span>*</span>
              <input
                name="role"
                value={form.role}
                onChange={change}
                maxLength="100"
                placeholder="e.g. Frontend Engineer"
                aria-invalid={!!errors.role}
              />
              {errors.role && <small className="field-error">{errors.role}</small>}
            </label>
            <label>
              Status
              <select name="status" value={form.status} onChange={change}>
                {STATUSES.map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
              {errors.status && <small className="field-error">{errors.status}</small>}
            </label>
            <label>
              Location
              <input
                name="location"
                value={form.location}
                onChange={change}
                maxLength="100"
                placeholder="Remote, New York..."
              />
              {errors.location && <small className="field-error">{errors.location}</small>}
            </label>
            <label className="wide">
              Job posting URL
              <input
                name="jobUrl"
                type="url"
                value={form.jobUrl}
                onChange={change}
                maxLength="500"
                placeholder="https://..."
                aria-invalid={!!errors.jobUrl}
              />
              {errors.jobUrl && <small className="field-error">{errors.jobUrl}</small>}
            </label>
            <label>
              Next step
              <input
                name="nextStep"
                value={form.nextStep}
                onChange={change}
                maxLength="160"
                placeholder="Follow up with recruiter"
              />
              {errors.nextStep && <small className="field-error">{errors.nextStep}</small>}
            </label>
            <label>
              Follow-up date
              <input
                name="dueDate"
                type="date"
                value={form.dueDate}
                onChange={change}
                aria-invalid={!!errors.dueDate}
              />
              {errors.dueDate && <small className="field-error">{errors.dueDate}</small>}
            </label>
            <label className="wide">
              Notes
              <textarea
                name="notes"
                rows="3"
                value={form.notes}
                onChange={change}
                maxLength="1000"
                placeholder="People you spoke to, interview details, ideas..."
              />
              {errors.notes && <small className="field-error">{errors.notes}</small>}
            </label>
          </div>
          {message && (
            <p role="alert" className="form-message">
              {message}
            </p>
          )}
          <div className="modal-actions">
            <button className="button secondary" type="button" onClick={onClose} disabled={busy}>
              Cancel
            </button>
            <button className="button primary" type="submit" disabled={busy}>
              {busy ? 'Saving…' : application ? 'Save changes' : 'Add application'}{' '}
              <Icon name="arrow" size={17} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ApplicationCard({ application, onEdit, onDelete, onStatusChange }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function changeStatus(event) {
    setBusy(true);
    setError('');
    try {
      await onStatusChange(application, event.target.value);
    } catch (problem) {
      setError(problem.message);
    } finally {
      setBusy(false);
    }
  }
  const due =
    application.dueDate && application.status !== 'Offer' && application.status !== 'Rejected';
  return (
    <article className="application-card">
      <div className="card-top">
        <div className="company-mark" aria-hidden="true">
          {application.company.trim().charAt(0).toUpperCase()}
        </div>
        <div className="card-title">
          <h3>{application.role}</h3>
          <p>
            {application.company}
            {application.location ? (
              <>
                <span className="dot">·</span>
                {application.location}
              </>
            ) : null}
          </p>
        </div>
        <div className="card-actions">
          <button
            className="icon-button"
            type="button"
            onClick={() => onEdit(application)}
            aria-label={`Edit ${application.company} application`}
          >
            <Icon name="edit" size={18} />
          </button>
          <button
            className="icon-button"
            type="button"
            onClick={() => onDelete(application)}
            aria-label={`Delete ${application.company} application`}
          >
            <Icon name="trash" size={18} />
          </button>
        </div>
      </div>
      <div className="card-middle">
        <label className={`status-pill status-${application.status.toLowerCase()}`}>
          <span className="visually-hidden">Status for {application.company}</span>
          <select value={application.status} onChange={changeStatus} disabled={busy}>
            {STATUSES.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
        </label>
        {due && (
          <span className={`due-label ${isOverdue(application.dueDate) ? 'overdue' : ''}`}>
            <Icon name="calendar" size={15} />
            {isOverdue(application.dueDate) ? 'Overdue · ' : ''}
            {formatDate(application.dueDate)}
          </span>
        )}
      </div>
      {application.nextStep && (
        <div className="next-step">
          <span>UP NEXT</span>
          <p>{application.nextStep}</p>
        </div>
      )}
      {application.notes && <p className="card-notes">{application.notes}</p>}
      {application.jobUrl && (
        <a className="job-link" href={application.jobUrl} target="_blank" rel="noopener noreferrer">
          View job posting <Icon name="external" size={15} />
        </a>
      )}
      {error && (
        <p role="alert" className="card-error">
          {error}
        </p>
      )}
    </article>
  );
}

export default function App() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [status, setStatus] = useState('All');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  async function load() {
    setLoading(true);
    setError('');
    try {
      setApplications(await api.list());
    } catch (problem) {
      setError(problem.message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    load();
  }, []);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const filtered = useMemo(
    () => filterApplications(applications, status, search),
    [applications, status, search],
  );
  const counts = Object.fromEntries(
    STATUSES.map((item) => [
      item,
      applications.filter((application) => application.status === item).length,
    ]),
  );
  const active = counts.Applied + counts.Interview;

  async function save(form) {
    const result = editing ? await api.update(editing._id, form) : await api.create(form);
    setApplications((previous) =>
      editing
        ? previous.map((item) => (item._id === result._id ? result : item))
        : [result, ...previous],
    );
    setShowForm(false);
    setEditing(null);
    setToast(editing ? 'Application updated' : 'Application added');
  }
  async function updateStatus(application, nextStatus) {
    const updated = await api.update(application._id, { status: nextStatus });
    setApplications((previous) =>
      previous.map((item) => (item._id === updated._id ? updated : item)),
    );
    setToast('Status updated');
  }
  async function remove() {
    if (!deleting) return;
    setDeleteBusy(true);
    setError('');
    try {
      await api.remove(deleting._id);
      setApplications((previous) => previous.filter((item) => item._id !== deleting._id));
      setDeleting(null);
      setToast('Application deleted');
    } catch (problem) {
      setError(problem.message);
      setDeleting(null);
    } finally {
      setDeleteBusy(false);
    }
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="#top" aria-label="Tracklet home">
            <span className="brand-symbol">
              <span />
            </span>
            <span>
              tracklet<span className="brand-period">.</span>
            </span>
          </a>
          <div className="header-right">
            <span className="header-caption">A clearer way to job hunt</span>
            <button
              className="button primary header-add"
              onClick={() => {
                setEditing(null);
                setShowForm(true);
              }}
            >
              <Icon name="plus" size={18} /> Add application
            </button>
          </div>
        </div>
      </header>
      <main id="top" className="main-content">
        <section className="hero">
          <div>
            <div className="eyebrow">
              <span className="eyebrow-line" /> YOUR CAREER WORKSPACE
            </div>
            <h1>
              Every opportunity.
              <br />
              <em>One clear view.</em>
            </h1>
            <p>
              Stay on top of applications, conversations, and what comes next. Your next move starts
              here.
            </p>
            <button
              className="button primary hero-add"
              onClick={() => {
                setEditing(null);
                setShowForm(true);
              }}
            >
              <Icon name="plus" size={18} /> Add an application <Icon name="arrow" size={17} />
            </button>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="art-orbit orbit-one" />
            <div className="art-orbit orbit-two" />
            <div className="art-panel panel-back">
              <span className="art-line short" />
              <span className="art-line" />
              <span className="art-line mid" />
            </div>
            <div className="art-panel panel-front">
              <span className="art-icon">
                <Icon name="briefcase" size={22} />
              </span>
              <span className="art-line mid" />
              <span className="art-line short" />
              <span className="art-check">
                <Icon name="check" size={17} />
              </span>
            </div>
            <div className="art-sparkle">
              <Icon name="sparkle" size={27} />
            </div>
          </div>
        </section>
        <section className="overview" aria-labelledby="overview-title">
          <div className="section-heading">
            <div>
              <span className="eyebrow">AT A GLANCE</span>
              <h2 id="overview-title">Your pipeline</h2>
            </div>
            <p>A little clarity goes a long way.</p>
          </div>
          <div className="stat-grid">
            <div className="stat-card total">
              <div className="stat-icon">↗</div>
              <span>Total applications</span>
              <strong>{applications.length}</strong>
              <small>Every step counts</small>
            </div>
            <div className="stat-card">
              <div className="stat-icon lavender">◉</div>
              <span>In progress</span>
              <strong>{active}</strong>
              <small>Applied + interviewing</small>
            </div>
            <div className="stat-card">
              <div className="stat-icon peach">✦</div>
              <span>Interviews</span>
              <strong>{counts.Interview}</strong>
              <small>Conversations underway</small>
            </div>
            <div className="stat-card">
              <div className="stat-icon mint">✓</div>
              <span>Offers</span>
              <strong>{counts.Offer}</strong>
              <small>Worth celebrating</small>
            </div>
          </div>
        </section>
        <section className="applications" aria-labelledby="applications-title">
          <div className="section-heading application-heading">
            <div>
              <span className="eyebrow">KEEP MOVING FORWARD</span>
              <h2 id="applications-title">
                Applications <span className="heading-count">{applications.length}</span>
              </h2>
            </div>
            <button
              className="button outline"
              onClick={() => {
                setEditing(null);
                setShowForm(true);
              }}
            >
              <Icon name="plus" size={17} /> Add new
            </button>
          </div>
          <div className="toolbar">
            <div className="tabs" role="group" aria-label="Filter applications by status">
              {['All', ...STATUSES].map((item) => (
                <button
                  key={item}
                  type="button"
                  className={status === item ? 'active' : ''}
                  onClick={() => setStatus(item)}
                >
                  {item}
                  {item === 'All' && <span>{applications.length}</span>}
                </button>
              ))}
            </div>
            <label className="search-box">
              <Icon name="search" size={18} />
              <span className="visually-hidden">Search applications</span>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search company or role"
              />
            </label>
          </div>
          {error && (
            <div className="error-banner" role="alert">
              {error} <button onClick={load}>Try again</button>
            </div>
          )}
          {loading ? (
            <div className="empty-state">
              <div className="empty-icon">
                <Icon name="briefcase" size={26} />
              </div>
              <h3>Loading your applications…</h3>
            </div>
          ) : filtered.length ? (
            <div className="card-grid">
              {filtered.map((application) => (
                <ApplicationCard
                  key={application._id}
                  application={application}
                  onEdit={(item) => {
                    setEditing(item);
                    setShowForm(true);
                  }}
                  onDelete={setDeleting}
                  onStatusChange={updateStatus}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">
                <Icon name={applications.length ? 'search' : 'briefcase'} size={27} />
              </div>
              <h3>
                {applications.length ? 'No applications found' : 'Your next chapter starts here'}
              </h3>
              <p>
                {applications.length
                  ? 'Try another search or status filter.'
                  : 'Add your first opportunity and keep every next step in sight.'}
              </p>
              {!applications.length && (
                <button
                  className="button primary"
                  onClick={() => {
                    setEditing(null);
                    setShowForm(true);
                  }}
                >
                  <Icon name="plus" size={17} /> Add your first application
                </button>
              )}
            </div>
          )}
        </section>
      </main>
      <footer className="site-footer">
        <span>
          tracklet<span className="brand-period">.</span>
        </span>
        <p>A little more organized. A lot more possible.</p>
      </footer>
      {showForm && (
        <ApplicationModal
          application={editing}
          onClose={() => {
            setShowForm(false);
            setEditing(null);
          }}
          onSave={save}
        />
      )}
      {deleting && (
        <div className="modal-backdrop">
          <div
            className="confirm-modal"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-title"
            aria-describedby="delete-description"
          >
            <div className="confirm-icon">
              <Icon name="trash" />
            </div>
            <h2 id="delete-title">Delete this application?</h2>
            <p id="delete-description">
              The application for <strong>{deleting.role}</strong> at{' '}
              <strong>{deleting.company}</strong> will be removed permanently.
            </p>
            <div className="modal-actions">
              <button
                className="button secondary"
                onClick={() => setDeleting(null)}
                disabled={deleteBusy}
              >
                Keep it
              </button>
              <button className="button danger" onClick={remove} disabled={deleteBusy}>
                {deleteBusy ? 'Deleting…' : 'Delete application'}
              </button>
            </div>
          </div>
        </div>
      )}
      {toast && (
        <div className="toast" role="status">
          <Icon name="check" size={18} />
          {toast}
        </div>
      )}
    </div>
  );
}
