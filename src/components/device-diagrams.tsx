import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/**
 * Diagrams for the Devices section.
 *
 * Same grammar as `diagrams.tsx`: a filled marker is HumanikOS, an outlined one
 * is somewhere we do not own. On this section that grammar carries the argument
 * rather than just decorating it, because the customer's machine is the only
 * outlined box in the transport figure and it is also the only box that opens a
 * connection. The picture says "we cannot reach in" before the prose does.
 *
 * `BoardNodes` deliberately reproduces the real node styling from the command
 * board (`OfficeNode.tsx`): the asymmetric corner radii, the sky and purple
 * borders, the laptop and cloud marks. A figure that approximates the UI is
 * worse than no figure, because the reader compares it to their screen.
 */

// ============================================================
// Primitives
// ============================================================

function Figure({
  caption,
  label,
  children,
}: {
  caption?: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <figure className="not-prose my-8" role="group" aria-label={label}>
      {children}
      {caption ? (
        <figcaption className="mt-3 text-xs leading-relaxed text-fd-muted-foreground">
          {caption}
        </figcaption>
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
        className={cn(
          'size-1.5 rounded-full',
          ours ? 'bg-fd-foreground' : 'border border-fd-muted-foreground/60',
        )}
      />
      {children}
    </span>
  );
}

function Wire({ label, note }: { label?: string; note?: string }) {
  return (
    <div className="flex items-stretch gap-3 ps-[7px]">
      <div className="w-px shrink-0 bg-fd-border" aria-hidden />
      <div className="py-1.5">
        {label ? (
          <p className="text-[11px] leading-snug text-fd-muted-foreground">{label}</p>
        ) : null}
        {note ? (
          <p className="mt-0.5 font-mono text-[10px] leading-snug text-fd-muted-foreground/70">
            {note}
          </p>
        ) : null}
      </div>
    </div>
  );
}

function Node({
  actor,
  ours,
  title,
  body,
}: {
  actor: string;
  ours: boolean;
  title: string;
  body: string;
}) {
  return (
    <div
      className={cn(
        'rounded-lg border p-3.5',
        ours ? 'border-fd-foreground/25 bg-fd-card' : 'border-dashed border-fd-border bg-fd-muted/40',
      )}
    >
      <Actor ours={ours}>{actor}</Actor>
      <p className="mt-1.5 text-sm font-medium text-fd-foreground">{title}</p>
      <p className="mt-1 text-xs leading-relaxed text-fd-muted-foreground">{body}</p>
    </div>
  );
}

// ============================================================
// One job, end to end
// ============================================================

interface Hop {
  actor: string;
  ours: boolean;
  title: string;
  body: string;
  wire?: string;
  note?: string;
}

const HOPS: Hop[] = [
  {
    actor: 'Humanik Cloud',
    ours: true,
    title: 'Work appears for a huma',
    body: 'Somebody messages it, a schedule fires, or a workflow reaches a step. The huma thinks with your machine, so this job has to get there.',
    wire: 'first, look up where that machine currently is',
    note: 'GET device:{deviceId} -> instanceId',
  },
  {
    actor: 'The pointer',
    ours: true,
    title: 'One instance holds the connection',
    body: 'Your machine is connected to exactly one gateway instance, and only that instance can reach it. The lookup returns which one.',
    wire: 'subscribe to the answer channel, then add the job to that instance mailbox',
    note: 'SUBSCRIBE reply:{jobId}  ->  XADD relay:inbox:{instanceId}',
  },
  {
    actor: 'Ingress gateway',
    ours: true,
    title: 'The instance reads its mailbox',
    body: 'A stream, read by a consumer group, so the job is handed to one reader and no other instance can also run it.',
    wire: 'down the connection your machine opened',
    note: 'ws.send(job)',
  },
  {
    actor: 'Your machine',
    ours: false,
    title: 'The daemon runs the job',
    body: 'It intersects what the job asks for with what you allowed, runs it locally, and streams the output back without reading it.',
    wire: 'output, in pieces, as it is produced',
    note: 'chunk frames',
  },
  {
    actor: 'Ingress gateway',
    ours: true,
    title: 'Each piece is published',
    body: 'Upward is a broadcast on a channel named for this one job. Nothing is stored, because the listener was already there before the job was sent.',
    wire: 'to whoever asked for this job',
    note: 'PUBLISH reply:{jobId}',
  },
  {
    actor: 'Humanik Cloud',
    ours: true,
    title: 'The answer arrives where it was needed',
    body: 'The pieces are assembled into the shape the caller expected, and the huma carries on with its turn.',
  },
];

export function DeviceTransport() {
  return (
    <Figure
      label="How one job reaches your machine and the answer comes back"
      caption="Your machine is the only box here we do not own, and it is the only one that opens a connection. Everything else is a consequence of that."
    >
      <div className="flex flex-col">
        {HOPS.map((hop, i) => (
          <div key={hop.title}>
            <Node actor={hop.actor} ours={hop.ours} title={hop.title} body={hop.body} />
            {i < HOPS.length - 1 ? <Wire label={hop.wire} note={hop.note} /> : null}
          </div>
        ))}
      </div>
    </Figure>
  );
}

// ============================================================
// Down is a stream, up is a broadcast
// ============================================================

const DIRECTIONS = [
  {
    dir: 'Down',
    what: 'Jobs',
    mechanism: 'A stream',
    why: 'The reader might not be there. A gateway instance can be restarting or mid deploy at the moment a job is sent, and a stream holds the entry until something reads it. It also hands each entry to exactly one reader, which a broadcast cannot do: fanning a job out would run it several times, and an agent turn has side effects.',
  },
  {
    dir: 'Up',
    what: 'Answers',
    mechanism: 'A broadcast',
    why: 'The listener is always there, because whoever sent the job subscribed before sending it. Nothing needs to be stored, so nothing is. The cost is that a broadcast cannot be replayed.',
  },
];

export function TransportDirections() {
  return (
    <Figure
      label="Why the two directions use different mechanisms"
      caption="They are never swapped. Each direction uses the mechanism whose guarantee matches what is actually true about the receiver."
    >
      <div className="grid gap-2 sm:grid-cols-2">
        {DIRECTIONS.map(({ dir, what, mechanism, why }) => (
          <div key={dir} className="rounded-lg border border-fd-foreground/25 bg-fd-card p-3.5">
            <Actor ours>
              {dir} &middot; {what}
            </Actor>
            <p className="mt-1.5 text-sm font-medium text-fd-foreground">{mechanism}</p>
            <p className="mt-1 text-xs leading-relaxed text-fd-muted-foreground">{why}</p>
          </div>
        ))}
      </div>
    </Figure>
  );
}

// ============================================================
// Two registries
// ============================================================

const PLANES = [
  {
    plane: 'Routing',
    question: 'Which instance holds this machine?',
    written: 'By the gateway instance holding the socket, every 25 seconds',
    keys: ['device:{deviceId} -> instanceId', 'device:{deviceId}:caps'],
    ttl: '90 seconds',
    broken: 'Machines become unreachable',
  },
  {
    plane: 'Fleet',
    question: 'How many gateway instances exist, and how loaded are they?',
    written: 'By each instance about itself, every 10 seconds',
    keys: ['machines:{serviceId}:{instanceId}', 'machines:{serviceId}:active'],
    ttl: '30 seconds',
    broken: 'The fleet is sized wrongly. Machines keep working',
  },
];

export function DeviceRegistries() {
  return (
    <Figure
      label="The two registries a gateway instance writes to"
      caption="Both are heartbeats and they answer different questions. Confusing them is the most common wrong conclusion about this system."
    >
      <div className="grid gap-2 sm:grid-cols-2">
        {PLANES.map(({ plane, question, written, keys, ttl, broken }) => (
          <div key={plane} className="rounded-lg border border-fd-foreground/25 bg-fd-card p-3.5">
            <Actor ours>{plane} registry</Actor>
            <p className="mt-1.5 text-sm font-medium text-fd-foreground">{question}</p>
            <dl className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-fd-muted-foreground">
              <div>
                <dt className="inline font-medium text-fd-foreground">Written </dt>
                <dd className="inline">{written}</dd>
              </div>
              <div>
                <dt className="inline font-medium text-fd-foreground">Expires after </dt>
                <dd className="inline">{ttl}</dd>
              </div>
              <div>
                <dt className="inline font-medium text-fd-foreground">If it stops </dt>
                <dd className="inline">{broken}</dd>
              </div>
            </dl>
            <ul className="mt-2.5 space-y-1">
              {keys.map((k) => (
                <li
                  key={k}
                  className="truncate rounded border border-fd-border bg-fd-muted/50 px-1.5 py-1 font-mono text-[10px] text-fd-muted-foreground"
                >
                  {k}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Figure>
  );
}

// ============================================================
// One turn, two places
// ============================================================

export function ToolSplit() {
  return (
    <Figure
      label="Where each half of a turn runs"
      caption="One agent, one turn, two places. It cannot tell them apart, and it does not need to: they are all tools with names."
    >
      <div className="rounded-lg border border-dashed border-fd-border bg-fd-muted/40 p-3.5">
        <Actor ours={false}>Your machine</Actor>
        <p className="mt-1.5 text-sm font-medium text-fd-foreground">
          The agent thinks here, and does the local half here
        </p>
        <ul className="mt-2 space-y-1 text-xs leading-relaxed text-fd-muted-foreground">
          <li>Reads and writes files, inside a folder humanikd derives</li>
          <li>Uses the connectors you signed this machine into</li>
          <li>Bounded by the ceiling in your config, which nothing upstream can widen</li>
        </ul>
      </div>

      <div className="flex items-stretch gap-3 ps-[7px]">
        <div className="w-px shrink-0 bg-fd-border" aria-hidden />
        <div className="py-2">
          <p className="text-[11px] leading-snug text-fd-muted-foreground">
            mid turn, the agent calls a Humanik tool. The call goes up, not sideways
          </p>
          <p className="mt-0.5 font-mono text-[10px] leading-snug text-fd-muted-foreground/70">
            tool_call -&gt; gateway -&gt; Humanik Cloud, where the huma runs -&gt; tool_result
          </p>
        </div>
      </div>

      <div className="rounded-lg border border-fd-foreground/25 bg-fd-card p-3.5">
        <Actor ours>Humanik Cloud</Actor>
        <p className="mt-1.5 text-sm font-medium text-fd-foreground">
          The credentialed half runs where the huma runs
        </p>
        <ul className="mt-2 space-y-1 text-xs leading-relaxed text-fd-muted-foreground">
          <li>On managed agents, a plugin call runs in a fresh process that reads the secret for that one call</li>
          <li>On an office, the office makes the call with the credential it holds</li>
          <li>Checked against the huma&apos;s roles, not your ceiling. Only the response travels back</li>
        </ul>
      </div>

      <div className="mt-2 rounded-lg border border-dashed border-fd-border px-3.5 py-2.5 text-xs leading-relaxed text-fd-muted-foreground">
        The agent waits on its own turn while this happens, and picks up exactly where it
        left off when the result arrives. No key is ever written to your machine.
      </div>
    </Figure>
  );
}

// ============================================================
// The bridge: the huma's tools on your machine
// ============================================================

export function ToolBridge() {
  return (
    <Figure
      label="How the huma's Humanik tools become tools on your machine"
      caption="The tools belong to the huma, in Humanik Cloud. An agent on your machine reaches them through the bridge, and every call runs where the huma runs."
    >
      <div className="rounded-lg border border-fd-foreground/25 bg-fd-card p-3.5">
        <Actor ours>Humanik Cloud, where the huma runs</Actor>
        <p className="mt-1.5 text-sm font-medium text-fd-foreground">The tools this run may use</p>
        <ul className="mt-2 space-y-1 text-xs leading-relaxed text-fd-muted-foreground">
          <li>The tools Humanik ships: contacts, conversations, calendars, files, HumaChat and the rest</li>
          <li>The huma&apos;s plugins</li>
          <li>The credentials those tools use, kept in Humanik Cloud: in the huma&apos;s vault, or in its office</li>
        </ul>
      </div>

      <Wire
        label="with every turn that runs on your machine: each tool's name, description and parameters, never a credential"
        note="the run's tool list"
      />

      <div className="rounded-lg border border-dashed border-fd-border bg-fd-muted/40 p-3.5">
        <Actor ours={false}>Your machine</Actor>
        <p className="mt-1.5 text-sm font-medium text-fd-foreground">
          humanikd starts a local MCP server for the turn
        </p>
        <ul className="mt-2 space-y-1 text-xs leading-relaxed text-fd-muted-foreground">
          <li>
            Named <span className="font-mono">hos</span>. The agent sees each Humanik tool as{' '}
            <span className="font-mono">mcp__hos__</span>
            <span className="italic">tool name</span>
          </li>
          <li>Next to the agent&apos;s own local tools and the connectors you set up on this machine</li>
          <li>Exists only for that turn</li>
        </ul>
      </div>

      <Wire
        label="when the agent calls one, the call goes back up and runs in Humanik Cloud; only the result comes down"
        note="tool request -> Humanik Cloud -> tool result"
      />

      <div className="rounded-lg border border-fd-foreground/25 bg-fd-card p-3.5">
        <Actor ours>Humanik Cloud, where the huma runs</Actor>
        <p className="mt-1.5 text-sm font-medium text-fd-foreground">The tool runs where its credentials are</p>
        <p className="mt-1 text-xs leading-relaxed text-fd-muted-foreground">
          On managed agents, the Humanik API runs a Humanik tool, and a fresh process runs each plugin
          call. On an office, the office runs it. The same checks apply as to any other call.
        </p>
      </div>
    </Figure>
  );
}

// ============================================================
// One tool call, end to end, on each workplace
// ============================================================

const MANAGED_CALL_HOPS: Hop[] = [
  {
    actor: 'Managed agents',
    ours: true,
    title: 'A turn starts for a huma that thinks with your machine',
    body: "The run opens on managed agents. The agent loop reads the huma's Thinks with setting, finds the machine among the workspace's machines, and checks that it is online.",
    wire: 'onto the queue of the gateway instance holding your connection',
    note: 'queue: one per gateway instance',
  },
  {
    actor: 'Gateway',
    ours: true,
    title: 'The turn goes down your connection',
    body: 'The gateway instance reads its queue and sends the turn down the connection your machine opened. It does not read what it carries.',
    wire: 'down the connection',
  },
  {
    actor: 'Your machine',
    ours: false,
    title: 'humanikd starts the agent with the hos tools bridged in',
    body: "A local MCP server named hos lists the tools this run may use. The agent works with your local tools and Humanik's tools together.",
    wire: 'the agent calls a Humanik tool: a request goes up the same connection',
    note: 'tool name + arguments only, no identity, no credential',
  },
  {
    actor: 'Gateway and Redis',
    ours: true,
    title: "The request is published on the turn's answer channel",
    body: 'Everything coming up from your machine uses one channel per turn, which the agent loop was already listening on.',
    wire: 'to the agent loop',
  },
  {
    actor: 'Agent loop',
    ours: true,
    title: 'It runs the call like any other tool call in the run',
    body: 'The huma and the workspace are taken from the run, never from your machine. A Humanik tool goes to the Humanik API; a plugin tool goes to the tool run layer.',
    wire: 'to the Humanik API, or the tool run layer',
  },
  {
    actor: 'Humanik API or tool run layer',
    ours: true,
    title: "The tool is checked against the huma's roles, then runs",
    body: 'A plugin call runs in a fresh process that reads its secret for that one call and then exits. Only the result leaves.',
    wire: 'the result goes back down the queue and the gateway',
  },
  {
    actor: 'Your machine',
    ours: false,
    title: 'The agent carries on in the same turn',
    body: 'It reads the result and keeps working. It can call more Humanik tools, or local ones, as many times as the turn needs.',
    wire: 'when it finishes, the answer goes up the answer channel',
  },
  {
    actor: 'Managed agents',
    ours: true,
    title: "The answer is the huma's reply",
    body: 'It is saved and posted like any other reply, and the run records that it thought on your machine.',
  },
];

const OFFICE_CALL_HOPS: Hop[] = [
  {
    actor: 'Office',
    ours: true,
    title: 'A turn starts for a huma on an office that thinks with your machine',
    body: 'The office asks the Humanik API to run the turn on the machine, with the conversation so far.',
    wire: 'to the Humanik API',
  },
  {
    actor: 'Humanik API',
    ours: true,
    title: 'It picks the machine and prepares the turn',
    body: "The machine is taken from the workspace's machines, never from the office's request, and must be online. The office is identified from its own credentials, and its tool list is attached to the turn.",
    wire: 'onto the queue of the gateway instance holding your connection',
    note: 'queue: one per gateway instance',
  },
  {
    actor: 'Gateway',
    ours: true,
    title: 'The turn goes down your connection',
    body: 'The gateway instance reads its queue and sends the turn down the connection your machine opened. It does not read what it carries.',
    wire: 'down the connection',
  },
  {
    actor: 'Your machine',
    ours: false,
    title: 'humanikd starts the agent with the hos tools bridged in',
    body: "A local MCP server named hos holds the office's tools for this turn. The agent works with your local tools and the office's tools together.",
    wire: 'the agent calls a Humanik tool: a request goes up the same connection',
    note: 'tool name + arguments only, no identity, no credential',
  },
  {
    actor: 'Gateway and Redis',
    ours: true,
    title: "The request is published on the turn's answer channel",
    body: 'Everything coming up from your machine uses one channel per turn, which the Humanik API was already listening on.',
    wire: 'to the Humanik API',
  },
  {
    actor: 'Humanik API',
    ours: true,
    title: 'It sends the call to the office the turn belongs to',
    body: 'The office is taken from the turn, never from anything your machine sent.',
    wire: 'to the office',
  },
  {
    actor: 'Office',
    ours: true,
    title: "The tool runs with the office's credentials",
    body: 'The same tool the office uses for its own agent. Only the result leaves the office.',
    wire: 'the result goes back through the Humanik API, the queue and the gateway',
  },
  {
    actor: 'Your machine',
    ours: false,
    title: 'The agent carries on in the same turn',
    body: 'It reads the result and keeps working, with more Humanik tools or local ones, as many times as the turn needs.',
    wire: 'when it finishes, the answer goes up the answer channel',
  },
  {
    actor: 'Office',
    ours: true,
    title: 'The office posts the reply',
    body: 'To the office, the whole turn looks like one answer from its model. It is saved and posted like any other reply.',
  },
];

export function ToolCallFlow({ place = 'managed' }: { place?: 'managed' | 'office' }) {
  const hops = place === 'office' ? OFFICE_CALL_HOPS : MANAGED_CALL_HOPS;
  return (
    <Figure
      label={
        place === 'office'
          ? 'One Humanik tool call made by an agent on your machine, for a huma on an office'
          : 'One Humanik tool call made by an agent on your machine, for a huma on managed agents'
      }
      caption="Your machine is the only box we do not own. It opens the only connection, and the only things that cross it are the turn, tool requests and their results."
    >
      <div className="flex flex-col">
        {hops.map((hop, i) => (
          <div key={hop.title + i}>
            <Node actor={hop.actor} ours={hop.ours} title={hop.title} body={hop.body} />
            {i < hops.length - 1 ? <Wire label={hop.wire} note={hop.note} /> : null}
          </div>
        ))}
      </div>
    </Figure>
  );
}

// ============================================================
// The two places, and the three ways an agent acts
// ============================================================

export function WhereToolsRun() {
  return (
    <Figure
      label="The two places an agent on your machine works across, and the three ways it acts"
      caption="One agent, two places. Local work stays on your machine; Humanik's tools run in Humanik Cloud, where the huma runs and where the credentials already are."
    >
      <div className="rounded-lg border border-dashed border-fd-border bg-fd-muted/40 p-3.5">
        <Actor ours={false}>Your machine</Actor>
        <p className="mt-1.5 text-sm font-medium text-fd-foreground">
          The agent runs here, and acts in three ways
        </p>
        <ul className="mt-2 space-y-2 text-xs leading-relaxed text-fd-muted-foreground">
          <li>
            <span className="font-mono text-fd-foreground">1 · local tools</span>: reads and
            writes files and runs the connectors you signed in, on this machine, bounded by
            your ceiling. Nothing leaves.
          </li>
          <li>
            <span className="font-mono text-fd-foreground">2 · a turn from the cloud</span>:
            the turn is sent down, the agent runs it here, and the answer goes back up. This is
            the turn itself.
          </li>
          <li>
            <span className="font-mono text-fd-foreground">3 · Humanik tools</span>: the agent
            calls a tool it does not hold (<span className="font-mono">mcp__hos__…</span>); the
            call goes up to Humanik Cloud and runs where the huma runs.
          </li>
        </ul>
      </div>

      <Wire
        label="only mode 3 leaves your machine mid turn: a tool request carrying a name and arguments, never a credential and never who you are"
        note="tool request -> gateway -> Humanik Cloud, where the huma runs"
      />

      <div className="rounded-lg border border-fd-foreground/25 bg-fd-card p-3.5">
        <Actor ours>Humanik Cloud, where the huma runs</Actor>
        <p className="mt-1.5 text-sm font-medium text-fd-foreground">
          The huma&apos;s tools, reached two ways
        </p>
        <ul className="mt-2 space-y-1 text-xs leading-relaxed text-fd-muted-foreground">
          <li>On managed agents: the Humanik API runs Humanik tools, and a fresh process runs each plugin call</li>
          <li>On an office: the office runs them, with the credentials it holds</li>
          <li>Either way the call is checked in Humanik Cloud, and only the result travels</li>
        </ul>
      </div>
    </Figure>
  );
}

// ============================================================
// The command board
// ============================================================

function CloudMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M17.5 19a4.5 4.5 0 0 0 0-9h-1.8A7 7 0 1 0 4 16.9" />
      <path d="M4 16.9h13.5" />
    </svg>
  );
}

function LaptopMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3 5h18v11H3z" />
      <path d="M1.5 19h21" />
    </svg>
  );
}

export function BoardNodes() {
  return (
    <Figure
      label="How an office appears on the command board when it thinks with your machine"
      caption="Both states are marked, not only the exception. An unmarked node would leave you unable to tell an ordinary office from one whose mark failed to load."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <div className="rounded-2xl border border-purple-500/70 bg-fd-card p-3">
            <div className="flex items-center gap-1.5">
              <span className="text-purple-400">
                <CloudMark />
              </span>
              <p className="text-sm font-medium text-fd-foreground">Dispatch</p>
            </div>
            <p className="mt-2 text-[11px] text-fd-muted-foreground">
              Model
              <span className="ms-1.5 font-mono text-fd-foreground">claude-opus-5</span>
            </p>
          </div>
          <ul className="mt-2.5 space-y-1 text-xs leading-relaxed text-fd-muted-foreground">
            <li>Soft rectangle, purple outline</li>
            <li>Cloud mark, muted, because this is the ordinary case</li>
            <li>The model row names the model</li>
          </ul>
        </div>

        <div>
          <div className="rounded-tl-[1.75rem] rounded-br-[1.75rem] rounded-bl-none rounded-tr-none border border-sky-500/70 bg-fd-card p-3">
            <div className="flex items-center gap-1.5">
              <span className="text-sky-400">
                <LaptopMark />
              </span>
              <p className="text-sm font-medium text-fd-foreground">Dispatch</p>
            </div>
            <p className="mt-2 text-[11px] text-fd-muted-foreground">
              Model &middot; your machine
              <span className="ms-1.5 font-mono text-fd-foreground">studio-mac-mini</span>
            </p>
          </div>
          <ul className="mt-2.5 space-y-1 text-xs leading-relaxed text-fd-muted-foreground">
            <li>Two corners cut square, sky outline</li>
            <li>Laptop mark, accented, because this changes what to expect</li>
            <li>The model row names the machine, and says whose it is</li>
          </ul>
        </div>
      </div>

      <div className="mt-3 rounded-lg border border-dashed border-fd-border px-3.5 py-2.5 text-xs leading-relaxed text-fd-muted-foreground">
        Shape carries the difference as well as colour, so the two are still
        distinguishable to a reader who cannot separate blue from purple.
      </div>
    </Figure>
  );
}
