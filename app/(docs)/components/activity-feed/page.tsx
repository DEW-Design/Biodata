"use client";

import { useState } from "react";
import type React from "react";
import { PageHeader } from "@/components/PageHeader";
import { ContextualConfigPanel } from "@/components/ContextualConfigPanel";
import { FeedItem, type FeedItemType } from "@/components/application/activity-feed/activity-feed";
import { ScaffoldCheckbox, ScaffoldLabel, SegmentedControl } from "@/components/scaffold/controls";
import { isFeatureEnabled } from "@/config/design-system.config";
import { useConfig } from "@/lib/config-context";

const Section = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex flex-col gap-4 rounded-xl border border-secondary bg-secondary p-6">
    <p className="w-full text-xs font-semibold tracking-widest text-quaternary uppercase text-balance">{label}</p>
    {children}
  </div>
);

const sectionToggles = [
  { key: "playground", label: "Component Playground" },
  { key: "feed", label: "A feed" },
  { key: "size", label: "Sizes" },
  { key: "attachments", label: "Attachment types" },
  { key: "labels", label: "Labels" },
  { key: "usage", label: "Usage" },
  { key: "figma", label: "Figma" },
];

// The real interface of components/application/activity-feed/activity-feed.tsx.
const itemProps = [
  { name: "id", type: "string | number", default: "required", note: "Not rendered. Use it as the React key when mapping over a feed." },
  { name: "user", type: "{ name, href, avatarUrl?, username?, status? }", default: "required", note: "The avatar, with an online or offline dot; the name as a link; an optional username line." },
  { name: "date", type: "string", default: "-", note: "Shown beside the name, in a <time> and used as its dateTime, so it is an ISO date." },
  { name: "action", type: "{ content, target?, href? }", default: "-", note: "What the person did. The target follows the sentence as a link, or as plain text when it has no href." },
  { name: "attachment", type: "{ name, size, type }", default: "-", note: "A file type icon with the file's name and size. type is jpg, txt, pdf or mp4." },
  { name: "labels", type: "{ name, color }[]", default: "-", note: "Small badges under the header. color is a badge colour." },
  { name: "comment", type: "string", default: "-", note: "Quoted text under the header." },
  { name: "message", type: "string", default: "-", note: "A message in a bordered speech-bubble box at the foot of the entry." },
  { name: "unseen", type: "boolean", default: "-", note: "A green dot in the top-right corner, with Unread for a screen reader." },
  { name: "connector", type: "boolean", default: "-", note: "A dotted line below the avatar joining the entry to the next one, with the space beneath it." },
  { name: "size", type: '"sm" | "md"', default: '"md"', note: "The avatar's size." },
];

const OLIVIA = { name: "Olivia Wyatt", href: "#" };
const PHOENIX = { name: "Phoenix Baker", href: "#" };
const LANA = { name: "Lana Steiner", href: "#" };
const MAYA = { name: "Maya Dewitt", href: "#" };

const MIXED: FeedItemType[] = [
  { id: 1, user: { ...OLIVIA, status: "online" }, date: "2026-12-07", unseen: true, action: { content: "added the dataset", target: "coorong_birds_2026.xlsx", href: "#" }, labels: [{ name: "Upload", color: "brand" }, { name: "Added", color: "success" }] },
  { id: 2, user: { ...PHOENIX, status: "offline" }, date: "2026-12-06", action: { content: "commented on", target: "Coorong Wetlands Bird Monitoring", href: "#" }, comment: "The roost counts in the second sheet look low for the north lagoon; can we check them against the field notes?" },
  { id: 3, user: LANA, date: "2026-12-05", action: { content: "attached a file to", target: "Cleland Stringybark Woodland", href: "#" }, attachment: { name: "Autumn 2024 burn extent.pdf", size: "1.1 MB", type: "pdf" } },
  { id: 4, user: MAYA, date: "2026-12-04", action: { content: "asked for a decision on", target: "a data licence request", href: "#" }, message: "Naracoorte Caves National Park is waiting for approval before the end of the month." },
];

/** A feed: every entry but the last is joined to the next by the dotted connector. */
function Feed({ items, size }: { items: FeedItemType[]; size?: "sm" | "md" }) {
  return (
    <div className="flex flex-col">
      {items.map((item, i) => (
        <FeedItem key={item.id} {...item} size={size} connector={i < items.length - 1} />
      ))}
    </div>
  );
}

export default function ActivityFeedPage() {
  const { config: liveConfig } = useConfig();
  const config = liveConfig["activity-feed"];

  const defaults = { size: "md" as "sm" | "md", status: "online" as "online" | "offline" | "none", unseen: true, connector: false, action: true, attachment: false, labels: true, comment: false, message: false };
  const [size, setSize] = useState(defaults.size);
  const [status, setStatus] = useState(defaults.status);
  const [unseen, setUnseen] = useState(defaults.unseen);
  const [connector, setConnector] = useState(defaults.connector);
  const [action, setAction] = useState(defaults.action);
  const [attachment, setAttachment] = useState(defaults.attachment);
  const [labels, setLabels] = useState(defaults.labels);
  const [comment, setComment] = useState(defaults.comment);
  const [message, setMessage] = useState(defaults.message);

  const isDefault = size === defaults.size && status === defaults.status && unseen === defaults.unseen && connector === defaults.connector && action === defaults.action && attachment === defaults.attachment && labels === defaults.labels && comment === defaults.comment && message === defaults.message;
  const resetPreview = () => {
    setSize(defaults.size);
    setStatus(defaults.status);
    setUnseen(defaults.unseen);
    setConnector(defaults.connector);
    setAction(defaults.action);
    setAttachment(defaults.attachment);
    setLabels(defaults.labels);
    setComment(defaults.comment);
    setMessage(defaults.message);
  };

  return (
    <div className="prose-doc">
      <PageHeader
        section="Components"
        title="Activity feed"
        description="One entry of a feed of what people did: their avatar and name, when, what they did and to what, and optionally a file, labels, a quoted comment or a message. Entries are joined by a dotted line. Brought in from Untitled UI (OVR-032)."
        actions={<ContextualConfigPanel slug="activity-feed" title="Activity feed" sections={sectionToggles} />}
      />

      {isFeatureEnabled(config, "playground") && (
        <>
          <h2 className="text-balance">Component Playground</h2>
          <p className="text-balance">Live instance. The people are the design system&apos;s placeholders; the controls turn each part of the entry on and off.</p>
          <div className="overflow-hidden rounded-2xl border border-secondary shadow-xs">
            <div className="grid md:grid-cols-[1fr_300px]">
              <div
                className="relative flex min-h-[320px] flex-col items-center justify-center bg-primary_alt p-12"
                style={{ backgroundImage: "radial-gradient(var(--ui-border-secondary) 1px, transparent 1px)", backgroundSize: "20px 20px" }}
              >
                <div className="w-full max-w-md rounded-xl bg-primary p-6 shadow-md">
                  <FeedItem
                    id="playground"
                    size={size}
                    unseen={unseen}
                    connector={connector}
                    user={{ ...OLIVIA, status: status === "none" ? undefined : status }}
                    date="2026-12-07"
                    action={action ? { content: "added the dataset", target: "coorong_birds_2026.xlsx", href: "#" } : undefined}
                    attachment={attachment ? { name: "coorong_birds_2026.xlsx", size: "412 KB", type: "txt" } : undefined}
                    labels={labels ? [{ name: "Upload", color: "brand" }, { name: "Added", color: "success" }] : undefined}
                    comment={comment ? "The roost counts in the second sheet look low for the north lagoon." : undefined}
                    message={message ? "Naracoorte Caves National Park is waiting for approval before the end of the month." : undefined}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-5 border-l border-secondary bg-primary p-6">
                <div className="flex items-baseline justify-between">
                  <p className="text-xs font-semibold tracking-widest text-quaternary uppercase text-balance">Controls</p>
                  <button type="button" onClick={resetPreview} disabled={isDefault} className="text-xs font-medium text-brand-secondary transition-opacity hover:text-brand-secondary_hover disabled:opacity-40">
                    Reset
                  </button>
                </div>

                <div className="flex flex-col gap-1.5">
                  <ScaffoldLabel>Avatar size</ScaffoldLabel>
                  <SegmentedControl
                    options={[
                      { key: "sm", label: "sm" },
                      { key: "md", label: "md" },
                    ]}
                    value={size}
                    onChange={setSize}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <ScaffoldLabel>Status</ScaffoldLabel>
                  <SegmentedControl
                    options={[
                      { key: "online", label: "Online" },
                      { key: "offline", label: "Offline" },
                      { key: "none", label: "None" },
                    ]}
                    value={status}
                    onChange={setStatus}
                  />
                </div>

                <div className="flex flex-col gap-3">
                  <ScaffoldCheckbox label="Unseen" checked={unseen} onChange={setUnseen} />
                  <ScaffoldCheckbox label="Connector" checked={connector} onChange={setConnector} />
                  <ScaffoldCheckbox label="Action" checked={action} onChange={setAction} />
                  <ScaffoldCheckbox label="Attachment" checked={attachment} onChange={setAttachment} />
                  <ScaffoldCheckbox label="Labels" checked={labels} onChange={setLabels} />
                  <ScaffoldCheckbox label="Comment" checked={comment} onChange={setComment} />
                  <ScaffoldCheckbox label="Message" checked={message} onChange={setMessage} />
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {isFeatureEnabled(config, "feed") && (
        <>
          <h2 className="text-balance">A feed</h2>
          <p className="text-balance">
            Map over the entries and give every one but the last <code>connector</code>, so the dotted line joins them. The first is unread and has an online status, the second an offline one; the others show an attachment and a message.
          </p>
          <Section label="Four entries joined by the connector">
            <div className="w-full max-w-lg">
              <Feed items={MIXED} />
            </div>
          </Section>
        </>
      )}

      {isFeatureEnabled(config, "size") && (
        <>
          <h2 className="text-balance">Sizes</h2>
          <p className="text-balance">
            <code>size</code> is the avatar&apos;s: <code>sm</code> or <code>md</code>. The text does not change.
          </p>
          <Section label="size=&quot;sm&quot;">
            <div className="w-full max-w-lg">
              <Feed size="sm" items={MIXED.slice(0, 2)} />
            </div>
          </Section>
        </>
      )}

      {isFeatureEnabled(config, "attachments") && (
        <>
          <h2 className="text-balance">Attachment types</h2>
          <p className="text-balance">
            <code>type</code> picks the file icon: jpg, txt, pdf or mp4. A long file name wraps inside its column instead of stretching the entry.
          </p>
          <Section label="jpg, txt, pdf, mp4">
            <div className="w-full max-w-lg">
              <Feed items={(["jpg", "txt", "pdf", "mp4"] as const).map((type, i) => ({ id: type, user: i % 2 ? PHOENIX : OLIVIA, date: "2026-12-07", attachment: { name: `survey_notes.${type}`, size: `${i + 1}.${i} MB`, type } }))} />
            </div>
          </Section>
        </>
      )}

      {isFeatureEnabled(config, "labels") && (
        <>
          <h2 className="text-balance">Labels</h2>
          <p className="text-balance">
            Each label is a small <code>Badge</code>, so its colour is a badge colour. The row wraps when it does not fit.
          </p>
          <Section label="brand, gray, success, warning, error">
            <div className="w-full max-w-lg">
              <FeedItem
                id="labels"
                user={LANA}
                date="2026-12-07"
                action={{ content: "tagged", target: "BD-5039", href: "#" }}
                labels={[
                  { name: "Brand", color: "brand" },
                  { name: "Gray", color: "gray" },
                  { name: "Success", color: "success" },
                  { name: "Warning", color: "warning" },
                  { name: "Error", color: "error" },
                ]}
              />
            </div>
          </Section>
        </>
      )}

      <h2 className="text-balance">API</h2>
      <p className="text-balance">
        <code>FeedItem</code> is one entry; a feed is the list you map over, so there is no wrapper. <code>FeedItemType</code> is the entry&apos;s data, exported so a list can be typed.
      </p>
      <table className="token-table mt-4">
        <thead>
          <tr>
            <th>Prop</th>
            <th>Type</th>
            <th>Default</th>
            <th>What it does</th>
          </tr>
        </thead>
        <tbody>
          {itemProps.map((p) => (
            <tr key={p.name}>
              <td><code>{p.name}</code></td>
              <td><code style={{ fontSize: "11px" }}>{p.type}</code></td>
              <td><code>{p.default}</code></td>
              <td style={{ color: "var(--ui-text-secondary)" }}>{p.note}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2 className="text-balance">Behaviour</h2>
      <ul className="text-balance">
        <li>
          <strong>Links.</strong> The name and the action&apos;s target are links; the target is plain text when it has no <code>href</code>, not a button that does nothing. Their hit areas are off inside the header so they do not overlap (CONTRACTS 2.16).
        </li>
        <li>
          <strong>Unread.</strong> The green dot is decoration; a screen reader hears &quot;Unread&quot;.
        </li>
        <li>
          <strong>Changes from the ingested source</strong> (OVR-032): the dotted line takes <code>stroke-border-primary</code>, which is defined in <code>globals.css</code> (it compiled to nothing and drew black); the content column and the file name carry <code>min-w-0</code> and <code>break-words</code> so a long
          file name does not stretch the entry; the labels wrap; the avatar has no photo by default and shows its placeholder.
        </li>
        <li>
          <strong>Open.</strong> The controls inside are the ingested 20px small badge and link, not 40px targets; <code>AuditFeed</code> (a record&apos;s Audit Log) could be rebuilt on <code>FeedItem</code>; the notifications popover could move onto this component. Each is for the designer.
        </li>
      </ul>

      {isFeatureEnabled(config, "usage") && (
        <>
          <h2 className="text-balance">Usage</h2>
          <pre className="overflow-x-auto rounded-xl border border-secondary bg-secondary p-5">
            <code className="font-mono text-[13px] text-secondary">
{`import { FeedItem, type FeedItemType } from "@/components/application/activity-feed/activity-feed";

const items: FeedItemType[] = [
  {
    id: 1,
    user: { name: "Olivia Wyatt", href: "/users/olivia", status: "online" },
    date: "2026-12-07",
    unseen: true,
    action: { content: "added the dataset", target: "coorong_birds_2026.xlsx", href: "/datasets/1" },
    labels: [{ name: "Upload", color: "brand" }],
  },
];

<div className="flex flex-col">
  {items.map((item, i) => (
    <FeedItem key={item.id} {...item} connector={i < items.length - 1} />
  ))}
</div>`}
            </code>
          </pre>
        </>
      )}

      {isFeatureEnabled(config, "figma") && (
        <>
          <h2 className="text-balance">Figma</h2>
          <p className="text-balance">No linked Figma file yet. This component came from the Untitled UI CLI, not from a Figma design.</p>
        </>
      )}
    </div>
  );
}
