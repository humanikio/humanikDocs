import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/**
 * Figures for the Humanik Cloud web service pages.
 *
 * Six diagrams and one set of console frames. The diagrams are HTML for the same reasons as
 * diagrams.tsx: they follow the light and dark toggle, they reflow to one column on a phone, and
 * their text is selectable. The console frames are inline SVG drawn small (400 units wide, large
 * type), so they stay readable when a phone scales them down. Colours come from the theme's CSS
 * variables only; nothing is an image file.
 *
 * The visual grammar is one idea, the same as the phone diagrams: a solid border is a step
 * Humanik Cloud does, a muted panel is a step you or someone else does.
 *
 * Data lives beside each component, not in MDX, so two pages that show a figure cannot drift.
 * Every label is a name the console or the API really uses.
 */

// ============================================================
// Primitives
// ============================================================

function Figure({ caption, label, children }: { caption?: string; label: string; children: ReactNode }) {
  return (
    <figure className="not-prose my-8" role="group" aria-label={label}>
      {children}
      {caption ? (
        <figcaption className="mt-3 text-xs leading-relaxed text-fd-muted-foreground">{caption}</figcaption>
      ) : null}
    </figure>
  );
}

function Actor({ children, ours }: { children: ReactNode; ours: boolean }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider',
        ours ? 'text-fd-foreground' : 'text-fd-muted-foreground',
      )}
    >
      <span
        aria-hidden
        className={cn('size-1.5 rounded-full', ours ? 'bg-fd-foreground' : 'border border-fd-muted-foreground/60')}
      />
      {children}
    </span>
  );
}

function Box({
  actor,
  ours,
  title,
  body,
  className,
}: {
  actor?: string;
  ours: boolean;
  title: ReactNode;
  body?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'min-w-0 rounded-lg border p-3',
        ours ? 'border-fd-foreground/25 bg-fd-card' : 'border-fd-border bg-fd-muted/40',
        className,
      )}
    >
      {actor ? <Actor ours={ours}>{actor}</Actor> : null}
      <p className={cn('text-sm font-medium text-fd-foreground', actor && 'mt-1.5')}>{title}</p>
      {body ? <p className="mt-1 text-xs leading-relaxed text-fd-muted-foreground">{body}</p> : null}
    </div>
  );
}

/** A connector that points down on a phone and right from `sm` up. */
function Arrow({ label }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-1 text-[11px] leading-snug text-fd-muted-foreground sm:px-1 sm:py-0" aria-hidden>
      <span className="sm:hidden">&darr;</span>
      <span className="hidden sm:inline">&rarr;</span>
      {label ? <span className="sm:hidden">{label}</span> : null}
    </div>
  );
}

/** A vertical connector with a label, for stacked figures. */
function Wire({ label }: { label?: string }) {
  return (
    <div className="flex items-stretch gap-3 ps-[7px]" aria-hidden>
      <div className="w-px shrink-0 bg-fd-border" />
      <div className="py-1.5 text-[11px] leading-snug text-fd-muted-foreground">{label ?? ''}</div>
    </div>
  );
}

function Mono({ children }: { children: ReactNode }) {
  return <code className="rounded bg-fd-muted px-1 py-px font-mono text-[11px] text-fd-foreground">{children}</code>;
}

/** Steps laid out in a row from `sm` up, stacked on a phone. */
function Row({ children }: { children: ReactNode }) {
  return <div className="flex flex-col sm:flex-row sm:items-stretch">{children}</div>;
}

// ============================================================
// 1. How a web service works
// ============================================================

const JOURNEY = [
  { actor: 'You', ours: false, title: 'Push to GitHub', body: 'A commit on the service’s branch, or Manual deploy.' },
  { actor: 'Humanik Cloud', ours: true, title: 'Build', body: 'Clone that commit, install, build. On a fresh machine every time.' },
  { actor: 'Humanik Cloud', ours: true, title: 'Machine', body: 'Your start command runs, as its own user, listening on PORT.' },
  { actor: 'Humanik Cloud', ours: true, title: 'Address', body: 'https://{routeId}.humanikcloud.com sends each request to a machine.' },
];

export function WebServiceJourney() {
  return (
    <Figure
      label="How a web service works: a push is built on a machine, the address sends requests to it, and an idle service sleeps until the next request"
      caption="Four steps from a push to an answered request. The loop underneath is sleep: only a service with an idle timeout takes it, and a new web service has none."
    >
      <Row>
        {JOURNEY.map((s, i) => (
          <div key={s.title} className="flex flex-col sm:flex-1 sm:flex-row">
            <Box actor={s.actor} ours={s.ours} title={s.title} body={s.body} className="sm:flex-1" />
            {i < JOURNEY.length - 1 ? <Arrow /> : null}
          </div>
        ))}
      </Row>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <Box
          actor="Idle timeout reached"
          ours
          title="Asleep"
          body="No requests for the idle timeout (5, 10, 20 or 60 minutes), so the machine stops and billing stops with it. Address and settings stay."
        />
        <Box
          actor="Next request"
          ours
          title="Wakes it"
          body="The request waits while a new machine clones, installs, builds and starts: about a minute for a small app, up to 240 seconds before it gets a 503."
        />
      </div>
    </Figure>
  );
}

// ============================================================
// 2. What happens to a deploy
// ============================================================

const DEPLOY_SOURCES = [
  { title: 'A push', body: 'With auto deploy on. Within about 20 seconds.' },
  { title: 'Manual deploy', body: 'The console button, a Nova card, or the API.' },
  { title: 'Catch-up', body: 'Every 10 minutes, a missed push is deployed.' },
];

export function DeployFlow() {
  return (
    <Figure
      label="What happens to a deploy: three ways to start one, the rules that skip a push, one deploy at a time with the newest commit winning, then the old machines stop before the new one starts"
      caption="A deploy replaces the machines; it does not run beside them. The service does not answer from step 4 until the new machine is ready."
    >
      <div className="grid gap-2 sm:grid-cols-3">
        {DEPLOY_SOURCES.map((s) => (
          <Box key={s.title} actor="Starts it" ours={false} title={s.title} body={s.body} />
        ))}
      </div>
      <Wire label="one deploy is recorded with the commit it will run" />
      <div className="flex flex-col">
        <Box
          actor="1 · Skip rules (pushes only)"
          ours
          title="Some pushes never deploy"
          body={
            <>
              A commit message with <Mono>[skip deploy]</Mono> or <Mono>[skip ci]</Mono>, a tag, a branch deleted, no file changed in
              the service&apos;s folder, or a stopped service.
            </>
          }
        />
        <Wire />
        <Box
          actor="2 · One at a time"
          ours
          title="The newest commit wins"
          body="A deploy already running finishes first. Pushes that arrive meanwhile are not deployed one by one: only the newest is."
        />
        <Wire />
        <Box actor="3 · Billing check" ours title="Machine starts must be allowed" body="Refused with 402 while the credit balance is below zero." />
        <Wire />
        <Box actor="4 · Stop" ours title="The running machines stop" body="Your app gets SIGTERM and 25 seconds to finish. The service is not answering from here." />
        <Wire />
        <Box
          actor="5 · Start and wait"
          ours
          title="A new machine builds and starts"
          body="The deploy is Deployed once every new machine has been healthy for 5 seconds, or Failed with the reason. 20 minutes at most."
        />
      </div>
    </Figure>
  );
}

// ============================================================
// 3. Nova acting for you
// ============================================================

export function NovaActsForYou() {
  return (
    <Figure
      label="Nova acting for you: Nova checks your own permissions, reads at once, turns every change except start and cancel into an approval card, checks again when you approve, and the record names you"
      caption="Nova has no access of its own. What it can do for you is exactly what your role lets you do, and a change waits for a tap."
    >
      <div className="flex flex-col">
        <Box actor="You" ours={false} title="You ask Nova" body={'"Why did the last deploy of quotebot fail?" or "Deploy quotebot."'} />
        <Wire label="Nova calls a Humanik Cloud tool, as you" />
        <Box
          actor="Permission check"
          ours
          title="Your role decides"
          body={
            <>
              Reading needs <Mono>cloud:read</Mono>, changing needs <Mono>cloud:manage</Mono>, both at <Mono>console</Mono>.
              Refused here if you do not hold it.
            </>
          }
        />
        <Wire />
        <div className="grid gap-2 sm:grid-cols-2">
          <Box
            actor="Reads, start, cancel"
            ours
            title="Run at once"
            body="Services, state, deploys, logs, env var names. Starting a service and cancelling a deploy also run without a card."
          />
          <Box
            actor="Deploy, stop, settings, env vars, jobs"
            ours
            title="An approval card"
            body="The card says what will change, such as Stop quotebot (webservice). Nothing runs until you approve."
          />
        </div>
        <Wire label="you tap Approve: your permission is checked again" />
        <Box
          actor="The record"
          ours
          title={'"by Ana via Nova"'}
          body="A stop and a deploy keep who asked. The console shows it on the service and on the Deployments tab."
        />
      </div>
    </Figure>
  );
}

// ============================================================
// 4. Every state of a service
// ============================================================

interface StateRow {
  api: string;
  /** What it means, in plain words. */
  title: string;
  /** The console's own label, where the console shows this state. */
  console?: string;
  request: string;
  push: string;
  start: string;
}

/** One row per value of `state` on Get service state, in the order it is decided. */
const STATES: StateRow[] = [
  { api: 'stopped', title: 'Someone stopped it', console: 'Stopped', request: '503, no machine starts', push: 'Not deployed', start: 'Runs it again' },
  { api: 'billingHold', title: 'Machine starts paused', request: '402', push: 'Refused', start: 'Refused, 402' },
  { api: 'healthHold', title: 'Held after failures', console: 'Stopped after failures', request: '503', push: 'Deploys, clears the hold', start: 'Clears the hold' },
  { api: 'notDeployed', title: 'Never deployed', console: 'Not deployed', request: 'No address yet', push: 'Deploys', start: 'Refused, 409' },
  { api: 'deploying', title: 'A deploy is running', request: 'Waits for a machine', push: 'Queued, newest wins', start: 'Nothing, one is starting' },
  { api: 'running', title: 'Answering requests', console: 'Running', request: 'Answered', push: 'Deploys', start: 'Nothing to do' },
  { api: 'starting', title: 'A machine is starting', request: 'Waits, up to 240 s', push: 'Deploys', start: 'Nothing to do' },
  { api: 'asleep', title: 'No machine, sleeps', console: 'Asleep', request: 'Wakes it', push: 'Deploys', start: 'Starts a machine' },
  { api: 'down', title: 'Always on, no machine yet', console: 'Asleep', request: 'Starts a machine', push: 'Deploys', start: 'Starts a machine' },
];

export function ServiceStates() {
  return (
    <Figure
      label="Every state of a web service, and what a request, a push and Start do in each"
      caption="The state is the first card that applies, in this order. The code is what Get service state returns; the console label is shown where the console has one."
    >
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {STATES.map((s) => (
          <div key={s.api} className="min-w-0 rounded-lg border border-fd-foreground/25 bg-fd-card p-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-sm font-medium text-fd-foreground">{s.title}</p>
              <Mono>{s.api}</Mono>
            </div>
            {s.console ? <p className="mt-0.5 text-[11px] text-fd-muted-foreground">Console: {s.console}</p> : null}
            <dl className="mt-2 grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-2 gap-y-1 text-xs leading-snug">
              <dt className="text-fd-muted-foreground">Request</dt>
              <dd className="text-fd-foreground">{s.request}</dd>
              <dt className="text-fd-muted-foreground">Push</dt>
              <dd className="text-fd-foreground">{s.push}</dd>
              <dt className="text-fd-muted-foreground">Start</dt>
              <dd className="text-fd-foreground">{s.start}</dd>
            </dl>
          </div>
        ))}
      </div>
    </Figure>
  );
}

// ============================================================
// 5. The path of a request
// ============================================================

export function RequestPath() {
  return (
    <Figure
      label="The path of a request: a caller reaches the address, Humanik Cloud picks the least busy healthy machine or starts one, and the request reaches your app on PORT"
      caption="Every step but the last is Humanik Cloud. Your app sees the request as it was sent, and the caller sees your answer as your app sent it."
    >
      <Row>
        <Box actor="Caller" ours={false} title="A request" body="A browser, a webhook, your other code." className="sm:flex-1" />
        <Arrow />
        <Box actor="Humanik Cloud" ours title="The address" body="{routeId}.humanikcloud.com finds the service. Paths under /__runner/ stop here." className="sm:flex-1" />
        <Arrow />
        <Box actor="Humanik Cloud" ours title="Pick a machine" body="Healthy first, then the least busy. With none running, one starts and the request waits." className="sm:flex-1" />
        <Arrow />
        <Box actor="Your app" ours={false} title="Answers on PORT" body="Status, headers and body go back unchanged, with an X-Request-Id." className="sm:flex-1" />
      </Row>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <Box
          actor="Every machine busy"
          ours
          title="Another machine starts"
          body="When every machine has reached Work per machine, up to Most machines (default 5)."
        />
        <Box
          actor="Limits"
          ours
          title="50 MB body, 120 s to start answering"
          body="Larger bodies get 413. An app that does not start its answer in time gets the caller a 504."
        />
      </div>
    </Figure>
  );
}

// ============================================================
// 6. Where environment variables come from
// ============================================================

export function EnvSources() {
  return (
    <Figure
      label="Where a web service's environment variables come from: the service's groups, kept encrypted, read once when a machine starts, plus PORT, NODE_ENV and the build settings from the platform"
      caption="A machine reads its variables once, when it starts. A change waits for the next machine: deploy to apply it now."
    >
      <div className="grid gap-2 sm:grid-cols-3">
        <Box actor="Service group" ours={false} title="Production" body="environment=prod. Read by a deploy. Wins a name clash." />
        <Box actor="Service group" ours={false} title="Deployed (legacy)" body="No environment. Read by a deploy." />
        <Box actor="Service group" ours={false} title="Sandbox" body="environment=dev. Read only with Sandbox only." />
      </div>
      <Wire label="each value encrypted with its own key" />
      <Box
        actor="Humanik Cloud"
        ours
        title="Read when a machine starts"
        body="Never during a running machine's life. Account-wide groups are not read: copy one to the service."
      />
      <Wire label="added by the platform" />
      <Box
        actor="Your app's environment"
        ours
        title="Your fields, then PORT, NODE_ENV, PATH, HOME and your build settings"
        body="Built from nothing. GITHUB_TOKEN is never passed. A line break in a value arrives as the two characters \n."
      />
    </Figure>
  );
}

// ============================================================
// Console frames
// ============================================================

/*
 * Simplified console screens. Not screenshots: the shapes and the labels of the real screens,
 * drawn in theme colours. One frame per step of the first-deploy walkthrough.
 */

const C = {
  fg: 'var(--color-fd-foreground)',
  mute: 'var(--color-fd-muted-foreground)',
  panel: 'var(--color-fd-muted)',
  line: 'var(--color-fd-border)',
  bg: 'var(--color-fd-background)',
  card: 'var(--color-fd-card)',
};

function Frame({ title, label, children }: { title: string; label: string; children: ReactNode }) {
  return (
    <figure className="not-prose my-6" role="group" aria-label={label}>
      <svg viewBox="0 0 400 250" className="h-auto w-full max-w-[560px]" role="img" aria-label={label}>
        <title>{label}</title>
        <rect x="1" y="1" width="398" height="248" rx="10" fill={C.card} stroke={C.line} />
        <rect x="1" y="1" width="398" height="28" rx="10" fill={C.panel} />
        <rect x="1" y="20" width="398" height="9" fill={C.panel} />
        <circle cx="16" cy="15" r="3.5" fill={C.line} />
        <circle cx="28" cy="15" r="3.5" fill={C.line} />
        <circle cx="40" cy="15" r="3.5" fill={C.line} />
        <text x="200" y="19" fontSize="11" textAnchor="middle" fill={C.mute}>
          {title}
        </text>
        {children}
      </svg>
    </figure>
  );
}

function Btn({ x, y, w, text, solid }: { x: number; y: number; w: number; text: string; solid?: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height="26" rx="13" fill={solid ? C.fg : C.bg} stroke={solid ? C.fg : C.line} />
      <text x={x + w / 2} y={y + 17} fontSize="12" fontWeight="600" textAnchor="middle" fill={solid ? C.bg : C.fg}>
        {text}
      </text>
    </g>
  );
}

function Field({ x, y, w, label, value }: { x: number; y: number; w: number; label: string; value: string }) {
  return (
    <g>
      <text x={x} y={y} fontSize="11" fill={C.mute}>
        {label}
      </text>
      <rect x={x} y={y + 5} width={w} height="24" rx="6" fill={C.bg} stroke={C.line} />
      <text x={x + 8} y={y + 21} fontSize="12" fill={C.fg} fontFamily="ui-monospace, monospace">
        {value}
      </text>
    </g>
  );
}

/** The ring that marks what to press. */
function Mark({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return <rect x={x - 4} y={y - 4} width={w + 8} height={h + 8} rx="15" fill="none" stroke={C.fg} strokeWidth="2" strokeDasharray="4 3" />;
}

type ConsoleStep = 'github' | 'add-new' | 'new-service' | 'form' | 'deployments' | 'live';

export function ConsoleFrame({ step }: { step: ConsoleStep }) {
  switch (step) {
    case 'github':
      return (
        <Frame title="Settings · Humanik Cloud" label="The Humanik Cloud settings page, with the GitHub card showing Not connected and a Connect GitHub button">
          <text x="20" y="58" fontSize="15" fontWeight="600" fill={C.fg}>Cloud account</text>
          <rect x="20" y="72" width="360" height="110" rx="10" fill={C.bg} stroke={C.line} />
          <text x="36" y="98" fontSize="14" fontWeight="600" fill={C.fg}>GitHub</text>
          <text x="364" y="98" fontSize="11" textAnchor="end" fill={C.mute}>Not connected</text>
          <text x="36" y="120" fontSize="12" fill={C.mute}>Connect a GitHub account to deploy</text>
          <text x="36" y="136" fontSize="12" fill={C.mute}>services from your repositories.</text>
          <Btn x={36} y={146} w={124} text="Connect GitHub" solid />
          <Mark x={36} y={146} w={124} h={26} />
          <text x="20" y="214" fontSize="11" fill={C.mute}>Needs settings:manage. Asks GitHub for the repo scope.</text>
        </Frame>
      );
    case 'add-new':
      return (
        <Frame title="Humanik Cloud" label="The Humanik Cloud page with the Add new menu open, showing Service and Project">
          <text x="20" y="60" fontSize="16" fontWeight="600" fill={C.fg}>Humanik Cloud</text>
          <Btn x={286} y={44} w={94} text="Add new ▾" solid />
          <rect x="250" y="78" width="130" height="64" rx="8" fill={C.bg} stroke={C.line} />
          <text x="266" y="100" fontSize="12" fill={C.fg}>Service</text>
          <text x="266" y="128" fontSize="12" fontWeight="600" fill={C.fg}>Project</text>
          <Mark x={258} y={114} w={114} h={20} />
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <rect x={20 + i * 76} y="82" width="68" height="44" rx="8" fill={C.panel} />
              <text x={28 + i * 76} y="100" fontSize="10" fill={C.mute}>{['Projects', 'Services', 'Running now'][i]}</text>
              <text x={28 + i * 76} y="118" fontSize="14" fontWeight="600" fill={C.fg}>{['0', '0', '0'][i]}</text>
            </g>
          ))}
          <rect x="20" y="160" width="360" height="70" rx="8" fill={C.panel} />
          <text x="200" y="190" fontSize="12" textAnchor="middle" fill={C.fg}>No projects yet</text>
          <text x="200" y="208" fontSize="11" textAnchor="middle" fill={C.mute}>A project groups services.</text>
        </Frame>
      );
    case 'new-service':
      return (
        <Frame title="New service" label="The New service dialog with Service type set to the web service type, Project set to quotebot, and a Continue button">
          <text x="20" y="58" fontSize="15" fontWeight="600" fill={C.fg}>New service</text>
          <text x="20" y="76" fontSize="11" fill={C.mute}>Create a service. You can put it in a project.</text>
          <Field x={20} y={98} w={360} label="Service type" value="Web Service ▾" />
          <Field x={20} y={146} w={360} label="Project" value="quotebot ▾" />
          <Btn x={286} y={202} w={94} text="Continue" solid />
          <Mark x={286} y={202} w={94} h={26} />
          <Btn x={196} y={202} w={80} text="Cancel" />
        </Frame>
      );
    case 'form':
      return (
        <Frame title="New web service" label="The New web service form: General with the service name, Code with the repository and branch and a note that new commits deploy automatically, Commands filled in from the repository, and a Create and deploy button">
          <text x="20" y="54" fontSize="15" fontWeight="600" fill={C.fg}>New web service</text>
          <Field x={20} y={74} w={170} label="Service name" value="quotebot-api" />
          <Field x={210} y={74} w={170} label="Repository" value="acme/quotebot" />
          <Field x={20} y={120} w={170} label="Branch" value="main ▾" />
          <text x="210" y="134" fontSize="10.5" fill={C.mute}>New commits to main deploy</text>
          <text x="210" y="148" fontSize="10.5" fill={C.mute}>automatically.</text>
          <rect x="20" y="164" width="360" height="34" rx="6" fill={C.panel} />
          <text x="30" y="178" fontSize="10.5" fill={C.mute}>Commands, read from the repository</text>
          <text x="30" y="192" fontSize="11" fill={C.fg} fontFamily="ui-monospace, monospace">npm ci · npm run build · npm start</text>
          <Btn x={258} y={212} w={122} text="Create and deploy" solid />
          <Mark x={258} y={212} w={122} h={26} />
        </Frame>
      );
    case 'deployments':
      return (
        <Frame title="quotebot-api · Deployments" label="The Deployments tab: one deploy marked Deploying with its commit, and the Manual deploy menu">
          <text x="20" y="58" fontSize="15" fontWeight="600" fill={C.fg}>Deployments</text>
          <Btn x={262} y={42} w={118} text="Manual deploy ▾" solid />
          <rect x="20" y="78" width="360" height="22" rx="4" fill={C.panel} />
          {['Deployment', 'Commit', 'Created', 'Status'].map((h, i) => (
            <text key={h} x={28 + i * 92} y="93" fontSize="10.5" fill={C.mute}>{h}</text>
          ))}
          <rect x="20" y="104" width="360" height="34" rx="6" fill={C.bg} stroke={C.line} />
          <text x="28" y="125" fontSize="11" fill={C.fg} fontFamily="ui-monospace, monospace">dep_8a41</text>
          <text x="120" y="125" fontSize="11" fill={C.fg} fontFamily="ui-monospace, monospace">3f9c2a7</text>
          <text x="212" y="125" fontSize="11" fill={C.mute}>just now</text>
          <text x="304" y="125" fontSize="11" fontWeight="600" fill={C.fg}>Deploying</text>
          <Mark x={300} y={112} w={70} h={18} />
          <text x="20" y="166" fontSize="11" fill={C.mute}>Open the row to see the deploy. Open Logs to watch</text>
          <text x="20" y="182" fontSize="11" fill={C.mute}>install and build as they happen.</text>
          <text x="20" y="214" fontSize="11" fill={C.mute}>Status: Waiting, Deploying, Deployed, Failed, Stopped.</text>
        </Frame>
      );
    case 'live':
      return (
        <Frame title="quotebot-api · Overview" label="The service Overview after the deploy: Running, and the Live at line with the public address and a copy button">
          <text x="20" y="58" fontSize="15" fontWeight="600" fill={C.fg}>quotebot-api</text>
          <circle cx="26" cy="76" r="4" fill={C.fg} />
          <text x="36" y="80" fontSize="11" fill={C.fg}>Running</text>
          <rect x="20" y="96" width="360" height="34" rx="10" fill={C.panel} />
          <text x="32" y="117" fontSize="11" fill={C.mute}>Live at</text>
          <text x="78" y="117" fontSize="11" fill={C.fg} fontFamily="ui-monospace, monospace">https://r7k2m9q4.humanikcloud.com</text>
          <Mark x={24} y={100} w={352} h={26} />
          <Btn x={20} y={150} w={118} text="Manual deploy ▾" solid />
          <text x="20" y="206" fontSize="11" fill={C.mute}>The address stays the same across deploys.</text>
        </Frame>
      );
  }
}
