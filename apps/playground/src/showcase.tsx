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
  CircularProgress,
  Code,
  ColorPicker,
  DatePicker,
  Divider,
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
  MultiSelect,
  NativeSelect,
  Placeholder,
  Select,
  Skeleton,
  Slider,
  SnackbarProvider,
  Spinner,
  Stack,
  Steps,
  Subheadline,
  Surface,
  Switch,
  Table,
  TableFooter,
  TableHead,
  Tabs,
  Tag,
  Text,
  Textarea,
  TimeInput,
  Timeline,
  Title,
  Toggle,
  ToggleGroup,
  TreeView,
  tv,
  useSnackbar,
} from '@macrox-pro/minis'
import {
  IconAdjustments,
  IconBell,
  IconChevronRight,
  IconClick,
  IconClock,
  IconCompass,
  IconForms,
  IconHome,
  IconInfoCircle,
  IconLayout,
  IconLayoutGrid,
  IconList,
  IconMinus,
  IconPlus,
  IconSearch,
  IconStack2,
  IconTypography,
} from '@tabler/icons-react'
import { useNavigate } from '@tanstack/react-router'
import { useId, useState } from 'react'

import { routeHref } from './routes'

const showcaseVariants = tv({
  slots: {
    section: 'scroll-mt-[calc(var(--minis-safe-top,0px)_+_var(--minis-size-control-lg)_+_1px_+_var(--minis-space-4))]',
    navSurface: 'flex flex-col gap-space-2 p-space-3',
    navToggle:
      'justify-between px-space-2 text-left hover:bg-[color-mix(in_oklch,var(--minis-secondary-background),var(--minis-foreground)_var(--minis-hover-secondary-mix))]',
    navTitle: 'flex min-w-0 items-center gap-space-2',
    chevron:
      'size-icon-sm shrink-0 text-muted-foreground transition-transform duration-[var(--minis-navigation-panel-duration)] motion-reduce:transition-none',
    panel:
      'grid transition-[grid-template-rows] duration-[var(--minis-navigation-panel-duration)] ease-out motion-reduce:transition-none',
    panelInner: 'min-h-0 overflow-hidden',
    navLinks: 'flex flex-wrap gap-space-2 pt-space-2',
    navLink:
      'min-h-control-sm rounded-control border border-border bg-background px-space-2 text-size-caption-1 leading-caption-1 text-foreground no-underline hover:bg-[color-mix(in_oklch,var(--minis-secondary-background),var(--minis-foreground)_var(--minis-hover-secondary-mix))] hover:no-underline focus-visible:ring-2 focus-visible:ring-ring',
  },
  variants: {
    open: {
      true: { chevron: 'rotate-90', panel: 'grid-rows-[1fr]' },
      false: { panel: 'grid-rows-[0fr]' },
    },
  },
  defaultVariants: { open: false },
})

const styles = showcaseVariants()
const SHOWCASE_DATE = new Date(2027, 0, 2, 12)

const SHOWCASE_SECTIONS = [
  { id: 'typography', label: 'Typography', icon: <IconTypography aria-hidden="true" /> },
  { id: 'actions', label: 'Actions', icon: <IconClick aria-hidden="true" /> },
  { id: 'forms', label: 'Forms', icon: <IconForms aria-hidden="true" /> },
  { id: 'date-time', label: 'Date and Time', icon: <IconClock aria-hidden="true" /> },
  { id: 'collections', label: 'Collections', icon: <IconList aria-hidden="true" /> },
  { id: 'display', label: 'Display', icon: <IconLayoutGrid aria-hidden="true" /> },
  { id: 'feedback', label: 'Feedback', icon: <IconBell aria-hidden="true" /> },
  { id: 'overlays', label: 'Overlays', icon: <IconStack2 aria-hidden="true" /> },
  { id: 'navigation', label: 'Navigation', icon: <IconCompass aria-hidden="true" /> },
  { id: 'layout', label: 'Layout', icon: <IconLayout aria-hidden="true" /> },
] as const

function ShowcaseSectionsNav() {
  const [open, setOpen] = useState(true)
  const panelId = useId()
  const navStyles = showcaseVariants({ open })
  return (
    <Surface variant="surface" className={navStyles.navSurface()} data-testid="showcase-sections">
      <Button
        variant="ghost"
        size="sm"
        stretched
        hover="none"
        className={navStyles.navToggle()}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        after={<IconChevronRight aria-hidden="true" className={navStyles.chevron()} />}
      >
        <span className={navStyles.navTitle()}>
          <IconList aria-hidden="true" className="size-icon-sm" />
          Showcase sections
        </span>
      </Button>
      <div
        id={panelId}
        className={navStyles.panel()}
        data-state={open ? 'open' : 'closed'}
        aria-hidden={open ? undefined : true}
        inert={open ? undefined : true}
      >
        <div className={navStyles.panelInner()}>
          <div className={navStyles.navLinks()}>
            {SHOWCASE_SECTIONS.map((section) => (
              <Link key={section.id} href={`#${section.id}`} before={section.icon} className={navStyles.navLink()}>
                {section.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </Surface>
  )
}

function TypographySection() {
  return (
    <Section id="typography" header="Typography" className={styles.section()}>
      <Stack gap="sm">
        <Headline>Headline role</Headline>
        <Subheadline weight="2">Subheadline role</Subheadline>
        <Text>Body text uses semantic color and type tokens, so it follows the active scheme and accent.</Text>
        <Caption>Caption 1 for hints and metadata.</Caption>
        <Text>
          Inline <Code>Code</Code> and a <Link href="#showcase">Link</Link> compose inside body copy.
        </Text>
        <Blockquote cite="MINIS typography">Each type role owns a font size and line height pair.</Blockquote>
      </Stack>
    </Section>
  )
}

function ActionsSection() {
  const [loading, setLoading] = useState(false)
  return (
    <Section id="actions" header="Actions" className={styles.section()}>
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
          <Button loading={loading}>{loading ? 'Saving' : 'Tap to load'}</Button>
          <IconButton aria-label="Add item">
            <IconPlus aria-hidden="true" />
          </IconButton>
          <IconButton aria-label="Remove item">
            <IconMinus aria-hidden="true" />
          </IconButton>
          <IconButton shape="circle" variant="ghost" aria-label="Add circular item">
            <IconPlus aria-hidden="true" />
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
        <ToggleGroup defaultValue={['left']} aria-label="Text alignment">
          <Toggle value="left">Left</Toggle>
          <Toggle value="center">Center</Toggle>
          <Toggle value="right">Right</Toggle>
        </ToggleGroup>
        <Field
          orientation="horizontal"
          label="Show sample button loading"
          description="Explicit switch controls the sample button loading state without a timer."
        >
          <Switch checked={loading} onCheckedChange={setLoading} />
        </Field>
      </Stack>
    </Section>
  )
}

function FormsSection() {
  const [name, setName] = useState('Mini App')
  const [screen, setScreen] = useState('home')
  const [tools, setTools] = useState<string[]>(['forms', 'overlays'])
  const [volume, setVolume] = useState(60)
  const [notifications, setNotifications] = useState(true)
  const [terms, setTerms] = useState(false)
  const [range, setRange] = useState('week')
  return (
    <Section id="forms" header="Forms" className={styles.section()}>
      <Stack gap="md">
        <Field label="Display name" description="Controlled native input with a description.">
          <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" />
        </Field>
        <div className="grid gap-space-4 sm:grid-cols-2">
          <Field
            label="Starting screen"
            description="Custom Select with before/after icons, option icons and descriptions."
          >
            <Select
              name="starting-screen"
              value={screen}
              onValueChange={(next) => {
                if (next != null) setScreen(next)
              }}
              before={<IconCompass aria-hidden="true" />}
              after={<IconLayoutGrid aria-hidden="true" />}
              placeholder="Pick a start screen"
              options={[
                {
                  value: 'home',
                  label: 'Home',
                  description: 'Landing screen with quick routes',
                  icon: <IconHome aria-hidden="true" />,
                },
                {
                  value: 'showcase',
                  label: 'Showcase',
                  description: 'Component gallery across ten groups',
                  icon: <IconLayoutGrid aria-hidden="true" />,
                },
                {
                  value: 'details',
                  label: 'Details',
                  description: 'Pushed route with host Back',
                  icon: <IconInfoCircle aria-hidden="true" />,
                },
              ]}
            />
          </Field>
          <Field label="Layout density" description="NativeSelect keeps the platform menu.">
            <NativeSelect defaultValue="comfortable">
              <option value="comfortable">Comfortable</option>
              <option value="compact">Compact</option>
            </NativeSelect>
          </Field>
          <Field label="Accent color" description="Responsive color editor with a canonical hex value.">
            <ColorPicker name="accent-color" defaultValue="#2563EB" />
          </Field>
          <Field
            label="Showcase filters"
            description="MultiSelect with searchable options, chips, icons and clearable selection."
            className="sm:col-span-2"
          >
            <MultiSelect
              name="showcase-sections"
              value={tools}
              onValueChange={setTools}
              before={<IconSearch aria-hidden="true" />}
              after={<IconAdjustments aria-hidden="true" />}
              clearable
              placeholder="Pick showcase sections"
              options={[
                {
                  value: 'forms',
                  label: 'Forms',
                  description: 'Inputs, selects and switches',
                  icon: <IconForms aria-hidden="true" />,
                },
                {
                  value: 'date-time',
                  label: 'Date and Time',
                  description: 'Calendar and time selection',
                  icon: <IconClock aria-hidden="true" />,
                },
                {
                  value: 'navigation',
                  label: 'Navigation',
                  description: 'Tabs, tabbar and segmented control',
                  icon: <IconCompass aria-hidden="true" />,
                },
                {
                  value: 'feedback',
                  label: 'Feedback',
                  description: 'Banners, spinners and badges',
                  icon: <IconBell aria-hidden="true" />,
                },
                {
                  value: 'overlays',
                  label: 'Overlays',
                  description: 'Modals, sheets and popovers',
                  icon: <IconStack2 aria-hidden="true" />,
                },
              ]}
            />
          </Field>
          <Field label="Notes" className="sm:col-span-2">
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
          {name || 'Unnamed'} · screen {screen} · sections {tools.join(',') || 'none'} · notifications{' '}
          {notifications ? 'on' : 'off'} · terms {terms ? 'accepted' : 'pending'} · range {range}
        </Text>
      </Stack>
    </Section>
  )
}

function DateTimeSection() {
  return (
    <Section id="date-time" header="Date and Time" className={styles.section()}>
      <Stack gap="sm" className="max-w-sm">
        <DatePicker aria-label="Start date" locale="en-US" defaultValue={SHOWCASE_DATE} />
        <TimeInput aria-label="Start time" defaultValue="09:30" picker />
      </Stack>
    </Section>
  )
}

function CollectionsSection() {
  const [selected, setSelected] = useState('inbox')
  const [accordionValue, setAccordionValue] = useState<string>('tokens')
  const [step, setStep] = useState(1)
  const rows = [
    { value: 'inbox', label: 'Inbox', subtitle: 'Three new messages', badge: 3 },
    { value: 'archive', label: 'Archive', subtitle: 'Everything else', badge: 12 },
    { value: 'settings', label: 'Settings', subtitle: 'Theme and bridge controls', badge: undefined },
  ]
  return (
    <Section id="collections" header="Collections" className={styles.section()}>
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
        <TreeView
          aria-label="Settings tree"
          defaultExpanded={['workspace']}
          defaultValue="theme"
          items={[
            {
              id: 'workspace',
              label: 'Workspace',
              children: [
                { id: 'theme', label: 'Theme' },
                { id: 'members', label: 'Members' },
              ],
            },
            { id: 'archive', label: 'Archive', disabled: true },
          ]}
        />
      </Stack>
    </Section>
  )
}

function DisplaySection() {
  const [bannerVisible, setBannerVisible] = useState(true)
  return (
    <Section id="display" header="Display" className={styles.section()}>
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
          <Button
            variant="secondary"
            size="sm"
            before={<IconBell aria-hidden="true" />}
            onClick={() => setBannerVisible(true)}
          >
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
                <TableHead>Component</TableHead>
                <TableHead>Group</TableHead>
                <TableHead>Status</TableHead>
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
            <TableFooter>
              <tr>
                <th scope="row">Shown</th>
                <td colSpan={2}>2 components</td>
              </tr>
            </TableFooter>
          </Table>
        </Surface>
      </Stack>
    </Section>
  )
}

function FeedbackSection() {
  return (
    <Section id="feedback" header="Feedback" className={styles.section()}>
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
        <CircularProgress value={64} aria-label="Upload progress">
          64%
        </CircularProgress>
        <Placeholder header="Nothing here yet" description="Empty states keep an action slot available." />
      </Stack>
    </Section>
  )
}

function SnackbarShowcase() {
  const { add, clear } = useSnackbar()
  return (
    <Stack direction="row" gap="sm" className="flex-wrap">
      <Button onClick={() => add({ content: 'Preference saved' })}>Show snackbar</Button>
      <Button variant="secondary" onClick={clear}>
        Clear snackbars
      </Button>
    </Stack>
  )
}

function NavigationSection() {
  const [page, setPage] = useState(1)
  return (
    <Section id="navigation" header="Navigation" className={styles.section()}>
      <Stack gap="md">
        <Tabs
          aria-label="Showcase tabs"
          defaultValue="overview"
          items={[
            {
              value: 'overview',
              label: 'Overview',
              icon: <IconInfoCircle aria-hidden="true" />,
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
              icon: <IconClock aria-hidden="true" />,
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
              icon: <IconAdjustments aria-hidden="true" />,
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
    <Section id="layout" header="Layout" className={styles.section()}>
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

function OverlayLabLink() {
  const navigate = useNavigate()
  return (
    <Link
      href={`${routeHref('/')}#overlay-lab`}
      before={<IconStack2 aria-hidden="true" />}
      onClick={(event) => {
        if (event.button !== 0 || event.metaKey || event.altKey || event.ctrlKey || event.shiftKey) return
        if (event.currentTarget.target && event.currentTarget.target !== '_self') return
        event.preventDefault()
        void navigate({ to: '/', hash: 'overlay-lab' }).then(() => {
          document.getElementById('overlay-lab')?.focus({ preventScroll: true })
        })
      }}
    >
      Open the overlay and host-Back lab on Home
    </Link>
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
          Interactive examples from all ten catalog groups, including Toggle selection and provider-owned snackbars.
          Every control uses the active scheme, accent and preset.
        </Text>
      </Stack>
      <ShowcaseSectionsNav />
      <TypographySection />
      <ActionsSection />
      <FormsSection />
      <DateTimeSection />
      <CollectionsSection />
      <DisplaySection />
      <FeedbackSection />
      <Section id="overlays" header="Overlays" className={styles.section()}>
        <Stack gap="sm">
          <Text className="text-muted-foreground">
            Modal, protected form, sheet, action sheet, dropdown, popover, tooltip and snackbar live in the canonical
            overlay and host-Back lab on Home. That lab verifies host Back closes overlays before route navigation.
          </Text>
          <SnackbarProvider>
            <SnackbarShowcase />
          </SnackbarProvider>
          <OverlayLabLink />
        </Stack>
      </Section>
      <NavigationSection />
      <LayoutSection />
    </Stack>
  )
}
