// The session's server-issued module/action map is the only authority used by
// the dashboard. Missing or malformed access fails closed.
export const permits=(session,module,action="read")=>Array.isArray(session?.access?.[module])&&session.access[module].includes(action);
export function roleLabel(session){
  const roles=Array.isArray(session?.roles)?session.roles:[];
  return ["Super Admin","Site Manager","Employee"].find(role=>roles.includes(role))||"role";
}
