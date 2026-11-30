const { CharterHeading, PrideRule, MetaLine, Input, Select, Checkbox, Tag, Button, Card, Dialog, Toast, Switch, Logo, Badge } = window.GWIGLDesignSystem_36ae90;
const PLEDGES = ['Embrace the art of legacy-building with creativity and purpose.', 'Activate their inner Slayton to spread positivity and inspire greatness.', 'Support their fellow Wingers, lifting each other to new heights.'];
const KINDS = ['Dreamer', 'Storyteller', 'Creator'];
function PledgePage({ onDone }) {
  const [name, setName] = React.useState(''); const [era, setEra] = React.useState('Present moment');
  const [kinds, setKinds] = React.useState(['Storyteller']); const [ok, setOk] = React.useState([false, false, false]);
  const [slay, setSlay] = React.useState(true); const [open, setOpen] = React.useState(false); const [err, setErr] = React.useState('');
  const all = ok.every(Boolean) && name.trim();
  const submit = () => { if (!name.trim()) { setErr('Every being needs a name.'); return; } setErr(''); setOpen(true); };
  return <main style={{ maxWidth: 1120, margin: '0 auto', padding: '56px 24px 0', display: 'grid', gridTemplateColumns: 'minmax(0,1.2fr) minmax(0,1fr)', gap: 40 }}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <MetaLine align="left">Membership</MetaLine>
      <CharterHeading level={1} style={{ textAlign: 'left' }}>Take the Winger pledge</CharterHeading>
      <p style={{ margin: 0, font: 'var(--type-body)', color: 'var(--fg-2)' }}>Membership in the League is open to all beings, transcending the limitations of time, space, and dimension.</p>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <Input label="Being name" placeholder="Your name in any dimension" value={name} onChange={e => setName(e.target.value)} error={err} />
        <Select label="Origin era" value={era} onChange={setEra} options={['Distant past', 'Present moment', 'Future yet to be written']} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <span style={{ font: '700 12px var(--font-mono)', letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--text-meta)' }}>I am a</span>
        <div style={{ display: 'flex', gap: 8 }}>{KINDS.map(k => <Tag key={k} selected={kinds.includes(k)} onClick={() => setKinds(s => s.includes(k) ? s.filter(x => x !== k) : [...s, k])}>{k}</Tag>)}</div>
      </div>
      <Card padding={20} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <CharterHeading level={3}>I pledge to</CharterHeading>
        {PLEDGES.map((p, i) => <Checkbox key={i} checked={ok[i]} onChange={v => setOk(o => o.map((x, j) => j === i ? v : x))} label={p} />)}
      </Card>
      <Switch checked={slay} onChange={setSlay} label="Full-powered Slayton energy" />
      <div><Button size="lg" icon="feather" disabled={!ok.every(Boolean)} onClick={submit}>Ratify my pledge</Button></div>
    </div>
    <aside style={{ position: 'sticky', top: 100, alignSelf: 'start' }}>
      <Card variant="neon" padding={0} style={{ overflow: 'hidden' }}>
        <img src="../../assets/gwigl-logo.png" alt="" style={{ display: 'block', width: '100%', aspectRatio: '16/10', objectFit: 'cover', objectPosition: 'center 30%' }} />
        <PrideRule />
        <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <MetaLine align="left">Winger ID · Preview</MetaLine>
          <div style={{ font: '400 26px var(--font-display)', color: 'var(--fg-1)', textShadow: slay ? 'var(--glow-text-magenta)' : 'none' }}>{name || 'Your name'}</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}><Badge tone="blue">{era}</Badge>{kinds.map(k => <Badge key={k}>{k}</Badge>)}</div>
          <div style={{ font: '400 14px var(--font-sans)', color: 'var(--fg-3)' }}>{ok.filter(Boolean).length} of 3 pledges taken</div>
        </div>
      </Card>
    </aside>
    <Dialog open={open} onClose={() => setOpen(false)} title="Welcome to the League" footer={<><Button variant="ghost" onClick={() => setOpen(false)}>Back</Button><Button variant="gold" onClick={() => { setOpen(false); onDone(name); }}>Onward</Button></>}>
      {name}, your pledge is ratified. Create without limits.
    </Dialog>
  </main>;
}
Object.assign(window, { PledgePage });