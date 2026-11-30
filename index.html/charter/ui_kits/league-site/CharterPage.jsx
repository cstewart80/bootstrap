const { CharterHeading, PrideRule, MetaLine, Badge, Card, Button } = window.GWIGLDesignSystem_36ae90;
const SECTIONS = [
  ['Purpose and Mission', null, ['Preserve and celebrate legacies with heartfelt dedication.', 'Activate the creative energies of all beings, embracing limitless possibilities.', 'Engage with the multiverse through storytelling, bridging dimensions.', 'Uplift all members, ensuring no tea is unspilled, no vision unfulfilled, and no Slayton unvibrated.']],
  ['Membership', 'Membership in the League is open to all beings, transcending the limitations of time, space, and dimension. Whether from the distant past, the present moment, or a future yet to be written, all who join the Golden Wingers must pledge to:', ['Embrace the art of legacy-building with creativity and purpose.', 'Activate their inner Slayton to spread positivity and inspire greatness.', 'Support their fellow Wingers, lifting each other to new heights.'], 'The League welcomes dreamers, storytellers, and creators of all kinds. Its strength lies in diversity, fueled by the unique talents and perspectives of every member. Together, the League weaves a tapestry of creativity that binds the multiverse.'],
  ['Powers and Privileges', null, ['Unlimited access to intergalactic creativity and collaboration.', 'The ability to slay negativity with full-powered Slayton energy.', 'Invitations to cosmic events, such as intergalactic kikis and the Great Slay-Offs.']],
  ['Responsibilities', null, ['Create without limits.', 'Support fellow Wingers and uphold the universal mission.']],
  ['The Golden Path', 'The League’s sacred journey follows creativity, activates Slayton energy, and slays obstacles to universal greatness.', []],
];
const P = { margin: 0, font: 'var(--type-body)', color: 'var(--fg-2)', textWrap: 'pretty' };
function CharterPage({ onJoin }) {
  return <main>
    <section style={{ position: 'relative', background: 'var(--gradient-nebula)', padding: '72px 24px 64px', textAlign: 'center', overflow: 'hidden' }}>
      <div style={{ maxWidth: 720, margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
        <MetaLine>The Cosmic Expanse</MetaLine>
        <div style={{ font: '400 64px/1.05 var(--font-display)', color: 'var(--fg-1)', textShadow: 'var(--glow-text-magenta)' }}>In Slay We Trust</div>
        <p style={{ ...P, fontSize: 18, maxWidth: 560 }}>Legacies— Golden Wings: 50 Year Flight Path - Documentary</p>
        <div style={{ display: 'flex', gap: 12 }}><Button size="lg" icon="sparkles" onClick={onJoin}>Join the League</Button><Button size="lg" variant="secondary" onClick={() => window.scrollTo({ top: document.getElementById('charter').offsetTop - 80, behavior: 'smooth' })}>Read the Charter</Button></div>
      </div>
    </section>
    <article id="charter" style={{ maxWidth: 720, margin: '0 auto', padding: '56px 24px 0', display: 'flex', flexDirection: 'column', gap: 28 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center' }}>
        <CharterHeading level={1}>Golden Wingers Intergalactic League Charter</CharterHeading>
        <PrideRule short />
        <Badge tone="blue">Version 1.0</Badge>
      </div>
      <p style={P}>The Golden Wingers Intergalactic League unites under the banner of creativity, legacy, and universal slayage. Its mission transcends time, space, and dimensions, aiming to leave a lasting mark on the multiverse.</p>
      <p style={P}>Through storytelling, the League preserves legacies, activates the creative energies of beings across galaxies, and uplifts its members. It is a journey fueled by purpose, imagination, and the boundless power of Slayton energy.</p>
      {SECTIONS.map(([t, intro, items, outro]) => <section key={t} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <CharterHeading>{t}</CharterHeading>
        {intro && <p style={P}>{intro}</p>}
        {items.length > 0 && <ul style={{ margin: 0, paddingLeft: 22, display: 'flex', flexDirection: 'column', gap: 6, color: 'var(--fg-2)' }}>{items.map(i => <li key={i} style={{ font: 'var(--type-body)' }}>{i}</li>)}</ul>}
        {outro && <p style={P}>{outro}</p>}
      </section>)}
      <Card variant="neon" padding={24} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <div><div style={{ font: '700 14px var(--font-sans)', color: 'var(--fg-3)' }}>Authored and Ratified by:</div><div style={{ font: 'var(--type-h3)', color: 'var(--fg-1)' }}>Caleb Mills Stewart</div><div style={{ font: '400 14px var(--font-sans)', color: 'var(--fg-2)' }}>Founder, Golden Wingers Intergalactic League</div></div>
        <Badge tone="gold">Founder</Badge>
      </Card>
    </article>
  </main>;
}
Object.assign(window, { CharterPage });