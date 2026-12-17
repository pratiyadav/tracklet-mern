export const STATUSES = ['Wishlist', 'Applied', 'Interview', 'Offer', 'Rejected'];

export function formatDate(value) {
  if (!value) return '';
  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${value}T00:00:00Z`));
}

export function isOverdue(value) {
  if (!value) return false;
  const today = new Date();
  const localToday = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  return value < localToday;
}

export function filterApplications(applications, status, search) {
  const term = search.trim().toLocaleLowerCase();
  return applications.filter(
    (application) =>
      (status === 'All' || application.status === status) &&
      (!term || `${application.company} ${application.role}`.toLocaleLowerCase().includes(term)),
  );
}
