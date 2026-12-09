import { generateSpeakerAvatar } from '../assets/svgPlaceholders';
import { delay, getTable, nextId, setTable } from './storage';

export async function getSpeakers(search = '') {
  await delay(70);
  const speakers = getTable('speakers');
  const eventSpeakers = getTable('event_speakers');
  const events = getTable('events');

  let result = speakers.map((sp) => {
    const assignments = eventSpeakers
      .filter((es) => es.speaker_id === sp.id)
      .map((es) => ({
        ...es,
        event: events.find((e) => e.id === es.event_id) || null,
      }))
      .filter((es) => es.event);

    return {
      ...sp,
      events: assignments,
    };
  });

  if (search.trim()) {
    const q = search.trim().toLowerCase();
    result = result.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.institution.toLowerCase().includes(q) ||
        s.position.toLowerCase().includes(q)
    );
  }

  return result;
}

export async function getSpeakerById(id) {
  const all = await getSpeakers();
  return all.find((s) => s.id === Number(id)) || null;
}

export async function createSpeaker(data) {
  await delay();
  const speakers = getTable('speakers');
  const item = {
    id: nextId(speakers),
    name: data.name.trim(),
    photo: data.photo || generateSpeakerAvatar(data.name, speakers.length),
    institution: data.institution.trim(),
    position: data.position.trim(),
    bio: data.bio.trim(),
  };
  speakers.push(item);
  setTable('speakers', speakers);
  return item;
}

export async function updateSpeaker(id, data) {
  await delay();
  const speakers = getTable('speakers');
  const idx = speakers.findIndex((s) => s.id === Number(id));
  if (idx === -1) throw new Error('SPEAKER_NOT_FOUND');
  speakers[idx] = {
    ...speakers[idx],
    name: data.name.trim(),
    photo: data.photo || speakers[idx].photo,
    institution: data.institution.trim(),
    position: data.position.trim(),
    bio: data.bio.trim(),
  };
  setTable('speakers', speakers);
  return speakers[idx];
}

export async function deleteSpeaker(id) {
  await delay();
  const numId = Number(id);
  setTable('speakers', getTable('speakers').filter((s) => s.id !== numId));
  setTable('event_speakers', getTable('event_speakers').filter((es) => es.speaker_id !== numId));
  return true;
}

export async function getEventSpeakers(eventId) {
  await delay(60);
  const speakers = getTable('speakers');
  return getTable('event_speakers')
    .filter((es) => es.event_id === Number(eventId))
    .map((es) => ({
      ...es,
      speaker: speakers.find((s) => s.id === es.speaker_id) || null,
    }))
    .filter((es) => es.speaker);
}

export async function assignSpeakerToEvent({ event_id, speaker_id, role }) {
  await delay();
  const eventSpeakers = getTable('event_speakers');
  const existingIdx = eventSpeakers.findIndex(
    (es) =>
      es.event_id === Number(event_id) &&
      es.speaker_id === Number(speaker_id) &&
      es.role === role
  );
  if (existingIdx !== -1) {
    throw new Error('SPEAKER_ALREADY_ASSIGNED');
  }
  const item = {
    id: nextId(eventSpeakers),
    event_id: Number(event_id),
    speaker_id: Number(speaker_id),
    role: role || 'narasumber',
  };
  eventSpeakers.push(item);
  setTable('event_speakers', eventSpeakers);
  return item;
}

export async function removeSpeakerFromEvent(assignmentId) {
  await delay();
  const eventSpeakers = getTable('event_speakers').filter(
    (es) => es.id !== Number(assignmentId)
  );
  setTable('event_speakers', eventSpeakers);
  return true;
}
