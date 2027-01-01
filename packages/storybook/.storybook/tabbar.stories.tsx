import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconHome, IconInbox, IconSettings, IconUser } from '@tabler/icons-react'
import { useState } from 'react'
import type { ReactNode } from 'react'

import { Badge, FixedBar, Tabbar, Text, Title } from '@macrox-pro/minis'
import { desc } from '../src/story'
import type { TabbarItem } from '@macrox-pro/minis'

const items: TabbarItem[] = [
  { value: 'home', label: 'Home', icon: <IconHome aria-hidden="true" /> },
  {
    value: 'inbox',
    label: 'Inbox',
    icon: <IconInbox aria-hidden="true" />,
    badge: (
      <Badge mode="prominent" size="sm">
        2
      </Badge>
    ),
  },
  { value: 'profile', label: 'Profile', icon: <IconUser aria-hidden="true" /> },
]

/** A phone-width frame so the bar sits at the bottom of a realistic column. */
function Frame({ title, pinned, children }: { title: ReactNode; pinned?: boolean; children: ReactNode }) {
  const body = (
    <div className="flex flex-1 flex-col gap-space-2 p-space-4">
      <Title>{title}</Title>
      <Text>Switch the top-level section from the bottom tabs.</Text>
    </div>
  )
  const bar = children
  return (
    <div className="mx-auto flex h-80 w-full max-w-sm flex-col overflow-hidden rounded-surface border border-border">
      {body}
      {pinned ? <FixedBar filled={false}>{bar}</FixedBar> : bar}
    </div>
  )
}

const meta: Meta<typeof Tabbar> = {
  parameters: {
    docs: {
      description: {
        component:
          'Tabbar is the bottom navigation bar with icons, labels, badges, the bar shadow, and roving arrow-key selection reporting `onValueChange`. The selected item takes the accent color and `aria-current="page"`. `showLabels` defaults to `true`; `false` hides every label with `sr-only` and keeps the required `label` as the accessible name. A `badge` renders independently of the icon: over the icon when present, over the hidden-label placeholder without an icon, or anchored to the visible label. A sliding pill indicator sits behind the selected item icon with the shared motion contract (220ms by default, `animation` false or `{ duration, easing }`, reduced-motion safe). `pressAnimation` optionally scales the inner item content on native `:active` (`none` default, `scale-down` 0.94, `scale-up` 1.06, 120ms ease-out) without moving the hit target or indicator and is suppressed under reduced motion.',
      },
    },
  },
  title: 'Navigation/Tabbar',
  component: Tabbar,
}

export default meta

type Story = StoryObj<typeof Tabbar>

export const Default: Story = {
  render: function TabbarStory() {
    const [value, setValue] = useState('home')
    const current = items.find((item) => item.value === value)
    return (
      <Frame title={current?.label ?? ''}>
        <Tabbar items={items} value={value} onValueChange={setValue} />
      </Frame>
    )
  },
  parameters: desc(
    'Three sections with icons and labels, controlled through `value` and `onValueChange`. The selected item is drawn in the accent color; ArrowLeft and ArrowRight move between the items.',
  ),
}

export const AnimationOff: Story = {
  render: function AnimationOffTabbar() {
    const [value, setValue] = useState('home')
    return (
      <Frame title="Instant indicator">
        <Tabbar items={items} value={value} onValueChange={setValue} animation={false} />
      </Frame>
    )
  },
  parameters: desc('`animation={false}` makes the selection pill jump instantly behind the selected icon.'),
}

export const CustomAnimation: Story = {
  render: function CustomAnimationTabbar() {
    const [value, setValue] = useState('home')
    return (
      <Frame title="Custom motion">
        <Tabbar items={items} value={value} onValueChange={setValue} animation={{ duration: 120, easing: 'linear' }} />
      </Frame>
    )
  },
  parameters: desc(
    "`animation={{ duration: 120, easing: 'linear' }}` configures the indicator pill transition; invalid values fall back to the 220ms default curve.",
  ),
}

export const PressAnimation: Story = {
  render: function PressAnimationTabbar() {
    const [down, setDown] = useState('home')
    const [up, setUp] = useState('home')
    return (
      <div className="flex flex-col gap-space-4">
        <Frame title="Scale down">
          <Tabbar items={items} value={down} onValueChange={setDown} pressAnimation="scale-down" />
        </Frame>
        <Frame title="Scale up">
          <Tabbar items={items} value={up} onValueChange={setUp} pressAnimation="scale-up" />
        </Frame>
      </div>
    )
  },
  parameters: desc(
    'Opt-in press feedback on the inner item content: `scale-down` shrinks to 0.94 and `scale-up` grows to 1.06 during a native press over 120ms ease-out. The button hit target, selection indicator and `aria-current` geometry stay fixed, the selection indicator keeps its own independent animation, and reduced motion removes the transform and transition.',
  ),
}

export const Rtl: Story = {
  render: function RtlTabbar() {
    const [value, setValue] = useState('home')
    return (
      <div dir="rtl">
        <Frame title="RTL">
          <Tabbar items={items} value={value} onValueChange={setValue} />
        </Frame>
      </div>
    )
  },
  parameters: desc(
    'In `dir="rtl"` the indicator pill measures from the inline start (the right edge) and keeps its position across selection changes.',
  ),
}

export const LongLabels: Story = {
  render: function LongLabelsTabbar() {
    const longItems: TabbarItem[] = [
      { value: 'home', label: 'Home and overview', icon: <IconHome aria-hidden="true" /> },
      { value: 'inbox', label: 'Unread messages and activity', icon: <IconInbox aria-hidden="true" /> },
      { value: 'profile', label: 'Account and preferences', icon: <IconUser aria-hidden="true" /> },
    ]
    const [value, setValue] = useState('home')
    return (
      <div className="w-[20rem] max-w-full">
        <Frame title="Long labels">
          <Tabbar items={longItems} value={value} onValueChange={setValue} />
        </Frame>
      </div>
    )
  },
  parameters: desc(
    'Variable-width long labels in a 320px frame: labels truncate inside equal-width items while the indicator stays centered behind the selected icon.',
  ),
}

export const HiddenLabels: Story = {
  render: function HiddenLabelsTabbar() {
    const [value, setValue] = useState('home')
    const [plain, setPlain] = useState('home')
    return (
      <div className="flex flex-col gap-space-4">
        <Frame title="Icons only">
          <Tabbar items={items} value={value} onValueChange={setValue} showLabels={false} />
        </Frame>
        <Frame title="No icons">
          <Tabbar
            items={[
              { value: 'home', label: 'Home' },
              { value: 'inbox', label: 'Inbox' },
              { value: 'profile', label: 'Profile' },
            ]}
            value={plain}
            onValueChange={setPlain}
            showLabels={false}
          />
        </Frame>
      </div>
    )
  },
  parameters: desc(
    '`showLabels={false}` hides every visible label. With icons the bar shows the glyphs alone. Without an icon the item shows a faded translucent circle. Each item still requires `label`, which stays in the button as `sr-only` text so the control keeps its accessible name.',
  ),
}

export const LabelsOnly: Story = {
  render: function LabelsOnlyTabbar() {
    const [value, setValue] = useState('home')
    return (
      <Frame title="Labels only">
        <Tabbar
          items={[
            { value: 'home', label: 'Home' },
            { value: 'inbox', label: 'Inbox' },
            { value: 'profile', label: 'Profile' },
          ]}
          value={value}
          onValueChange={setValue}
        />
      </Frame>
    )
  },
  parameters: desc('Without `icon` only the labels render and the items keep the same minimum height.'),
}

export const WithBadges: Story = {
  render: function BadgeTabbar() {
    const [value, setValue] = useState('home')
    return (
      <Frame title="Badges">
        <Tabbar
          value={value}
          onValueChange={setValue}
          items={[
            { value: 'home', label: 'Home', icon: <IconHome aria-hidden="true" /> },
            {
              value: 'inbox',
              label: 'Inbox',
              icon: <IconInbox aria-hidden="true" />,
              badge: (
                <Badge mode="prominent" size="sm">
                  2
                </Badge>
              ),
            },
            {
              value: 'settings',
              label: 'Settings',
              icon: <IconSettings aria-hidden="true" />,
              badge: <Badge type="dot" mode="prominent" size="sm" aria-label="Attention" />,
            },
          ]}
        />
      </Frame>
    )
  },
  parameters: desc(
    'A `badge` renders over the top-right corner of the icon: a prominent count on Inbox and a dot on Settings. Badges do not require an icon; label-only items anchor the badge to the visible label.',
  ),
}

export const BadgesWithoutIcons: Story = {
  render: function LabelBadgeTabbar() {
    const [value, setValue] = useState('home')
    return (
      <Frame title="Label badges">
        <Tabbar
          value={value}
          onValueChange={setValue}
          items={[
            { value: 'home', label: 'Home' },
            {
              value: 'inbox',
              label: 'Inbox',
              badge: (
                <Badge mode="prominent" size="sm">
                  4
                </Badge>
              ),
            },
            {
              value: 'profile',
              label: 'Profile',
              badge: <Badge type="dot" mode="prominent" size="sm" aria-label="New" />,
            },
          ]}
        />
      </Frame>
    )
  },
  parameters: desc(
    'Without an `icon` the badge anchors to the visible label instead of being dropped. With `showLabels={false}` the badge anchors to the hidden-label placeholder, and a zero badge still renders.',
  ),
}

export const WithDisabled: Story = {
  render: function DisabledTabbar() {
    const [value, setValue] = useState('home')
    return (
      <Frame title="Disabled item">
        <Tabbar
          value={value}
          onValueChange={setValue}
          items={[
            { value: 'home', label: 'Home', icon: <IconHome aria-hidden="true" /> },
            { value: 'inbox', label: 'Inbox', icon: <IconInbox aria-hidden="true" />, disabled: true },
            { value: 'profile', label: 'Profile', icon: <IconUser aria-hidden="true" /> },
          ]}
        />
      </Frame>
    )
  },
  parameters: desc('A `disabled` item is dimmed and cannot be selected; the arrow keys skip it.'),
}

export const Uncontrolled: Story = {
  render: function UncontrolledTabbar() {
    return (
      <Frame title="Uncontrolled">
        <Tabbar items={items} defaultValue="profile" />
      </Frame>
    )
  },
  parameters: desc(
    'Without `value` the bar owns its state: `defaultValue` selects the start item and the default is the first item.',
  ),
}

export const Pinned: Story = {
  render: function PinnedTabbar() {
    const [value, setValue] = useState('inbox')
    return (
      <Frame title="Pinned" pinned>
        <Tabbar items={items} value={value} onValueChange={setValue} />
      </Frame>
    )
  },
  parameters: desc(
    'The usual placement: the bar inside a `FixedBar`, which keeps it at the bottom of the scrolling frame. The bar brings its own top border and bar shadow, so the FixedBar is unfilled here.',
  ),
}
