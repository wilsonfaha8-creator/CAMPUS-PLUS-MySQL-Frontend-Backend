//pagination simple : ?page=2&mimite=20 (50 par defaut, 100 maxium)
export function getPageArgs(query, defaultLimit  =50, maxLImit = 100) {
    const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
    const take = Math.min(maxLImit, Math.max(1, Number.parseInt(query.limit, 10) || defaultLimit));
    return { skip: (page - 1) * take, take };
}