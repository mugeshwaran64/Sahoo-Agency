import Shell from '@/components/admin/Shell';
import { requireAdmin } from '@/lib/admin-auth';
import { signOut } from '../actions';

export const dynamic = 'force-dynamic';

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { db, user } = await requireAdmin();
  const [{ count: newLeads }, { count: newApps }] = await Promise.all([
    db.from('leads').select('id', { count: 'exact', head: true }).eq('status', 'new'),
    db.from('applications').select('id', { count: 'exact', head: true }).eq('status', 'new'),
  ]);
  return <Shell email={user.email || ''} newLeads={newLeads || 0} newApps={newApps || 0} signOut={signOut}>{children}</Shell>;
}
