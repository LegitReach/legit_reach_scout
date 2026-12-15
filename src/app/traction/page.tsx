import type { Metadata } from "next";
import Link from "next/link";
import data from "./data.json";
import styles from "./traction.module.css";

const TRACTION_TITLE = "LegitBot Traction | LegitReach";
const TRACTION_DESCRIPTION =
  "How people use LegitBot on WhatsApp: conversations, what they ask for, where they drop off, and what we are fixing.";

export const metadata: Metadata = {
  title: "LegitBot Traction",
  description: TRACTION_DESCRIPTION,
  alternates: { canonical: "/traction" },
  openGraph: {
    title: TRACTION_TITLE,
    description: TRACTION_DESCRIPTION,
    siteName: "LegitReach",
    images: [{ url: "/og-legitbot-whatsapp.png", width: 1200, height: 630, alt: "LegitReach: the zero-setup AI agent, right on WhatsApp." }],
    url: "/traction",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: TRACTION_TITLE,
    description: TRACTION_DESCRIPTION,
    images: ["/og-legitbot-whatsapp.png"],
  },
};

type Daily = (typeof data.daily)[number];

const n0 = (v: number) => v.toLocaleString("en-IN");
const pct = (n: number, d: number) => (d ? Math.round((100 * n) / d) : 0);
const signed = (v: number) => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : "±0");
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const dayLabel = (iso: string, year = false) => {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]}${year ? ` ${y}` : ""}`;
};

const SERIES = [
  { key: "helped", label: "Answered", color: "var(--ok)" },
  { key: "stalled", label: "Bot asked back, no answer", color: "var(--warn)" },
  { key: "refused", label: "Turned away", color: "var(--bad)" },
  { key: "other", label: "Other", color: "var(--muted-fill)" },
] as const;

function allDays(rows: Daily[]): Daily[] {
  const byDay = new Map(rows.map((r) => [r.day, r]));
  const out: Daily[] = [];
  const end = new Date(`${data.window.to}T00:00:00Z`);
  for (let d = new Date(`${data.window.from}T00:00:00Z`); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
    const day = d.toISOString().slice(0, 10);
    out.push(byDay.get(day) ?? { day, customerMessages: 0, activePeople: 0, newPeople: 0, helped: 0, stalled: 0, refused: 0, other: 0 });
  }
  return out;
}

function Bar({ parts }: { parts: [number, string][] }) {
  return (
    <div className={styles.bar}>
      {parts.map(([w, color], i) => (
        <span key={i} style={{ width: `${Math.max(0, w)}%`, background: color }} />
      ))}
    </div>
  );
}

function PctCell({ value }: { value: number }) {
  const color = value >= 60 ? "var(--ok)" : value >= 35 ? "var(--warn)" : "var(--bad)";
  return (
    <td>
      <div className={styles.pctCell}>
        <Bar parts={[[value, color]]} />
        <span>{value}%</span>
      </div>
    </td>
  );
}

function Tile({ label, value, tone, note }: { label: string; value: string; tone?: "ok" | "warn" | "bad"; note: React.ReactNode }) {
  return (
    <div className={`${styles.card} ${styles.tile}`}>
      <span className={styles.label}>{label}</span>
      <span className={`${styles.num} ${tone ? styles[tone] : ""}`}>{value}</span>
      <span className={styles.muted}>{note}</span>
    </div>
  );
}

function Delta({ value, goodWhenUp }: { value: number; goodWhenUp: boolean }) {
  const tone = value === 0 ? "" : (value > 0) === goodWhenUp ? styles.good : styles.worse;
  return <span className={`${styles.delta} ${tone}`}>{signed(value)}</span>;
}

function DailyChart() {
  const rows = allDays(data.daily);
  const W = 900;
  const H = 260;
  const m = { t: 10, r: 8, b: 26, l: 36 };
  const max = Math.max(...rows.map((r) => r.customerMessages), 1);
  const tickStep = [5, 10, 20, 25, 50, 100, 200, 250, 500].find((s) => s * 4 >= max) ?? Math.ceil(max / 4);
  const top = tickStep * 4;
  const ticks = [0, 1, 2, 3, 4].map((i) => tickStep * i);
  const y = (v: number) => H - m.b - ((H - m.t - m.b) * v) / top;
  const step = (W - m.l - m.r) / rows.length;
  const bw = step * 0.78;
  const every = Math.ceil(rows.length / 10);
  return (
    <svg className={styles.chart} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Stacked bars of customer messages per day, split by whether they were answered, asked back, or turned away">
      {ticks.map((t) => (
        <g key={t}>
          <line x1={m.l} x2={W - m.r} y1={y(t)} y2={y(t)} className={styles.grid} />
          <text x={m.l - 6} y={y(t)} dy="0.32em" textAnchor="end">{t}</text>
        </g>
      ))}
      {rows.map((r, i) => {
        const x = m.l + i * step + (step - bw) / 2;
        let acc = 0;
        return (
          <g key={r.day}>
            <title>
              {`${dayLabel(r.day)}: ${r.customerMessages} messages from ${r.activePeople} people (${r.newPeople} new)\n` +
                SERIES.map((s) => `${s.label}: ${r[s.key]}`).join("\n")}
            </title>
            <rect x={m.l + i * step} y={m.t} width={step} height={H - m.t - m.b} fill="transparent" />
            {SERIES.map((s) => {
              const v = r[s.key];
              const y0 = y(acc);
              acc += v;
              return v ? <rect key={s.key} x={x} width={bw} y={y(acc)} height={y0 - y(acc)} style={{ fill: s.color }} /> : null;
            })}
            {i % every === 0 && (
              <text x={x + bw / 2} y={H - 8} textAnchor="middle">{dayLabel(r.day)}</text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

function HoursHeatmap() {
  const order = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const W = 620;
  const m = { t: 18, l: 36, r: 4 };
  const cw = (W - m.l - m.r) / 24;
  const ch = 22;
  const H = m.t + ch * 7 + 4;
  const max = Math.max(...data.hours.map((r) => r.messages), 1);
  const hh = (h: number) => `${String(h % 24).padStart(2, "0")}:00`;
  return (
    <svg className={styles.chart} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Heatmap of customer messages by weekday and hour of day in India time">
      {order.map((w, i) => (
        <text key={w} x={m.l - 6} y={m.t + i * ch + ch / 2} dy="0.32em" textAnchor="end">{w}</text>
      ))}
      {[0, 6, 12, 18].map((h) => (
        <text key={h} x={m.l + h * cw + 1} y={11}>{hh(h)}</text>
      ))}
      {data.hours.map((r) => (
        <rect
          key={`${r.weekday}-${r.hour}`}
          x={m.l + r.hour * cw + 1}
          y={m.t + order.indexOf(r.weekday) * ch + 1}
          width={Math.max(1, cw - 2)}
          height={ch - 2}
          rx={2}
          style={{
            fill: r.messages ? "var(--accent)" : "var(--grid)",
            fillOpacity: r.messages ? Math.round(100 * (0.15 + 0.85 * Math.sqrt(r.messages / max))) / 100 : 1,
          }}
        >
          <title>{`${r.weekday} ${hh(r.hour)}–${hh(r.hour + 1)} · ${r.messages} messages`}</title>
        </rect>
      ))}
    </svg>
  );
}

function Funnel({ flow }: { flow: string }) {
  const steps = data.funnels.filter((r) => r.flow === flow).sort((a, b) => a.step - b.step);
  const first = steps[0]?.n ?? 0;
  return (
    <div className={`${styles.card} ${styles.funnel}`}>
      <h3 className={styles.label}>{flow}</h3>
      {steps.map((r, i) => {
        const lost = i ? steps[i - 1].n - r.n : 0;
        return (
          <div key={r.step} className={styles.step}>
            <div className={styles.stepTop}>
              <span>{r.label}</span>
              <span>
                <b>{n0(r.n)}</b>
                {i > 0 && <span className={styles.muted}> · {pct(r.n, first)}%</span>}
              </span>
            </div>
            <Bar parts={[[pct(r.n, first), "var(--accent)"]]} />
            {lost > 0 && <span className={styles.drop}>−{n0(lost)}</span>}
          </div>
        );
      })}
    </div>
  );
}

export default function TractionPage() {
  const { kpi, recent } = data;
  const openIssues = data.issues.filter((r) => r.status !== "fixed");
  const topIssue = openIssues[0] ?? data.issues[0];
  const severity: Record<string, string> = { high: "High", medium: "Medium", low: "Low" };

  return (
    <div className={styles.page}>
      <div className={styles.wrap}>
        <nav className={styles.nav}>
          <Link href="/" className={styles.brand}>LegitReach</Link>
          <span className={styles.muted}>LegitBot traction</span>
        </nav>

        <header className={styles.head} id="top">
          <h1>LegitBot conversations</h1>
          <p className={styles.muted}>
            {dayLabel(data.window.from, true)} to {dayLabel(data.window.to, true)} · customers only, the team&apos;s test numbers left out · times in IST
          </p>
          <p className={styles.lede}>
            <b>{n0(kpi.people)}</b> people started <b>{n0(kpi.conversations)}</b> conversations with LegitBot on WhatsApp.{" "}
            <b>{kpi.helpedPct}%</b> of them got a useful answer, and <b>{kpi.stalledPct}%</b> ended right after the bot asked a question.
            The most common open problem: <b>{topIssue.title.toLowerCase()}</b> ({topIssue.messages} messages from {topIssue.people} people).
          </p>
          <p className={styles.privacy}>
            Aggregate counts only. No messages, names or phone numbers are published on this page.
          </p>
        </header>

        <section className={styles.section} id="headline">
          <div className={styles.tiles}>
            <Tile label="People who wrote" value={n0(kpi.people)} note={<>{n0(kpi.newPeople)} of them new</>} />
            <Tile label="Conversations" value={n0(kpi.conversations)} note={<>{n0(kpi.customerMessages)} customer messages</>} />
            <Tile label="Got a useful answer" value={`${kpi.helpedPct}%`} tone="ok" note="of conversations" />
            <Tile label="Stopped after a bot question" value={`${kpi.stalledPct}%`} tone="warn" note="the customer never answered" />
            <Tile label="Turned away" value={`${kpi.turnedAwayPct}%`} tone="bad" note={<>voice, language, errors, &ldquo;I can&apos;t&rdquo;</>} />
            <Tile label="Came back another day" value={`${kpi.returningPct}%`} note="of people who wrote" />
          </div>
        </section>

        <section className={styles.section} id="recent">
          <header>
            <h2>Since the last update</h2>
            <p className={styles.muted}>
              Conversations that started on or after {dayLabel(recent.since)} (IST), compared with the ones before it in the same window. A small sample, so read the changes as hints.
            </p>
          </header>
          <div className={styles.tiles}>
            <Tile label="Conversations" value={n0(recent.conversations)} note={<>{n0(recent.people)} people, {n0(recent.newPeople)} of them new</>} />
            <Tile label="Got a useful answer" value={`${recent.helpedPct}%`} tone="ok"
              note={<><Delta value={recent.helpedPct - recent.helpedBefore} goodWhenUp /> points against {recent.helpedBefore}% before</>} />
            <Tile label="Stopped after a bot question" value={`${recent.stalledPct}%`} tone="warn"
              note={<><Delta value={recent.stalledPct - recent.stalledBefore} goodWhenUp={false} /> points against {recent.stalledBefore}% before</>} />
            <Tile label="Turned away" value={`${recent.awayPct}%`} tone="bad"
              note={<><Delta value={recent.awayPct - recent.awayBefore} goodWhenUp={false} /> points against {recent.awayBefore}% before</>} />
          </div>
        </section>

        <section className={styles.section} id="types">
          <header>
            <h2>What people come for</h2>
            <p className={styles.muted}>Each conversation is labelled by its first real request. Threads the bot started that got no reply are left out.</p>
          </header>
          <div className={styles.two}>
            <div className={`${styles.card} ${styles.scroll}`}>
              <table aria-label="Conversation types">
                <thead><tr><th>Type</th><th className={styles.n}>Conversations</th><th className={styles.n}>Share</th><th>Got a useful answer</th></tr></thead>
                <tbody>
                  {data.types.map((r) => (
                    <tr key={r.type}><td>{r.type}</td><td className={styles.n}>{n0(r.conversations)}</td><td className={styles.n}>{r.share}%</td><PctCell value={r.helpedPct} /></tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className={`${styles.card} ${styles.scroll}`}>
              <table aria-label="How conversations start">
                <thead><tr><th>First message</th><th className={styles.n}>Conversations</th><th className={styles.n}>Sent a 2nd message</th><th>Got a useful answer</th></tr></thead>
                <tbody>
                  {data.entries.map((r) => (
                    <tr key={r.entry}><td>{r.entry}</td><td className={styles.n}>{n0(r.conversations)}</td><td className={styles.n}>{r.wentOnPct}%</td><PctCell value={r.helpedPct} /></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className={styles.section} id="funnels">
          <header>
            <h2>Funnels</h2>
            <p className={styles.muted}>How many people reach each step. The red figure is how many were lost since the step before.</p>
          </header>
          <div className={styles.three}>
            {[...new Set(data.funnels.map((r) => r.flow))].map((flow) => <Funnel key={flow} flow={flow} />)}
          </div>
        </section>

        <section className={styles.section} id="daily">
          <header>
            <h2>Customer messages each day, by what happened next</h2>
            <p className={styles.muted}>Point at a day for its numbers.</p>
          </header>
          <div className={styles.card}>
            <div className={styles.legend}>
              {SERIES.map((s) => <span key={s.key}><i style={{ background: s.color }} />{s.label}</span>)}
            </div>
            <DailyChart />
          </div>
        </section>

        <div className={styles.two}>
          <section className={styles.section} id="hours">
            <header>
              <h2>When people write</h2>
              <p className={styles.muted}>Customer messages by weekday and hour, IST. Darker means more.</p>
            </header>
            <div className={styles.card}><HoursHeatmap /></div>
          </section>
          <section className={styles.section} id="delivery">
            <header>
              <h2>What we send, and whether it&apos;s read</h2>
              <p className={styles.muted}>WhatsApp read receipts. People who turned receipts off show as delivered.</p>
            </header>
            <div className={`${styles.card} ${styles.scroll}`}>
              <table aria-label="Delivery by message kind">
                <thead><tr><th>Message</th><th className={styles.n}>Sent</th><th className={styles.n}>Read</th><th>Read · delivered · not delivered</th></tr></thead>
                <tbody>
                  {data.delivery.map((r) => (
                    <tr key={r.kind}>
                      <td>{r.kind}</td><td className={styles.n}>{n0(r.sent)}</td><td className={styles.n}>{pct(r.read, r.sent)}%</td>
                      <td><Bar parts={[[pct(r.read, r.sent), "var(--ok)"], [pct(r.deliveredUnread, r.sent), "var(--muted-fill)"], [pct(r.notDelivered, r.sent), "var(--bad)"]]} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className={styles.muted} style={{ marginTop: "1rem" }}>Short links since 20 Nov</p>
              <table aria-label="Short links opened by feature">
                <thead><tr><th>From</th><th className={styles.n}>Links sent</th><th className={styles.n}>Opened</th><th className={styles.n}>Opens</th></tr></thead>
                <tbody>
                  {data.links.map((r) => (
                    <tr key={r.feature}><td>{r.feature}</td><td className={styles.n}>{n0(r.sent)}</td><td className={styles.n}>{n0(r.opened)} ({pct(r.opened, r.sent)}%)</td><td className={styles.n}>{n0(r.opens)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <section className={styles.section} id="issues">
          <header>
            <h2>Where conversations break, and what we&apos;re doing about it</h2>
            <p className={styles.muted}>Open problems first, ranked by severity, then by how many customer messages hit them. Fixed ones are at the end.</p>
          </header>
          <div className={styles.issues}>
            {data.issues.map((r) => {
              const fixed = r.status === "fixed";
              return (
                <article key={r.id} className={`${styles.card} ${styles.issue} ${fixed ? styles.fixed : styles[r.severity]}`}>
                  <div className={styles.issueTop}>
                    <span className={`${styles.pill} ${fixed ? styles.ok : styles[r.severity]}`}>{fixed ? "Fixed" : severity[r.severity] ?? r.severity}</span>
                    <h3>{r.title}</h3>
                    <div className={styles.issueNums}>
                      <span><b>{n0(r.messages)}</b> messages</span>
                      <span><b>{n0(r.people)}</b> people</span>
                      <span className={styles.muted}>{r.when}</span>
                    </div>
                  </div>
                  <div className={styles.issueBody}>
                    <p><span className={styles.label}>What happens</span>{r.what}</p>
                    <p><span className={styles.label}>{fixed ? "Fix" : "Planned fix"}</span>{r.fix}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <details className={styles.method} id="method">
          <summary>How conversations are labelled</summary>
          <ul>
            <li>A conversation is one person&apos;s messages with no gap longer than 3 hours.</li>
            <li>Its type is the topic of the first message that isn&apos;t a greeting, small talk, a voice note or unclear. Topics come from keywords in the message, and ad texts are matched exactly.</li>
            <li>What happened to a message comes from the bot&apos;s reply. &ldquo;Asked back&rdquo; means the bot replied with a short question. &ldquo;Turned away&rdquo; covers &ldquo;I can only read text&rdquo;, &ldquo;I can only understand English&rdquo;, router errors and &ldquo;I can&apos;t&rdquo;.</li>
            <li>A conversation counts as a useful answer when at least one message in it got an answer that wasn&apos;t a question or a refusal.</li>
            <li>Funnel steps for schemes look for the bot asking about the business and for a reply naming a scheme in bold. Link opens are known only since 20 Nov.</li>
            <li>This page is a snapshot. It shows counts only; no message text, names or phone numbers.</li>
          </ul>
        </details>
      </div>
    </div>
  );
}
