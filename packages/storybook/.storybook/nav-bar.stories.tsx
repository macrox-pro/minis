import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  IconArchive,
  IconBookmark,
  IconDots,
  IconHome,
  IconInbox,
  IconSearch,
  IconShare,
  IconUser,
} from '@tabler/icons-react'
import { createMockBridge } from '@unibridge/core/mock'
import { UnibridgeProvider } from '@unibridge/react'
import { useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'

import {
  Button,
  Cell,
  IconButton,
  List,
  MinisBackButtonBridge,
  NavBar,
  Popover,
  Split,
  Subheadline,
  Tabbar,
  Text,
  useSplit,
} from '@macrox-pro/minis'
import { desc } from '../src/story'

type HostPlatform = 'browser' | 'telegram'

/**
 * Story-local host mock. The preview decorator is a Telegram native mock, so
 * fallback stories nest their own provider and router bridge.
 */
function MockHost({
  platform,
  canGoBack = true,
  onBack,
  children,
}: {
  platform: HostPlatform
  canGoBack?: boolean
  onBack?: () => void
  children: ReactNode
}) {
  const [bridge] = useState(() => createMockBridge({ platform }))
  return (
    <UnibridgeProvider bridge={bridge} controls={{ eagerFallback: true }}>
      <MinisBackButtonBridge adapter={{ canGoBack, pathname: '/details', back: onBack ?? (() => undefined) }} />
      {children}
    </UnibridgeProvider>
  )
}

function Frame({ bar, children, narrow = false }: { bar: ReactNode; children?: ReactNode; narrow?: boolean }) {
  return (
    <div
      className={
        narrow
          ? 'mx-auto flex h-80 w-80 max-w-full flex-col overflow-hidden rounded-surface border border-border bg-background'
          : 'mx-auto flex h-80 w-full max-w-md flex-col overflow-hidden rounded-surface border border-border bg-background'
      }
    >
      {bar}
      <div
        role="region"
        aria-label="Scrollable content"
        tabIndex={0}
        className="flex flex-1 flex-col gap-space-2 overflow-auto p-space-4"
      >
        {children ?? (
          <>
            {Array.from({ length: 8 }, (_, index) => (
              <div key={index} className="rounded-control bg-secondary px-space-3 py-space-2">
                <Text>Scrollable row {index + 1}</Text>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  )
}

function MoreActions() {
  return (
    <Popover
      trigger={
        <IconButton aria-label="More actions">
          <IconDots aria-hidden="true" />
        </IconButton>
      }
    >
      <div className="flex flex-col gap-space-2">
        <Button variant="secondary" size="sm">
          Share
        </Button>
        <Button variant="secondary" size="sm">
          Duplicate
        </Button>
        <Button variant="ghost" size="sm">
          Archive
        </Button>
      </div>
    </Popover>
  )
}

const meta: Meta<typeof NavBar> = {
  parameters: {
    docs: {
      description: {
        component:
          'NavBar is the adaptive top bar in Layout. It composes FixedBar at the top edge with leading, title, and actions slots and renders the in-app fallback presentation of the host back control. Width is the only layout input: CSS md (48rem) media queries keep one DOM, one alignment, and one UX. Host capability only gates the in-app back control under the auto, never, and always policies.',
      },
    },
  },
  title: 'Layout/NavBar',
  component: NavBar,
  // Story frames preview their own viewport, not a host device: reset the preview Telegram mock's 44px inset locally.
  decorators: [
    (Story) => (
      <div
        style={
          {
            '--minis-safe-top': '0px',
            '--minis-safe-right': '0px',
            '--minis-safe-bottom': '0px',
            '--minis-safe-left': '0px',
          } as CSSProperties
        }
      >
        <Story />
      </div>
    ),
  ],
  argTypes: {
    title: { control: false },
    leading: { control: false },
    actions: { control: false },
    back: { control: 'inline-radio', options: ['auto', 'never', 'always'] },
    backLabel: { control: 'text' },
    position: { control: 'inline-radio', options: ['sticky', 'fixed'] },
    filled: { control: 'boolean' },
  },
}

export default meta

type Story = StoryObj<typeof NavBar>

export const Default: Story = {
  args: { back: 'auto' },
  render: (args) => (
    <Frame
      bar={
        <NavBar
          {...args}
          title={<Subheadline weight="2">Settings</Subheadline>}
          actions={
            <>
              <IconButton aria-label="Search">
                <IconSearch aria-hidden="true" />
              </IconButton>
              <MoreActions />
            </>
          }
        />
      }
    />
  ),
  parameters: desc(
    'The default top bar on the preview Telegram native mock: a filled sticky FixedBar surface with `leading`, `title`, and `actions` slots. `back="auto"` renders no in-app back control because the host owns the back control in native mode.',
  ),
}

export const NativeHost: Story = {
  render: () => (
    <MockHost platform="telegram">
      <Frame
        bar={
          <NavBar
            title={<Subheadline weight="2">Details</Subheadline>}
            actions={
              <IconButton aria-label="Search">
                <IconSearch aria-hidden="true" />
              </IconButton>
            }
          />
        }
      >
        <Text>
          Telegram native host mock with an active MinisBackButtonBridge: the host header owns the back control, so
          back=&quot;auto&quot; renders no in-app back control.
        </Text>
      </Frame>
    </MockHost>
  ),
  parameters: desc(
    'A nested Telegram native mock with an active `MinisBackButtonBridge`. In `native` mode `back="auto"` uses the guarded `ControlSlot`, which renders `null`, so there is no duplicate in-app back control.',
  ),
}

export const FallbackHost: Story = {
  render: function FallbackHostStory() {
    const [pressed, setPressed] = useState(0)
    return (
      <MockHost platform="browser" onBack={() => setPressed((count) => count + 1)}>
        <Frame
          bar={
            <NavBar
              title={<Subheadline weight="2">Details</Subheadline>}
              actions={
                <IconButton aria-label="Search">
                  <IconSearch aria-hidden="true" />
                </IconButton>
              }
            />
          }
        >
          <Text>
            Browser fallback host mock with an active router bridge: one in-app back control appears in the bar.
          </Text>
          <Text>Router back pressed {pressed} times.</Text>
        </Frame>
      </MockHost>
    )
  },
  parameters: desc(
    'Uses a nested UnibridgeProvider with a browser mock bridge in fallback mode because the preview decorator is a Telegram native mock. `back="auto"` shows exactly one in-app back control; pressing it calls the router bridge handler.',
  ),
}

export const Never: Story = {
  render: () => (
    <MockHost platform="browser">
      <Frame
        bar={
          <NavBar
            back="never"
            title={<Subheadline weight="2">Details</Subheadline>}
            actions={
              <IconButton aria-label="Search">
                <IconSearch aria-hidden="true" />
              </IconButton>
            }
          />
        }
      >
        <Text>
          back=&quot;never&quot; with an active fallback router bridge: the bar renders no in-app back control while the
          title and actions stay in place.
        </Text>
      </Frame>
    </MockHost>
  ),
  parameters: desc(
    '`back="never"` is the explicit caller opt-out: no in-app back control renders and no `ControlSlot` is mounted by NavBar. The rest of the bar is unchanged.',
  ),
}

export const Always: Story = {
  render: () => (
    <MockHost platform="browser">
      <Frame
        bar={
          <NavBar
            back="always"
            title={<Subheadline weight="2">Details</Subheadline>}
            actions={
              <IconButton aria-label="Search">
                <IconSearch aria-hidden="true" />
              </IconButton>
            }
          />
        }
      >
        <Text>
          back=&quot;always&quot; forces the in-app back control. On this fallback host it uses the same single
          ControlSlot branch as auto; use it when the host shell is hidden.
        </Text>
      </Frame>
    </MockHost>
  ),
  parameters: desc(
    '`back="always"` is the explicit override for hidden host shell cases such as fullscreen. On a fallback host it renders exactly one in-app back through the guarded ControlSlot branch; on a native host it uses the direct snapshot branch and is an explicit caller-owned duplicate if the host back is still visible.',
  ),
}

export const LongTitle: Story = {
  render: () => (
    <Frame
      narrow
      bar={
        <NavBar
          title={<Subheadline weight="2">Notification, privacy and account preferences for this workspace</Subheadline>}
          actions={
            <>
              <IconButton aria-label="Search">
                <IconSearch aria-hidden="true" />
              </IconButton>
              <IconButton aria-label="Bookmark">
                <IconBookmark aria-hidden="true" />
              </IconButton>
            </>
          }
        />
      }
    >
      <Text>The title wrapper truncates to a single line while both icon actions stay visible at narrow width.</Text>
    </Frame>
  ),
  parameters: desc(
    'A long English title in a narrow frame: the title wrapper (`min-w-0 flex-1 truncate`) keeps one line and the shrink-0 action cluster stays visible.',
  ),
}

export const TranslatedTitle: Story = {
  render: () => (
    <Frame
      narrow
      bar={
        <NavBar
          title={<Subheadline weight="2">Benachrichtigungs- und Datenschutzeinstellungen</Subheadline>}
          actions={
            <IconButton aria-label="Search">
              <IconSearch aria-hidden="true" />
            </IconButton>
          }
        />
      }
    >
      <Text>A long translated title at narrow width stays on one truncated line and keeps the action visible.</Text>
    </Frame>
  ),
  parameters: desc(
    'A long translated title in a narrow frame. The full text stays in the DOM and accessibility tree; only the visual line is truncated with an ellipsis.',
  ),
}

export const Narrow320: Story = {
  render: () => (
    <Frame
      narrow
      bar={
        <NavBar
          title={<Subheadline weight="2">Notification preferences</Subheadline>}
          actions={
            <>
              <IconButton aria-label="Search">
                <IconSearch aria-hidden="true" />
              </IconButton>
              <IconButton aria-label="Share">
                <IconShare aria-hidden="true" />
              </IconButton>
            </>
          }
        />
      }
    >
      <Text>Check at the 320px viewport: no horizontal overflow, single-line truncation, both actions visible.</Text>
    </Frame>
  ),
  parameters: desc(
    'A 320px-wide frame with two actions. Use the 320px Storybook viewport (and CDP device metrics) to confirm no horizontal overflow, a single-line truncated title, and visible focus rings.',
  ),
}

export const WideDesktop: Story = {
  render: () => (
    <div className="mx-auto flex h-80 w-full max-w-5xl flex-col overflow-hidden rounded-surface border border-border bg-background">
      <NavBar
        title={<Subheadline weight="2">Workspace settings</Subheadline>}
        actions={
          <>
            <IconButton aria-label="Search">
              <IconSearch aria-hidden="true" />
            </IconButton>
            <IconButton aria-label="Share">
              <IconShare aria-hidden="true" />
            </IconButton>
            <MoreActions />
          </>
        }
      />
      <div
        role="region"
        aria-label="Scrollable content"
        tabIndex={0}
        className="flex flex-1 flex-col gap-space-2 overflow-auto p-space-4"
      >
        <Text>
          Desktop width (1024px): same DOM, alignment, and height; the row applies md:gap-space-3 and md:px-space-4.
        </Text>
      </div>
    </div>
  ),
  parameters: desc(
    'At 1024px the same DOM uses `md:gap-space-3` and `md:px-space-4` with unchanged alignment and height; check 1024px viewport metrics for no overflow.',
  ),
}

function SplitMenu() {
  const { narrow } = useSplit()
  if (narrow) {
    return (
      <Tabbar
        aria-label="Sections"
        className="border-t-0"
        defaultValue="inbox"
        items={[
          { value: 'inbox', label: 'Inbox', icon: <IconInbox aria-hidden="true" /> },
          { value: 'archive', label: 'Archive', icon: <IconArchive aria-hidden="true" /> },
          { value: 'profile', label: 'Profile', icon: <IconUser aria-hidden="true" /> },
        ]}
      />
    )
  }
  return (
    <nav aria-label="Sections" className="flex h-full min-h-0 flex-col gap-space-2 overflow-y-auto p-space-2">
      <List>
        <li>
          <Cell selected>Inbox</Cell>
        </li>
        <li>
          <Cell>Archive</Cell>
        </li>
        <li>
          <Cell>Profile</Cell>
        </li>
      </List>
    </nav>
  )
}

function SplitTitle() {
  return (
    <Subheadline weight="2">
      Benachrichtigungs- und Datenschutzeinstellungen für dieses Arbeitsbereichskonto und alle weiteren Konten und Teams
    </Subheadline>
  )
}

function SplitActions() {
  return (
    <>
      <IconButton aria-label="Search">
        <IconSearch aria-hidden="true" />
      </IconButton>
      <IconButton aria-label="Share">
        <IconShare aria-hidden="true" />
      </IconButton>
    </>
  )
}

function SplitRows() {
  return (
    <div className="flex flex-col gap-space-2 p-space-4">
      {Array.from({ length: 12 }, (_, index) => (
        <div key={index} className="rounded-control bg-secondary px-space-3 py-space-2">
          <Text>Content row {index + 1}</Text>
        </div>
      ))}
    </div>
  )
}

/** Placement A: the caller places NavBar above Split in a column frame; it spans sidebar and content. */
function FullWidthAboveSplitScene({
  menuPosition = 'start',
  compact = false,
}: {
  menuPosition?: 'start' | 'end'
  compact?: boolean
}) {
  return (
    <MockHost platform="browser">
      <div
        data-testid="split-frame"
        className={
          compact
            ? 'mx-auto flex h-auto w-full max-w-md flex-col overflow-hidden rounded-surface border border-border bg-background md:h-96'
            : 'mx-auto flex h-auto w-full max-w-5xl flex-col overflow-hidden rounded-surface border border-border bg-background md:h-96'
        }
      >
        <NavBar title={<SplitTitle />} actions={<SplitActions />} />
        <div data-testid="split-scroll" className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto">
          <Split className="min-h-full" menuPosition={menuPosition} menu={<SplitMenu />} content={<SplitRows />} />
        </div>
      </div>
    </MockHost>
  )
}

/** Placement B: the caller places NavBar inside Split content; it fills the fluid content column. */
function InsideSplitContentScene({
  menuPosition = 'start',
  compact = false,
}: {
  menuPosition?: 'start' | 'end'
  compact?: boolean
}) {
  return (
    <MockHost platform="browser">
      <div
        data-testid="split-frame"
        className={
          compact
            ? 'mx-auto flex h-auto w-full max-w-md flex-col overflow-hidden rounded-surface border border-border bg-background md:h-96'
            : 'mx-auto flex h-auto w-full max-w-5xl flex-col overflow-hidden rounded-surface border border-border bg-background md:h-96'
        }
      >
        <Split
          className="h-full"
          menuPosition={menuPosition}
          menu={<SplitMenu />}
          content={
            <div data-testid="split-scroll" className="flex h-full min-h-0 min-w-0 flex-col overflow-y-auto">
              <NavBar title={<SplitTitle />} actions={<SplitActions />} />
              <SplitRows />
            </div>
          }
        />
      </div>
    </MockHost>
  )
}

export const FullWidthAboveSplit: Story = {
  render: () => <FullWidthAboveSplitScene />,
  parameters: desc(
    'Placement A: the caller places NavBar above Split in a column frame; no placement prop is added. NavBar spans the full frame width across the sidebar menu and content column. At desktop width the menu starts below NavBar; the Split region scrolls beneath the pinned NavBar. Split does not render bars itself. Keep default sticky positioning; fixed is viewport-anchored and reserved for full-width/viewport shells. Check 320, 768 and 1024 viewports.',
  ),
}

export const FullWidthAboveSplitMenuEnd: Story = {
  render: () => <FullWidthAboveSplitScene menuPosition="end" />,
  parameters: desc(
    'Placement A with menuPosition end: NavBar still spans the full frame width above Split while the desktop sidebar sits on the end side below it; both menu and content start below NavBar and never overlap it. Check 768 and 1024 viewports.',
  ),
}

export const InsideSplitContent: Story = {
  render: () => <InsideSplitContentScene />,
  parameters: desc(
    'Placement B: the caller places NavBar inside the Split content prop (or a wrapper inside it, not as bare Split children, which render beside the menu in the split root row). NavBar fills the fluid content column beside the sidebar, pinned at the top of the scrollable content, and never overlaps the menu. The content scrolls beneath it. Split does not render bars itself. Keep the default sticky positioning here; fixed is viewport-anchored and would span over the sidebar. Check 320, 768 and 1024 viewports.',
  ),
}

export const InsideSplitContentMenuEnd: Story = {
  render: () => <InsideSplitContentScene menuPosition="end" />,
  parameters: desc(
    'Placement B with menuPosition end: the desktop sidebar sits on the end side while NavBar remains inside the fluid content column on the start side, equal to the content width with no overlap. Check 768 and 1024 viewports.',
  ),
}

export const SplitNarrow: Story = {
  render: () => <FullWidthAboveSplitScene compact />,
  parameters: desc(
    'View at the 320px viewport: Split stacks content above the menu/Tabbar while caller-composed NavBar stays at the top, full width across the column, truncating a long translated title without horizontal overflow. The same narrow behavior is verified for the inside-content placement.',
  ),
}

function TabbarLayoutStory() {
  const [value, setValue] = useState('home')
  const items = [
    { value: 'home', label: 'Home', icon: <IconHome aria-hidden="true" /> },
    { value: 'inbox', label: 'Inbox', icon: <IconInbox aria-hidden="true" /> },
    { value: 'profile', label: 'Profile', icon: <IconUser aria-hidden="true" /> },
  ]
  return (
    <MockHost platform="browser">
      <div className="mx-auto flex h-80 w-full max-w-md flex-col overflow-hidden rounded-surface border border-border bg-background">
        <NavBar
          title={<Subheadline weight="2">{items.find((item) => item.value === value)?.label ?? 'Home'}</Subheadline>}
        />
        <div
          role="region"
          aria-label="Scrollable content"
          tabIndex={0}
          className="flex flex-1 flex-col gap-space-2 overflow-auto p-space-4"
        >
          {Array.from({ length: 8 }, (_, index) => (
            <div key={index} className="rounded-control bg-secondary px-space-3 py-space-2">
              <Text>Scrollable row {index + 1}</Text>
            </div>
          ))}
        </div>
        <Tabbar items={items} value={value} onValueChange={setValue} />
      </div>
    </MockHost>
  )
}

export const WithTabbar: Story = {
  render: () => <TabbarLayoutStory />,
  parameters: desc(
    'NavBar at the top and Tabbar at the bottom coexist in one screen frame. The caller composes both with no built-in coordination, and the fallback host shows the NavBar back control.',
  ),
}

export const ActionsOverflow: Story = {
  render: () => (
    <MockHost platform="browser">
      <Frame
        bar={
          <NavBar
            title={<Subheadline weight="2">Document</Subheadline>}
            actions={
              <>
                <IconButton aria-label="Search">
                  <IconSearch aria-hidden="true" />
                </IconButton>
                <MoreActions />
              </>
            }
          />
        }
      >
        <Text>
          Overflow beyond inline actions is caller composition: the trailing Popover holds extra actions using existing
          Overlay components; NavBar ships no built-in overflow menu.
        </Text>
      </Frame>
    </MockHost>
  ),
  parameters: desc(
    'Shows caller-composed actions overflow with the existing Popover and Buttons. NavBar adds no overflow menu or extra action component.',
  ),
}

function UsageStory() {
  const [hostShellHidden, setHostShellHidden] = useState(false)
  return (
    <MockHost platform="telegram">
      <Frame
        bar={
          <NavBar
            back={hostShellHidden ? 'always' : 'auto'}
            title={<Subheadline weight="2">Fullscreen override</Subheadline>}
          />
        }
      >
        <Button variant="secondary" onClick={() => setHostShellHidden((hidden) => !hidden)}>
          {hostShellHidden ? 'Return to auto' : 'Force in-app back'}
        </Button>
        <Text>
          {hostShellHidden
            ? 'back="always": the caller forces the in-app back control for a hidden host shell.'
            : 'back="auto": native mode renders no in-app back control.'}
        </Text>
        <Text>
          The app owns fullscreen and host-shell state in v1; NavBar reads no platform SDK. Use always only when the
          host shell is hidden.
        </Text>
      </Frame>
    </MockHost>
  )
}

export const Usage: Story = {
  render: () => <UsageStory />,
  parameters: desc(
    'Wiring example: MinisBackButtonBridge owns the router handler; the caller switches `back` between `auto` and `always` from its own host-shell or fullscreen state. No automatic fullscreen detection exists in v1.',
  ),
}
