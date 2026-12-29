import {
  Accordion,
  Avatar,
  AvatarStack,
  Badge,
  Banner,
  Blockquote,
  Breadcrumbs,
  Button,
  ButtonGroup,
  Caption,
  Card,
  Cell,
  Checkbox,
  Code,
  Divider,
  Empty,
  Field,
  Headline,
  IconButton,
  Input,
  Link,
  List,
  Pagination,
  Progress,
  Section,
  SegmentedControl,
  Select,
  Skeleton,
  Slider,
  Spinner,
  Stack,
  Steps,
  Subheadline,
  Surface,
  Switch,
  Table,
  Tabs,
  Tag,
  Text,
  Textarea,
  Timeline,
  Title,
} from '@macrox-pro/minis'
import { useState } from 'react'

import { OverlayLab } from './overlay-lab'
import { routeHref } from './routes'

function TypographySection() {
  return (
    <Section header="Typography">
      <Stack gap="sm">
        <Headline>Headline role</Headline>
        <Subheadline weight="2">Subheadline role</Subheadline>
        <Text>Body text uses semantic color and type tokens, so it follows the active scheme and accent.</Text>
        <Caption>Caption 1 for hints and metadata.</Caption>
        <Text>
          Inline <Code>Code</Code> and a <Link href="#showcase">Link</Link> compose inside body copy.
        </Text>
        <Blockquote cite="Minis typography">Each type role owns a font size and line height pair.</Blockquote>
      </Stack>
    </Section>
  )
}

function ActionsSection() {
  const [loading, setLoading] = useState(false)
  return (
    <Section header="Actions">
      <Stack gap="sm">
        <Stack direction="row" gap="sm" align="center" className="flex-wrap">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Delete</Button>
          <Button variant="gradient">Gradient</Button>
        </Stack>
        <Stack direction="row" gap="sm" align="center" className="flex-wrap">
          <Button size="sm">Small</Button>
          <Button size="lg">Large</Button>
          <Button
            loading={loading}
            onClick={() => {
              setLoading(true)
              window.setTimeout(() => setLoading(false), 900)
            }}
          >
            {loading ? 'Saving' : 'Tap to load'}
          </Button>
          <IconButton aria-label="Add item">
            <span aria-hidden="true">+</span>
          </IconButton>
          <IconButton aria-label="Remove item">
            <span aria-hidden="true">−</span>
          </IconButton>
          <ButtonGroup>
            <Button variant="secondary" size="sm">
              Day
            </Button>
            <Button variant="secondary" size="sm">
              Week
            </Button>
            <Button variant="secondary" size="sm">
              Month
            </Button>
          </ButtonGroup>
        </Stack>
      </Stack>
    </Section>
  )
}

function FormsSection() {
  const [name, setName] = useState('Mini App')
  const [volume, setVolume] = useState(60)
  const [notifications, setNotifications] = useState(true)
  const [terms, setTerms] = useState(false)
  const [range, setRange] = useState('week')
  return (
    <Section header="Forms">
      <Stack gap="md">
        <Field label="Display name" description="Controlled native input with a description.">
          <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" />
        </Field>
        <div className="grid gap-space-3 sm:grid-cols-2">
          <Field label="Starting screen">
            <Select defaultValue="home">
              <option value="home">Home</option>
              <option value="showcase">Showcase</option>
              <option value="details">Details</option>
            </Select>
          </Field>
          <Field label="Notes">
            <Textarea rows={2} defaultValue="Native textarea with the kit field look." />
          </Field>
        </div>
        <Field orientation="horizontal" label="Enable notifications" description="Switch wired to local state.">
          <Switch checked={notifications} onCheckedChange={setNotifications} />
        </Field>
        <Field orientation="horizontal" label="Accept terms">
          <Checkbox checked={terms} onChange={(event) => setTerms(event.target.checked)} />
        </Field>
        <Stack gap="sm">
          <Text weight="2">Volume: {volume}%</Text>
          <Slider value={volume} onValueChange={setVolume} min={0} max={100} step={5} aria-label="Volume" />
        </Stack>
        <Stack gap="sm">
          <Text weight="2">Segmented control</Text>
          <SegmentedControl
            aria-label="Time range"
            name="range"
            value={range}
            onValueChange={setRange}
            items={[
              { value: 'day', label: 'Day' },
              { value: 'week', label: 'Week' },
              { value: 'month', label: 'Month' },
            ]}
          />
        </Stack>
        <Text className="text-muted-foreground" data-testid="form-state">
          {name || 'Unnamed'} · notifications {notifications ? 'on' : 'off'} · terms {terms ? 'accepted' : 'pending'} ·
          range {range}
        </Text>
      </Stack>
    </Section>
  )
}

function CollectionsSection() {
  const [selected, setSelected] = useState('inbox')
  const [accordionValue, setAccordionValue] = useState<string | string[]>('tokens')
  const [step, setStep] = useState(1)
  const rows = [
    { value: 'inbox', label: 'Inbox', subtitle: 'Three new messages', badge: 3 },
    { value: 'archive', label: 'Archive', subtitle: 'Everything else', badge: 12 },
    { value: 'settings', label: 'Settings', subtitle: 'Theme and bridge controls', badge: undefined },
  ]
  return (
    <Section header="Collections">
      <Stack gap="md">
        <List>
          {rows.map((row) => (
            <li key={row.value}>
              <Cell
                selected={selected === row.value}
                onClick={() => setSelected(row.value)}
                before={<Avatar size="sm" fallback={row.label.slice(0, 1)} />}
                subtitle={row.subtitle}
                after={row.badge != null ? <Badge size="sm">{row.badge}</Badge> : undefined}
              >
                {row.label}
              </Cell>
            </li>
          ))}
        </List>
        <Accordion
          type="single"
          value={accordionValue}
          onValueChange={setAccordionValue}
          items={[
            {
              value: 'tokens',
              title: 'Semantic tokens',
              content: 'Colors, spacing, radius and typography resolve per theme.',
            },
            {
              value: 'overlays',
              title: 'Overlays',
              content: 'Overlays acquire host Back in LIFO order while open.',
            },
            {
              value: 'motion',
              title: 'Motion',
              content: 'Motion utilities respect prefers-reduced-motion.',
            },
          ]}
        />
        <Steps
          current={step}
          onCurrentChange={setStep}
          marker="check"
          items={[
            { value: 'install', title: 'Install', description: 'Install packages.' },
            { value: 'theme', title: 'Theme', description: 'Pick a scheme and accent.' },
            { value: 'ship', title: 'Ship', description: 'Build and publish.' },
          ]}
        />
        <Timeline
          items={[
            { title: 'Project created', description: 'Initial scaffold', time: '09:00' },
            { title: 'Bridge connected', description: 'Host state attached', time: '09:05' },
            { title: 'Theme selected', description: 'Accent and scheme updated', time: '09:10' },
          ]}
        />
      </Stack>
    </Section>
  )
}

function DisplaySection() {
  const [bannerVisible, setBannerVisible] = useState(true)
  return (
    <Section header="Display">
      <Stack gap="md">
        <Stack direction="row" gap="sm" align="center" className="flex-wrap">
          <Badge>4</Badge>
          <Badge mode="prominent">9+</Badge>
          <Badge type="dot" />
          <Tag size="sm">Tag size sm</Tag>
          <Tag size="md">Tag size md</Tag>
          <AvatarStack max={3}>
            <Avatar fallback="AB" />
            <Avatar fallback="CD" />
            <Avatar fallback="EF" />
            <Avatar fallback="GH" />
          </AvatarStack>
        </Stack>
        {bannerVisible ? (
          <Banner
            variant="promo"
            header={<Subheadline weight="2">Display banner</Subheadline>}
            description="Banners compose a leading slot, copy and an optional close control."
            onClose={() => setBannerVisible(false)}
          />
        ) : (
          <Button variant="secondary" size="sm" onClick={() => setBannerVisible(true)}>
            Restore banner
          </Button>
        )}
        <Card
          padding="md"
          header={<Subheadline weight="2">Card header</Subheadline>}
          footer={<Caption>Card footer</Caption>}
        >
          <Text>A Card nests Surface and exposes padding and variant controls.</Text>
        </Card>
        <Surface className="w-full overflow-x-auto" role="region" tabIndex={0} aria-label="Sample table">
          <Table>
            <caption>Surface and Table composition</caption>
            <thead>
              <tr>
                <th scope="col">Component</th>
                <th scope="col">Group</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Button</td>
                <td>Actions</td>
                <td>Ready</td>
              </tr>
              <tr>
                <td>Card</td>
                <td>Display</td>
                <td>Ready</td>
              </tr>
            </tbody>
          </Table>
        </Surface>
      </Stack>
    </Section>
  )
}

function FeedbackSection() {
  return (
    <Section header="Feedback">
      <Stack gap="md">
        <Stack gap="sm">
          <Text weight="2">Progress</Text>
          <Progress value={64} aria-label="Upload progress" />
          <Progress variant="steps" value={2} max={4} aria-label="Step progress" />
        </Stack>
        <Stack direction="row" gap="sm" align="center" className="flex-wrap">
          <Spinner aria-label="Loading" />
          <Spinner color="accent" aria-label="Accent spinner" />
          <Skeleton className="h-control-md w-40" />
        </Stack>
        <Empty title="Nothing here yet" description="Empty states keep an action slot available." />
      </Stack>
    </Section>
  )
}

function NavigationSection() {
  const [page, setPage] = useState(1)
  return (
    <Section header="Navigation">
      <Stack gap="md">
        <Tabs
          aria-label="Showcase tabs"
          defaultValue="overview"
          items={[
            {
              value: 'overview',
              label: 'Overview',
              content: (
                <Text>
                  Tabs use a roving tab stop with ArrowLeft, ArrowRight, Home and End. The active panel mounts below the
                  tablist.
                </Text>
              ),
            },
            {
              value: 'activity',
              label: 'Activity',
              content: (
                <Timeline
                  items={[
                    { title: 'Opened showcase', time: '10:00' },
                    { title: 'Switched tab', time: '10:01' },
                  ]}
                />
              ),
            },
            {
              value: 'settings',
              label: 'Settings',
              content: <Text>Each tab carries optional icon and content slots.</Text>,
            },
          ]}
        />
        <Breadcrumbs items={[{ label: 'Playground', href: routeHref('/') }, { label: 'Showcase' }]} />
        <Pagination aria-label="Showcase pagination" page={page} pageCount={5} onPageChange={setPage} />
        <Text className="text-muted-foreground">Current page: {page}</Text>
      </Stack>
    </Section>
  )
}

function LayoutSection() {
  return (
    <Section header="Layout">
      <Stack gap="sm">
        <Stack direction="row" gap="sm" align="stretch" className="flex-wrap">
          <Surface variant="subtle" className="min-w-40 flex-1 p-space-3">
            <Text>Subtle surface</Text>
          </Surface>
          <Surface variant="outlined" className="min-w-40 flex-1 p-space-3">
            <Text>Outlined surface</Text>
          </Surface>
          <Surface variant="elevated" className="min-w-40 flex-1 p-space-3">
            <Text>Elevated surface</Text>
          </Surface>
        </Stack>
        <Divider />
        <Text className="text-muted-foreground">
          Stack sets direction, gap and alignment; Divider separates groups; Surface carries the shared look blocks.
        </Text>
      </Stack>
    </Section>
  )
}

export function ShowcasePage() {
  return (
    <Stack gap="lg">
      <Stack gap="sm">
        <Title Component="h1" level="1">
          Component showcase
        </Title>
        <Text className="text-muted-foreground">
          Interactive examples from the Typography, Actions, Forms, Collections, Display, Feedback, Overlays, Navigation
          and Layout catalog groups. Every control uses the active scheme, accent and preset.
        </Text>
      </Stack>
      <TypographySection />
      <ActionsSection />
      <FormsSection />
      <CollectionsSection />
      <DisplaySection />
      <FeedbackSection />
      <Section header="Overlays">
        <OverlayLab />
      </Section>
      <NavigationSection />
      <LayoutSection />
    </Stack>
  )
}
