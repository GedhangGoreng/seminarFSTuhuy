import { delay, getTable, nextId, setTable } from './storage';

function hydratePaper(paper, registrations, users, events) {
  const reg = registrations.find((r) => r.id === paper.registration_id) || null;
  const user = reg ? users.find((u) => u.id === reg.user_id) || null : null;
  const event = reg ? events.find((e) => e.id === reg.event_id) || null : null;
  return {
    ...paper,
    registration: reg,
    author: user ? (({ password, ...rest }) => rest)(user) : null,
    event,
  };
}

export async function getPapers(filters = {}) {
  await delay(70);
  const papers = getTable('papers');
  const registrations = getTable('registrations');
  const users = getTable('users');
  const events = getTable('events');

  let result = papers.map((p) => hydratePaper(p, registrations, users, events));

  if (filters.status && filters.status !== 'all') {
    result = result.filter((p) => p.status === filters.status);
  }
  if (filters.event_id && filters.event_id !== 'all') {
    result = result.filter((p) => p.event?.id === Number(filters.event_id));
  }
  if (filters.search) {
    const q = filters.search.trim().toLowerCase();
    result = result.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.keywords.toLowerCase().includes(q) ||
        p.author?.name.toLowerCase().includes(q)
    );
  }

  result.sort((a, b) => b.uploaded_at.localeCompare(a.uploaded_at));
  return result;
}

export async function getPapersByUser(userId) {
  await delay(60);
  const all = await getPapers();
  return all.filter((p) => p.registration?.user_id === Number(userId));
}

export async function submitPaper(data) {
  await delay();
  const papers = getTable('papers');
  const existing = papers.find((p) => p.registration_id === Number(data.registration_id));
  if (existing) {
    throw new Error('PAPER_ALREADY_EXISTS');
  }

  const item = {
    id: nextId(papers),
    registration_id: Number(data.registration_id),
    title: data.title.trim(),
    abstract: data.abstract.trim(),
    keywords: data.keywords.trim(),
    file_name: data.file_name,
    file_data: data.file_data,
    status: 'submitted',
    uploaded_at: new Date().toISOString(),
  };

  papers.push(item);
  setTable('papers', papers);
  return item;
}

export async function updatePaper(id, data) {
  await delay();
  const papers = getTable('papers');
  const idx = papers.findIndex((p) => p.id === Number(id));
  if (idx === -1) throw new Error('PAPER_NOT_FOUND');
  if (papers[idx].status === 'accepted') {
    throw new Error('PAPER_LOCKED');
  }

  papers[idx] = {
    ...papers[idx],
    title: data.title.trim(),
    abstract: data.abstract.trim(),
    keywords: data.keywords.trim(),
    file_name: data.file_name || papers[idx].file_name,
    file_data: data.file_data || papers[idx].file_data,
    status: 'submitted',
    uploaded_at: new Date().toISOString(),
  };
  setTable('papers', papers);
  return papers[idx];
}

export async function deletePaper(id) {
  await delay();
  const papers = getTable('papers');
  const target = papers.find((p) => p.id === Number(id));
  if (!target) throw new Error('PAPER_NOT_FOUND');
  if (target.status === 'accepted') {
    throw new Error('PAPER_LOCKED');
  }
  setTable('papers', papers.filter((p) => p.id !== Number(id)));
  return true;
}

export async function updatePaperStatus(id, status) {
  await delay();
  const papers = getTable('papers');
  const registrations = getTable('registrations');
  const idx = papers.findIndex((p) => p.id === Number(id));
  if (idx === -1) throw new Error('PAPER_NOT_FOUND');

  papers[idx] = { ...papers[idx], status };
  setTable('papers', papers);

  const reg = registrations.find((r) => r.id === papers[idx].registration_id);
  if (reg) {
    const notifications = getTable('notifications');
    const labels = {
      accepted: 'Diterima',
      revision: 'Perlu Revisi',
      rejected: 'Ditolak',
      submitted: 'Menunggu Review',
    };
    notifications.unshift({
      id: nextId(notifications),
      user_id: reg.user_id,
      title: `Status Makalah: ${labels[status] || status}`,
      message: `Makalah "${papers[idx].title}" telah ditinjau panitia dengan status: ${labels[status] || status}.`,
      is_read: false,
      created_at: new Date().toISOString(),
    });
    setTable('notifications', notifications);
  }

  return papers[idx];
}
