import type { Field } from '@/lib/admin-config';

export default function FieldInput({ f, value }: { f: Field; value: any }) {
  const cls = `fld${f.wide || f.type === 'textarea' || f.type === 'stores' ? ' wide' : ''}`;
  if (f.type === 'bool')
    return <label className="chk"><input type="checkbox" name={f.name} defaultChecked={value ?? true} />{f.label}</label>;
  if (f.type === 'image')
    return (
      <div className={cls}>
        <span>{f.label}</span>
        <div className="img-f">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {value ? <img src={value} alt="" /> : <img src="/icon.svg" alt="" style={{ opacity: .25 }} />}
          <div className="grow">
            <input type="file" name={`${f.name}__file`} accept="image/*" />
            <input name={f.name} defaultValue={value || ''} placeholder="…or paste an image URL" />
          </div>
        </div>
        {f.help && <small>{f.help}</small>}
      </div>
    );
  const common = { name: f.name, required: f.required, defaultValue: value ?? '' };
  return (
    <label className={cls}>
      <span>{f.label}{f.required ? ' *' : ''}</span>
      {f.type === 'textarea' ? <textarea {...common} />
        : f.type === 'stores' ? <textarea name={f.name} defaultValue={(value || []).map((s: any) => `${s.label} | ${s.url}`).join('\n')} placeholder={'mybrand.com | https://mybrand.com'} />
        : <input {...common} type={f.type === 'url' ? 'url' : f.type === 'number' ? 'number' : f.type === 'color' ? 'color' : 'text'}
            defaultValue={f.type === 'color' ? (value || '#B50A14') : (value ?? '')} />}
      {f.help && <small>{f.help}</small>}
    </label>
  );
}
