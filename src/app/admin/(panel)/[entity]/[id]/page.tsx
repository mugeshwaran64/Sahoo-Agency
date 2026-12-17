import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/admin-auth';
import { ENTITIES } from '@/lib/admin-config';
import FieldInput from '@/components/admin/FieldInput';
import { deleteRow, saveRow } from '../../../actions';

export default async function EntityEdit({ params, searchParams }: { params: Promise<{ entity: string; id: string }>; searchParams: Promise<{ path?: string }> }) {
  const { entity, id: rawId } = await params; const sp = await searchParams;
  const id = decodeURIComponent(rawId);
  const ent = ENTITIES[entity];
  if (!ent) notFound();
  const { db } = await requireAdmin();
  let row: Record<string, any> = { published: true, rating: 5, sort: 0 };
  if (entity === 'seo' && sp.path) row.path = sp.path;
  if (id !== 'new') {
    const { data } = await db.from(ent.table).select('*').eq(ent.pk || 'id', id).maybeSingle();
    if (!data) notFound();
    row = data;
  }
  const save = saveRow.bind(null, entity, id);
  const del = deleteRow.bind(null, entity, id);
  return (
    <>
      <div className="ad-top"><div><h1>{id === 'new' ? `Add ${ent.singular}` : `Edit ${ent.singular}`}</h1><p><Link href={`/admin/${entity}`}>← Back to {ent.label}</Link></p></div></div>
      <form className="card frm" action={save}>
        {ent.fields.map((f) => <FieldInput key={f.name} f={f} value={row[f.name]} />)}
        <div className="frm-foot">
          <span className="counter">Changes go live within seconds.</span>
          <div className="row-acts">
            {id !== 'new' && <button className="btn danger" formAction={del} formNoValidate>Delete</button>}
            <button className="btn red" type="submit">Save {ent.singular}</button>
          </div>
        </div>
      </form>
    </>
  );
}
