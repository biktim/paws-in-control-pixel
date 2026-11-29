// Sunucu yokken (örn. statik demo sayfası) ./demo-team.json varsa tüm kadroyu yükler.
import { useOffice } from './store.js';

export async function loadDemoTeam(fetchImpl = (u) => fetch(u)) {
  try {
    const r = await fetchImpl('./demo-team.json');
    if (!r.ok) return false;
    const j = await r.json();
    if (!Array.isArray(j.team) || !j.team.length) return false;
    const s = useOffice.getState();
    if (j.office) s.setOffice(j.office);
    s.setTeam(j.team, { replace: true });
    if (j.project) useOffice.setState({ project: j.project });
    if (j.severity) s.setServerSeverity(j.severity);
    return true;
  } catch { return false; }
}
