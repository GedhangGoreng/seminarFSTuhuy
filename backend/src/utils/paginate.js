export function parsePagination(query = {}, defaultLimit = 10, maxLimit = 1000) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const rawLimit = parseInt(query.limit, 10);
  const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, maxLimit) : defaultLimit;
  const offset = (page - 1) * limit;
  return { page, limit, offset };
}

export function buildMeta(page, limit, total) {
  const totalNum = Number(total) || 0;
  return {
    page,
    limit,
    total: totalNum,
    totalPages: Math.max(1, Math.ceil(totalNum / limit)),
  };
}
