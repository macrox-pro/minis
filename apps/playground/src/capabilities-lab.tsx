import {
  Button,
  Caption,
  Code,
  Divider,
  Field,
  Input,
  Modal,
  Section,
  NativeSelect,
  Stack,
  Surface,
  Subheadline,
  Switch,
  Tag,
  Text,
  tv,
} from '@macrox-pro/minis'
import { isUnibridgeError } from '@unibridge/core'
import type {
  BridgeStatus,
  DialogState,
  FeatureName,
  PendingDialog,
  StorageFeature,
  StorageLimits,
} from '@unibridge/core'
import {
  ControlSlot,
  useBridgeState,
  useControl,
  useDialog,
  useFeature,
  useMainButton,
  useSecondaryButton,
} from '@unibridge/react'
import {
  IconBell,
  IconCheck,
  IconCheckbox,
  IconClick,
  IconCloud,
  IconDeviceFloppy,
  IconDownload,
  IconHeartbeat,
  IconHelpCircle,
  IconLink,
  IconList,
  IconLock,
  IconMapPin,
  IconMessage,
  IconPhoneCall,
  IconQrcode,
  IconRefresh,
  IconRocket,
  IconServer,
  IconShare,
  IconTrash,
  IconUpload,
  IconX,
} from '@tabler/icons-react'
import { useEffect, useId, useRef, useState } from 'react'
import type { ReactNode } from 'react'

import { useStorageKeyRegistry } from './storage-registry'
import type { StorageScope } from './storage-registry'
import { usePlaygroundTheme } from './theme'

const PLAYGROUND_URL = 'https://macrox-pro.github.io/minis/playground/'

const featureTagVariants = tv({
  base: 'gap-space-1',
  variants: {
    state: {
      native: 'border-success text-success',
      mock: 'border-accent text-accent',
      'browser-fallback': 'border-primary text-primary',
      'control-fallback': 'border-border text-foreground',
      unavailable: 'text-muted-foreground',
      pending: 'text-muted-foreground',
    },
  },
  defaultVariants: { state: 'pending' },
})

const sectionVariants = tv({
  slots: {
    stack: 'flex flex-col gap-space-3',
    heading: 'text-foreground',
    row: 'flex flex-col gap-space-2 sm:flex-row sm:items-end',
    status: 'm-0 text-size-caption-1 leading-caption-1 text-muted-foreground',
    featureList: 'flex flex-wrap gap-space-2',
  },
})

const styles = sectionVariants()

type FeatureItem = {
  name: FeatureName
  label: string
  icon: ReactNode
}

const FEATURES: readonly FeatureItem[] = [
  { name: 'lifecycle', label: 'Lifecycle', icon: <IconRocket aria-hidden="true" /> },
  { name: 'links', label: 'Links', icon: <IconLink aria-hidden="true" /> },
  { name: 'haptics', label: 'Haptics', icon: <IconHeartbeat aria-hidden="true" /> },
  { name: 'backButton', label: 'Back button', icon: <IconList aria-hidden="true" /> },
  { name: 'closingConfirmation', label: 'Closing confirmation', icon: <IconCheckbox aria-hidden="true" /> },
  { name: 'theme', label: 'Theme', icon: <IconRefresh aria-hidden="true" /> },
  { name: 'storage', label: 'Storage', icon: <IconDeviceFloppy aria-hidden="true" /> },
  { name: 'cloudStorage', label: 'Cloud storage', icon: <IconCloud aria-hidden="true" /> },
  { name: 'secureStorage', label: 'Secure storage', icon: <IconLock aria-hidden="true" /> },
  { name: 'phone', label: 'Phone', icon: <IconPhoneCall aria-hidden="true" /> },
  { name: 'dialog', label: 'Dialog', icon: <IconMessage aria-hidden="true" /> },
  { name: 'qr', label: 'QR', icon: <IconQrcode aria-hidden="true" /> },
  { name: 'share', label: 'Share', icon: <IconShare aria-hidden="true" /> },
  { name: 'location', label: 'Location', icon: <IconMapPin aria-hidden="true" /> },
  { name: 'safeArea', label: 'Safe area', icon: <IconList aria-hidden="true" /> },
  { name: 'viewport', label: 'Viewport', icon: <IconServer aria-hidden="true" /> },
  { name: 'fullscreen', label: 'Fullscreen', icon: <IconServer aria-hidden="true" /> },
]

function describeError(error: unknown): string {
  if (error && typeof error === 'object' && 'message' in error && typeof error.message === 'string') {
    return error.message
  }
  return String(error)
}

type FeatureState = 'pending' | 'native' | 'mock' | 'browser-fallback' | 'control-fallback' | 'unavailable'

function resolveFeatureState({
  available,
  status,
  platform,
  hostMode,
  hasControlFallback = false,
}: {
  available: boolean
  status: BridgeStatus
  platform: string | undefined
  hostMode: 'auto' | 'browser' | 'telegram' | 'vk' | 'ok' | 'max'
  hasControlFallback?: boolean
}): FeatureState {
  if (status === 'idle' || status === 'connecting') return 'pending'
  if (status === 'error') return hasControlFallback ? 'control-fallback' : 'unavailable'
  if (available) {
    if (platform === 'browser') return 'browser-fallback'
    if (hostMode !== 'auto') return 'mock'
    return 'native'
  }
  return hasControlFallback ? 'control-fallback' : 'unavailable'
}

function FeatureRow({
  item,
  status,
  platform,
  hostMode,
}: {
  item: FeatureItem
  status: BridgeStatus
  platform: string | undefined
  hostMode: 'auto' | 'browser' | 'telegram' | 'vk' | 'ok' | 'max'
}) {
  const feature = useFeature(item.name)
  const backControl = useControl('backButton')
  const dialogControl = useControl('dialog')
  const hasControlFallback =
    (item.name === 'backButton' && backControl.mode === 'fallback') ||
    (item.name === 'dialog' && dialogControl.mode === 'fallback')
  const state = resolveFeatureState({
    available: feature != null,
    status,
    platform,
    hostMode,
    hasControlFallback,
  })
  return (
    <Tag
      size="sm"
      data-feature={item.name}
      data-state={state}
      before={item.icon}
      className={featureTagVariants({ state })}
    >
      {item.label}: {state}
    </Tag>
  )
}

function FeatureSupport() {
  const bridgeState = useBridgeState()
  const { hostMode } = usePlaygroundTheme()
  return (
    <Stack gap="sm">
      <Text className="text-muted-foreground">
        Runtime feature availability from <Code>useFeature</Code>: native host features, mock preview features, browser
        adapter fallbacks, MINIS control fallbacks, pending and unavailable are labelled separately. Browser adapter
        features are never shown as native host support.
      </Text>
      <div className={styles.featureList()}>
        {FEATURES.map((item) => (
          <FeatureRow
            key={item.name}
            item={item}
            status={bridgeState.status}
            platform={bridgeState.platform}
            hostMode={hostMode}
          />
        ))}
      </div>
    </Stack>
  )
}

function HostControlsDemo() {
  const [active, setActive] = useState(true)
  const [presses, setPresses] = useState({ main: 0, secondary: 0 })
  const mainControl = useControl('mainButton')
  const secondaryControl = useControl('secondaryButton')

  useMainButton(active ? { text: 'Main action', onClick: () => setPresses((p) => ({ ...p, main: p.main + 1 })) } : null)
  useSecondaryButton(
    active
      ? { text: 'Secondary action', onClick: () => setPresses((p) => ({ ...p, secondary: p.secondary + 1 })) }
      : null,
  )

  return (
    <Stack gap="sm">
      <Subheadline Component="h3" weight="2" className={styles.heading()}>
        Main and secondary buttons
      </Subheadline>
      <Field
        orientation="horizontal"
        label="Acquire host main and secondary buttons"
        description="Native hosts render their own buttons; fallback hosts render MINIS Buttons through ControlSlot."
      >
        <Switch checked={active} onCheckedChange={setActive} />
      </Field>
      <Text className={styles.status()} data-testid="button-controls-state">
        main: {mainControl.mode}
        {mainControl.visible ? ' · visible' : ' · hidden'} · secondary: {secondaryControl.mode}
        {secondaryControl.visible ? ' · visible' : ' · hidden'}
      </Text>
      <div className="grid gap-space-2 sm:grid-cols-2">
        <ControlSlot
          name="mainButton"
          render={(state) => (
            <Button
              stretched
              loading={state.loading}
              disabled={state.disabled}
              before={<IconClick aria-hidden="true" />}
              onClick={state.press}
            >
              {state.text}
            </Button>
          )}
        />
        <ControlSlot
          name="secondaryButton"
          render={(state) => (
            <Button
              variant="secondary"
              stretched
              loading={state.loading}
              disabled={state.disabled}
              before={<IconClick aria-hidden="true" />}
              onClick={state.press}
            >
              {state.text}
            </Button>
          )}
        />
      </div>
      <Text className={styles.status()} data-testid="button-press-counts">
        Presses: main {presses.main} · secondary {presses.secondary}
      </Text>
    </Stack>
  )
}

function fallbackDialogTitle(dialog: PendingDialog): string {
  if (dialog.kind === 'show') return dialog.request.title ?? 'Dialog'
  return dialog.kind === 'confirm' ? 'Confirm' : 'Alert'
}

function fallbackDialogMessage(dialog: PendingDialog): string {
  return dialog.kind === 'show' ? dialog.request.message : dialog.message
}

function fallbackDialogButtons(dialog: PendingDialog) {
  if (dialog.kind === 'confirm') {
    return [
      { id: 'cancel', text: 'Cancel', style: 'cancel' },
      { id: 'ok', text: 'Confirm', style: 'ok' },
    ] as const
  }
  if (dialog.kind === 'show') {
    return dialog.request.buttons?.length ? dialog.request.buttons : [{ id: 'ok', text: 'OK', style: 'ok' }]
  }
  return [{ id: 'ok', text: 'OK', style: 'ok' }] as const
}

function resolveDialogCancel(dialog: PendingDialog) {
  if (dialog.kind === 'alert') dialog.resolve()
  else if (dialog.kind === 'confirm') dialog.resolve(false)
  else dialog.resolve(null)
}

function resolveDialogChoice(dialog: PendingDialog, id: string) {
  if (dialog.kind === 'alert') dialog.resolve()
  else if (dialog.kind === 'confirm') dialog.resolve(id === 'ok')
  else dialog.resolve(id)
}

function FallbackDialog({ state }: { state: DialogState }) {
  const dialog = state.current
  if (!dialog) return null
  const buttons = fallbackDialogButtons(dialog)
  return (
    <Modal
      open
      onOpenChange={(open) => {
        if (!open) resolveDialogCancel(dialog)
      }}
      title={fallbackDialogTitle(dialog)}
    >
      <Stack gap="md">
        <Text>{fallbackDialogMessage(dialog)}</Text>
        <Stack direction="row" gap="sm" align="center" className="flex-wrap justify-end">
          {buttons.map((button) => (
            <Button
              key={button.id}
              variant={button.style === 'destructive' ? 'destructive' : button.style === 'ok' ? 'primary' : 'secondary'}
              before={button.style === 'ok' ? <IconCheck aria-hidden="true" /> : <IconX aria-hidden="true" />}
              onClick={() => resolveDialogChoice(dialog, button.id)}
            >
              {button.text ?? button.id}
            </Button>
          ))}
        </Stack>
      </Stack>
    </Modal>
  )
}

function DialogDemo() {
  const dialog = useDialog()
  const dialogControl = useControl('dialog')
  const [result, setResult] = useState('No dialog opened yet.')

  const runAlert = () => {
    void dialog
      .alert('MINIS alert from useDialog.')
      .then(() => setResult('Alert acknowledged'))
      .catch((error: unknown) => setResult(`Alert failed: ${describeError(error)}`))
  }
  const runConfirm = () => {
    void dialog
      .confirm('Apply these playground changes?')
      .then((ok) => setResult(ok ? 'Confirm returned true' : 'Confirm returned false'))
      .catch((error: unknown) => setResult(`Confirm failed: ${describeError(error)}`))
  }
  const runShow = () => {
    void dialog
      .show({
        title: 'Choose an option',
        message: 'Pick a dialog button.',
        buttons: [
          { id: 'save', text: 'Save', style: 'ok' },
          { id: 'discard', text: 'Discard', style: 'destructive' },
        ],
      })
      .then((choice) => setResult(`Show returned ${choice ?? 'null'}`))
      .catch((error: unknown) => setResult(`Show failed: ${describeError(error)}`))
  }

  return (
    <Stack gap="sm">
      <Subheadline Component="h3" weight="2" className={styles.heading()}>
        Dialogs
      </Subheadline>
      <Text className="text-muted-foreground">
        <Code>useDialog</Code> uses native host dialogs when present and the MINIS Modal fallback otherwise. Dialog
        control mode: <Code>{dialogControl.mode}</Code>.
      </Text>
      <Stack direction="row" gap="sm" align="center" className="flex-wrap">
        <Button variant="secondary" before={<IconMessage aria-hidden="true" />} onClick={runAlert}>
          Show alert
        </Button>
        <Button variant="secondary" before={<IconHelpCircle aria-hidden="true" />} onClick={runConfirm}>
          Ask confirmation
        </Button>
        <Button variant="outline" before={<IconList aria-hidden="true" />} onClick={runShow}>
          Show choices
        </Button>
      </Stack>
      <Text className={styles.status()} data-testid="dialog-result">
        {result}
      </Text>
      <ControlSlot name="dialog" render={(state) => <FallbackDialog state={state} />} />
    </Stack>
  )
}

function LifecycleLinksDemo() {
  const lifecycle = useFeature('lifecycle')
  const links = useFeature('links')
  const [status, setStatus] = useState('No lifecycle or link action yet.')

  return (
    <Stack gap="sm">
      <Subheadline Component="h3" weight="2" className={styles.heading()}>
        Lifecycle and links
      </Subheadline>
      <Text className="text-muted-foreground">
        Lifecycle ready/close and external links use the host when available and the browser adapter in fallback mode.
      </Text>
      <Stack direction="row" gap="sm" align="center" className="flex-wrap">
        <Button
          variant="secondary"
          size="sm"
          disabled={!lifecycle}
          before={<IconCheck aria-hidden="true" />}
          onClick={() => {
            if (!lifecycle) return
            lifecycle.ready()
            setStatus('Lifecycle ready() called')
          }}
        >
          Lifecycle ready
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={!lifecycle}
          before={<IconX aria-hidden="true" />}
          onClick={() => {
            if (!lifecycle) return
            lifecycle.close()
            setStatus('Lifecycle close() requested')
          }}
        >
          Close app
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={!links}
          before={<IconLink aria-hidden="true" />}
          onClick={() => {
            if (!links) return
            links.openLink('https://github.com/macrox-pro/minis')
            setStatus('External link opened through the host or browser')
          }}
        >
          Open link
        </Button>
      </Stack>
      <Text className={styles.status()} data-testid="lifecycle-status">
        {status}
      </Text>
    </Stack>
  )
}

function HapticsDemo() {
  const bridgeState = useBridgeState()
  const haptics = useFeature('haptics')
  const [status, setStatus] = useState('No haptic fired yet.')
  const pending = bridgeState.status === 'idle' || bridgeState.status === 'connecting'

  return (
    <Stack gap="sm">
      <Subheadline Component="h3" weight="2" className={styles.heading()}>
        Haptics
      </Subheadline>
      <Text className="text-muted-foreground">
        {haptics
          ? 'Host haptics are available; trigger impact, notification and selection feedback.'
          : pending
            ? 'Waiting for host capabilities; haptics stay disabled until the host is ready.'
            : bridgeState.status === 'error'
              ? 'The host bridge failed to connect; haptics stay disabled.'
              : 'Haptics are not supported on this host; the actions stay disabled.'}
      </Text>
      <Stack direction="row" gap="sm" align="center" className="flex-wrap">
        <Button
          variant="secondary"
          size="sm"
          disabled={!haptics}
          before={<IconHeartbeat aria-hidden="true" />}
          onClick={() => {
            if (!haptics) return
            haptics.impact('light')
            setStatus('Impact light sent')
          }}
        >
          Impact
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={!haptics}
          before={<IconBell aria-hidden="true" />}
          onClick={() => {
            if (!haptics) return
            haptics.notification('success')
            setStatus('Notification success sent')
          }}
        >
          Notification
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={!haptics}
          before={<IconClick aria-hidden="true" />}
          onClick={() => {
            if (!haptics) return
            haptics.selection()
            setStatus('Selection sent')
          }}
        >
          Selection
        </Button>
      </Stack>
      <Text className={styles.status()} data-testid="haptics-status">
        {status}
      </Text>
    </Stack>
  )
}

function ClosingConfirmationDemo() {
  const bridgeState = useBridgeState()
  const closingConfirmation = useFeature('closingConfirmation')
  const [enabled, setEnabled] = useState(false)
  const pending = bridgeState.status === 'idle' || bridgeState.status === 'connecting'

  useEffect(() => {
    if (!closingConfirmation || !enabled) return undefined
    closingConfirmation.set(true)
    return () => closingConfirmation.set(false)
  }, [closingConfirmation, enabled])

  return (
    <Stack gap="sm">
      <Subheadline Component="h3" weight="2" className={styles.heading()}>
        Closing confirmation
      </Subheadline>
      <Field
        orientation="horizontal"
        label="Request closing confirmation"
        description={
          closingConfirmation
            ? 'Arms host closing confirmation while enabled and resets it on cleanup.'
            : pending
              ? 'Waiting for host capabilities; closing confirmation stays disabled.'
              : bridgeState.status === 'error'
                ? 'The host bridge failed to connect; closing confirmation stays disabled.'
                : 'Closing confirmation is not supported on this host.'
        }
      >
        <Switch checked={enabled} disabled={!closingConfirmation} onCheckedChange={setEnabled} />
      </Field>
      <Text className={styles.status()} data-testid="closing-status">
        {closingConfirmation
          ? enabled
            ? 'closingConfirmation: active'
            : 'closingConfirmation: available'
          : 'closingConfirmation: unavailable'}
      </Text>
    </Stack>
  )
}

function DeviceActionsDemo() {
  const share = useFeature('share')
  const location = useFeature('location')
  const qr = useFeature('qr')
  const phone = useFeature('phone')
  const [shareStatus, setShareStatus] = useState('Share has not been requested.')
  const [locationStatus, setLocationStatus] = useState('Location has not been requested.')
  const [qrStatus, setQrStatus] = useState('No QR scan yet.')
  const [phoneStatus, setPhoneStatus] = useState('Phone has not been requested.')

  return (
    <Stack gap="sm">
      <Subheadline Component="h3" weight="2" className={styles.heading()}>
        Share, location, QR and phone
      </Subheadline>
      <Text className="text-muted-foreground">
        Each action uses its host feature when supported; unavailable actions stay disabled instead of failing.
      </Text>
      <Stack direction="row" gap="sm" align="center" className="flex-wrap">
        <Button
          variant="secondary"
          size="sm"
          disabled={!share}
          before={<IconShare aria-hidden="true" />}
          onClick={() => {
            if (!share) return
            setShareStatus('Sharing…')
            void share
              .share({ link: PLAYGROUND_URL, text: 'MINIS PLAYGROUND' })
              .then(() => setShareStatus('Share completed'))
              .catch((error: unknown) => setShareStatus(`Share: ${describeError(error)}`))
          }}
        >
          Share link
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={!location}
          before={<IconMapPin aria-hidden="true" />}
          onClick={() => {
            if (!location) return
            setLocationStatus('Locating…')
            void location
              .get()
              .then((fix) =>
                setLocationStatus(
                  `Location ${fix.lat.toFixed(2)}, ${fix.lng.toFixed(2)}${fix.accuracy != null ? ` ±${Math.round(fix.accuracy)}m` : ''}`,
                ),
              )
              .catch((error: unknown) => setLocationStatus(`Location: ${describeError(error)}`))
          }}
        >
          Get location
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={!qr}
          before={<IconQrcode aria-hidden="true" />}
          onClick={() => {
            if (!qr) return
            setQrStatus('Scanning…')
            void qr
              .scan()
              .then((value) => setQrStatus(`QR: ${value}`))
              .catch((error: unknown) => setQrStatus(`QR: ${describeError(error)}`))
          }}
        >
          Scan QR
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={!phone}
          before={<IconPhoneCall aria-hidden="true" />}
          onClick={() => {
            if (!phone) return
            setPhoneStatus('Requesting phone…')
            void phone
              .request()
              .then((result) => {
                if (result.phone) setPhoneStatus(`Phone: ${result.phone}`)
                else if (result.proof && Object.keys(result.proof).length > 0) setPhoneStatus('Phone proof received')
                else setPhoneStatus('Phone request completed')
              })
              .catch((error: unknown) => setPhoneStatus(`Phone: ${describeError(error)}`))
          }}
        >
          Request phone
        </Button>
      </Stack>
      <div className="grid gap-space-1">
        <Text className={styles.status()} data-testid="share-status">
          {shareStatus}
        </Text>
        <Text className={styles.status()} data-testid="location-status">
          {locationStatus}
        </Text>
        <Text className={styles.status()} data-testid="qr-status">
          {qrStatus}
        </Text>
        <Text className={styles.status()} data-testid="phone-status">
          {phoneStatus}
        </Text>
      </div>
    </Stack>
  )
}

type StorageAction = 'save' | 'read' | 'remove'

type StorageOutcome = {
  kind: 'idle' | 'pending' | 'success' | 'declined' | 'unsupported' | 'failed'
  message: string
}

type StorageSnapshot =
  | { scope: StorageScope; key: string; kind: 'unknown'; message?: string }
  | { scope: StorageScope; key: string; kind: 'pending'; message?: string }
  | { scope: StorageScope; key: string; kind: 'present'; value: string }
  | { scope: StorageScope; key: string; kind: 'absent' }
  | { scope: StorageScope; key: string; kind: 'error'; message: string }

type StorageCurrentView =
  | { state: 'present'; value: string }
  | { state: 'unknown' | 'pending' | 'absent' | 'error' | 'unavailable'; message: string }

const STORAGE_SCOPES: readonly { value: StorageScope; label: string; description: string }[] = [
  { value: 'storage', label: 'Device storage', description: 'Local device value store.' },
  {
    value: 'cloudStorage',
    label: 'Cloud storage',
    description: 'Follows the signed-in account on hosts that expose it.',
  },
  {
    value: 'secureStorage',
    label: 'Secure storage',
    description: 'Encrypted on the device; host-defined availability.',
  },
]

const DEFAULT_STORAGE_KEY = 'minis-playground-note'
const DEFAULT_STORAGE_VALUE = 'Hello from the MINIS PLAYGROUND'

function storageScopeLabel(scope: StorageScope): string {
  return STORAGE_SCOPES.find((item) => item.value === scope)?.label ?? scope
}

function formatStoredValue(value: string | null): string {
  return value == null ? 'not set' : JSON.stringify(value)
}

function formatStorageLimits(limits: StorageLimits): string {
  const parts: string[] = []
  if (limits.maxKeyLength !== undefined) parts.push(`key length ≤ ${limits.maxKeyLength}`)
  if (limits.keyPattern) parts.push(`key pattern /${limits.keyPattern.source}/`)
  if (limits.maxValueSize !== undefined) parts.push(`value ≤ ${limits.maxValueSize} ${limits.valueUnit ?? 'chars'}`)
  if (limits.maxKeys !== undefined) parts.push(`max ${limits.maxKeys} keys (host-enforced)`)
  if (limits.maxTotalBytes !== undefined) parts.push(`max ${limits.maxTotalBytes} bytes total (host-enforced)`)
  if (limits.emptyValueIsAbsent) parts.push('empty value reads as absent')
  return parts.length ? parts.join(' · ') : 'No documented limits (host-enforced)'
}

function classifyStorageError(error: unknown): StorageOutcome['kind'] {
  const code = isUnibridgeError(error) ? error.code : undefined
  if (code === 'user_declined') return 'declined'
  if (code === 'unsupported_feature') return 'unsupported'
  return 'failed'
}

function StorageDemo() {
  const bridgeState = useBridgeState()
  const { hostMode } = usePlaygroundTheme()
  const storage = useFeature('storage')
  const cloudStorage = useFeature('cloudStorage')
  const secureStorage = useFeature('secureStorage')
  const { keysByScope, recordKey } = useStorageKeyRegistry()
  const [scope, setScope] = useState<StorageScope>('storage')
  const [key, setKey] = useState(DEFAULT_STORAGE_KEY)
  const [value, setValue] = useState(DEFAULT_STORAGE_VALUE)
  const [outcome, setOutcome] = useState<StorageOutcome>({ kind: 'idle', message: 'No storage action yet.' })
  const [snapshot, setSnapshot] = useState<StorageSnapshot>({
    scope: 'storage',
    key: DEFAULT_STORAGE_KEY,
    kind: 'unknown',
  })
  const [pendingAction, setPendingAction] = useState<StorageAction | null>(null)
  const [autoReadRequest, setAutoReadRequest] = useState<{ scope: StorageScope; key: string }>({
    scope: 'storage',
    key: DEFAULT_STORAGE_KEY,
  })
  const requestTokenRef = useRef(0)
  const mountedRef = useRef(true)
  const interactionFocusRef = useRef<HTMLElement | null>(null)
  const previousPendingActionRef = useRef<StorageAction | null>(null)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      requestTokenRef.current += 1
    }
  }, [])

  useEffect(() => {
    const wasPending = previousPendingActionRef.current !== null
    previousPendingActionRef.current = pendingAction
    if (!wasPending || pendingAction !== null) return
    const target = interactionFocusRef.current
    interactionFocusRef.current = null
    if (!target?.isConnected) return
    const active = document.activeElement
    if (active === target) return
    if (active == null || active === document.body) target.focus()
  }, [pendingAction])

  const bridgeStatus = bridgeState.status
  const bridgeReady = bridgeStatus === 'ready'
  const bridgeFailed = bridgeStatus === 'error'
  const bridgeErrorMessage = bridgeState.error?.message ?? 'Host connection failed.'
  const features: Record<StorageScope, StorageFeature | undefined> = {
    storage,
    cloudStorage,
    secureStorage,
  }
  const feature = features[scope]
  const scopeOption = STORAGE_SCOPES.find((item) => item.value === scope) ?? STORAGE_SCOPES[0]!
  const scopeLabel = scopeOption.label
  const scopeState = resolveFeatureState({
    available: feature != null,
    status: bridgeStatus,
    platform: bridgeState.platform,
    hostMode,
  })
  const canOperate = bridgeReady && feature != null && pendingAction === null
  const knownKeys = keysByScope[scope]
  const autoReadFeature = features[autoReadRequest.scope]

  useEffect(() => {
    if (bridgeStatus !== 'ready' || autoReadFeature == null) return undefined
    if (autoReadRequest.key.length === 0) return undefined
    const targetScope = autoReadRequest.scope
    const targetKey = autoReadRequest.key
    const targetFeature = autoReadFeature
    const label = storageScopeLabel(targetScope)
    let active = true
    const requestId = ++requestTokenRef.current
    const readStoredValue = async () => {
      setPendingAction('read')
      setSnapshot({ scope: targetScope, key: targetKey, kind: 'pending' })
      try {
        const stored = await targetFeature.get(targetKey)
        if (!active || requestId !== requestTokenRef.current) return
        if (stored == null) {
          setSnapshot({ scope: targetScope, key: targetKey, kind: 'absent' })
        } else {
          setSnapshot({ scope: targetScope, key: targetKey, kind: 'present', value: stored })
          recordKey(targetScope, targetKey)
        }
      } catch (error: unknown) {
        if (!active || requestId !== requestTokenRef.current) return
        const message = describeError(error)
        setSnapshot({
          scope: targetScope,
          key: targetKey,
          kind: 'error',
          message: `Could not read "${targetKey}" from ${label}: ${message}`,
        })
        setOutcome({ kind: classifyStorageError(error), message: `${label}: ${message}` })
      } finally {
        if (active && requestId === requestTokenRef.current) setPendingAction(null)
      }
    }
    void readStoredValue()
    return () => {
      active = false
      requestTokenRef.current += 1
    }
  }, [autoReadFeature, autoReadRequest, bridgeStatus, recordKey])

  const scopeDescription = bridgeFailed
    ? `Bridge connection failed: ${bridgeErrorMessage}`
    : bridgeStatus !== 'ready'
      ? 'Waiting for host capabilities…'
      : feature != null
        ? `${scopeLabel} is available on this host (${scopeState}).`
        : `${scopeLabel} is unavailable on this host.`
  const limitsText = bridgeFailed
    ? 'Bridge connection failed'
    : bridgeStatus !== 'ready'
      ? 'Waiting for host capabilities'
      : feature != null
        ? formatStorageLimits(feature.limits)
        : 'not exposed while unavailable'

  let currentView: StorageCurrentView
  if (bridgeFailed) {
    currentView = { state: 'error', message: `Bridge connection failed: ${bridgeErrorMessage}` }
  } else if (bridgeStatus !== 'ready') {
    currentView = { state: 'pending', message: 'Waiting for host capabilities…' }
  } else if (feature == null) {
    currentView = { state: 'unavailable', message: `Not available in ${scopeLabel}.` }
  } else if (key.length === 0) {
    currentView = { state: 'unknown', message: 'Enter a storage key to check the stored value.' }
  } else if (snapshot.scope !== scope || snapshot.key !== key) {
    currentView = { state: 'unknown', message: 'Not checked for this key — press Read.' }
  } else if (snapshot.kind === 'present') {
    currentView = { state: 'present', value: snapshot.value }
  } else if (snapshot.kind === 'absent') {
    currentView = { state: 'absent', message: `Not set in ${scopeLabel}.` }
  } else if (snapshot.kind === 'pending') {
    currentView = { state: 'pending', message: snapshot.message ?? 'Reading…' }
  } else if (snapshot.kind === 'error') {
    currentView = { state: 'error', message: snapshot.message }
  } else {
    currentView = { state: 'unknown', message: snapshot.message ?? 'Not checked for this key — press Read.' }
  }

  const handleScopeChange = (nextScope: StorageScope) => {
    if (pendingAction !== null || nextScope === scope) return
    const nextLabel = storageScopeLabel(nextScope)
    const nextFeature = features[nextScope]
    setScope(nextScope)
    setSnapshot({ scope: nextScope, key, kind: 'unknown' })
    setAutoReadRequest({ scope: nextScope, key })
    setOutcome(
      bridgeFailed
        ? { kind: 'failed', message: `Bridge connection failed: ${bridgeErrorMessage}` }
        : bridgeStatus !== 'ready'
          ? { kind: 'idle', message: `Selected ${nextLabel}; waiting for host capabilities.` }
          : nextFeature == null
            ? { kind: 'unsupported', message: `${nextLabel} is unavailable on this host.` }
            : { kind: 'idle', message: `Selected ${nextLabel}.` },
    )
  }

  const handleKeyChange = (nextKey: string) => {
    setKey(nextKey)
    setSnapshot({ scope, key: nextKey, kind: 'unknown' })
    if (bridgeStatus !== 'ready') setAutoReadRequest({ scope, key: nextKey })
  }

  const selectKnownKey = (knownKey: string) => {
    if (!canOperate) return
    setKey(knownKey)
    setSnapshot({ scope, key: knownKey, kind: 'unknown' })
    setOutcome({ kind: 'idle', message: `Selected key "${knownKey}" in ${scopeLabel}.` })
    setAutoReadRequest({ scope, key: knownKey })
  }

  const runStorage = (action: StorageAction) => {
    if (!canOperate || feature == null) return
    const targetScope = scope
    const targetKey = key
    const targetValue = value
    const targetFeature = feature
    const label = storageScopeLabel(targetScope)
    const requestId = ++requestTokenRef.current
    const isCurrent = () => mountedRef.current && requestId === requestTokenRef.current
    setPendingAction(action)
    setOutcome({
      kind: 'pending',
      message:
        action === 'save'
          ? `Saving "${targetKey}" in ${label}…`
          : action === 'read'
            ? `Reading "${targetKey}" from ${label}…`
            : `Removing "${targetKey}" from ${label}…`,
    })
    if (action === 'read') setSnapshot({ scope: targetScope, key: targetKey, kind: 'pending' })
    if (action === 'remove') {
      setSnapshot({ scope: targetScope, key: targetKey, kind: 'pending', message: 'Removing…' })
    }
    void (async () => {
      try {
        if (action === 'save') {
          await targetFeature.set(targetKey, targetValue)
          let stored: string | null
          try {
            stored = await targetFeature.get(targetKey)
          } catch (error: unknown) {
            if (!isCurrent()) return
            const message = describeError(error)
            setSnapshot({
              scope: targetScope,
              key: targetKey,
              kind: 'unknown',
              message: `Saved "${targetKey}", but verification failed; the stored value is unknown.`,
            })
            setOutcome({
              kind: classifyStorageError(error),
              message: `Saved "${targetKey}" in ${label}, but verification failed: ${message}. The write may have succeeded.`,
            })
            return
          }
          if (!isCurrent()) return
          const expected = targetFeature.limits.emptyValueIsAbsent === true && targetValue === '' ? null : targetValue
          if (stored === expected) {
            setSnapshot(
              stored === null
                ? { scope: targetScope, key: targetKey, kind: 'absent' }
                : { scope: targetScope, key: targetKey, kind: 'present', value: stored },
            )
            recordKey(targetScope, targetKey)
            setOutcome({
              kind: 'success',
              message:
                stored === targetValue
                  ? `Saved "${targetKey}" in ${label}; read-after-write matched.`
                  : `Saved "${targetKey}" in ${label}; the host stores empty values as absent.`,
            })
          } else {
            setSnapshot(
              stored === null
                ? { scope: targetScope, key: targetKey, kind: 'absent' }
                : { scope: targetScope, key: targetKey, kind: 'present', value: stored },
            )
            setOutcome({
              kind: 'failed',
              message: `Saved "${targetKey}" in ${label}, but read-after-write returned ${formatStoredValue(stored)}.`,
            })
          }
        } else if (action === 'read') {
          const stored = await targetFeature.get(targetKey)
          if (!isCurrent()) return
          if (stored == null) {
            setSnapshot({ scope: targetScope, key: targetKey, kind: 'absent' })
            setOutcome({ kind: 'success', message: `"${targetKey}" is not set in ${label}.` })
          } else {
            setSnapshot({ scope: targetScope, key: targetKey, kind: 'present', value: stored })
            recordKey(targetScope, targetKey)
            setOutcome({
              kind: 'success',
              message: `Read "${targetKey}" from ${label}: ${formatStoredValue(stored)}.`,
            })
          }
        } else {
          await targetFeature.remove(targetKey)
          let stored: string | null
          try {
            stored = await targetFeature.get(targetKey)
          } catch (error: unknown) {
            if (!isCurrent()) return
            const message = describeError(error)
            setSnapshot({
              scope: targetScope,
              key: targetKey,
              kind: 'unknown',
              message: `Removed "${targetKey}", but verification failed; the stored value is unknown.`,
            })
            setOutcome({
              kind: classifyStorageError(error),
              message: `Removed "${targetKey}" from ${label}, but verification failed: ${message}. The removal may have succeeded.`,
            })
            return
          }
          if (!isCurrent()) return
          if (stored === null) {
            setSnapshot({ scope: targetScope, key: targetKey, kind: 'absent' })
            setOutcome({ kind: 'success', message: `Removed "${targetKey}" from ${label}; now not set.` })
          } else {
            setSnapshot({ scope: targetScope, key: targetKey, kind: 'present', value: stored })
            setOutcome({
              kind: 'failed',
              message: `Removed "${targetKey}" from ${label}, but read-back still returned ${formatStoredValue(stored)}.`,
            })
          }
        }
      } catch (error: unknown) {
        if (!isCurrent()) return
        const message = describeError(error)
        if (action === 'read') {
          setSnapshot({
            scope: targetScope,
            key: targetKey,
            kind: 'error',
            message: `Could not read "${targetKey}" from ${label}: ${message}`,
          })
        } else if (action === 'remove') {
          setSnapshot({
            scope: targetScope,
            key: targetKey,
            kind: 'unknown',
            message: 'Remove failed; the stored value may be unchanged or removed.',
          })
        }
        setOutcome({ kind: classifyStorageError(error), message: `${label}: ${message}` })
      } finally {
        if (isCurrent()) setPendingAction(null)
      }
    })()
  }

  const displayOutcome: StorageOutcome = bridgeFailed
    ? { kind: 'failed', message: `Bridge connection failed: ${bridgeErrorMessage}` }
    : bridgeReady && feature == null
      ? { kind: 'unsupported', message: `${scopeLabel} is unavailable on this host.` }
      : outcome

  return (
    <Stack gap="sm">
      <Subheadline Component="h3" weight="2" className={styles.heading()}>
        Storage
      </Subheadline>
      <Text className="text-muted-foreground">
        Device, cloud and secure storage share one key-value contract but expose separate features, sources and limits.
        Pick one scope, inspect its live stored value, and reuse keys already known in this session for that scope.
      </Text>
      <Field label="Storage scope" description={scopeDescription}>
        <NativeSelect
          size="sm"
          before={<IconDeviceFloppy aria-hidden="true" />}
          value={scope}
          disabled={pendingAction !== null}
          onChange={(event) => {
            interactionFocusRef.current = event.currentTarget
            handleScopeChange(event.target.value as StorageScope)
          }}
        >
          {STORAGE_SCOPES.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </NativeSelect>
      </Field>
      <Surface
        variant="surface"
        className="flex flex-col gap-space-2 p-space-3"
        data-testid="storage-detail"
        data-scope={scope}
        data-source={scopeState}
        data-available={feature != null ? 'true' : 'false'}
      >
        <Stack direction="row" gap="sm" align="center" className="flex-wrap">
          <Text weight="2">{scopeLabel}</Text>
          <Tag
            size="sm"
            data-testid="storage-source"
            data-source={scopeState}
            className={featureTagVariants({ state: scopeState })}
          >
            {scopeState}
          </Tag>
        </Stack>
        <Caption className="[overflow-wrap:anywhere]">{scopeOption.description}</Caption>
        <Caption data-testid="storage-limits" className="[overflow-wrap:anywhere]">
          Limits: {limitsText}
        </Caption>
      </Surface>
      <div className={styles.row()}>
        <Field
          label="Storage key"
          description="Known keys are listed below for the selected scope. Empty keys are rejected by the host."
        >
          <Input
            size="sm"
            value={key}
            disabled={pendingAction !== null}
            onChange={(event) => {
              interactionFocusRef.current = event.currentTarget
              handleKeyChange(event.target.value)
            }}
          />
        </Field>
        <Field
          label="Storage value"
          description="Draft to save; the stored value is verified from the host after writes."
        >
          <Input
            size="sm"
            value={value}
            disabled={pendingAction !== null}
            onChange={(event) => {
              interactionFocusRef.current = event.currentTarget
              setValue(event.target.value)
            }}
          />
        </Field>
      </div>
      <Surface
        variant="subtle"
        className="flex min-w-0 flex-col gap-space-2 p-space-3"
        data-testid="storage-current"
        data-state={currentView.state}
      >
        <Stack direction="row" gap="sm" align="center" className="flex-wrap">
          <Text weight="2">Current stored value</Text>
          <Caption className="min-w-0 [overflow-wrap:anywhere]">
            {scopeLabel} · key "{key.length > 0 ? key : '—'}"
          </Caption>
        </Stack>
        {currentView.state === 'present' ? (
          <Text className="min-w-0 [overflow-wrap:anywhere]">
            <Code className="break-words whitespace-pre-wrap">{JSON.stringify(currentView.value)}</Code>
          </Text>
        ) : (
          <Text
            className={
              currentView.state === 'error'
                ? 'min-w-0 [overflow-wrap:anywhere] text-destructive'
                : 'min-w-0 [overflow-wrap:anywhere] text-muted-foreground'
            }
          >
            {currentView.message}
          </Text>
        )}
      </Surface>
      <Stack gap="sm">
        <Stack direction="row" gap="sm" align="center" className="flex-wrap">
          <Text weight="2">Known keys in {scopeLabel}</Text>
          <Caption>Session-only per scope; switching host preview resets this list.</Caption>
        </Stack>
        {knownKeys.length === 0 ? (
          <Caption data-testid="storage-known-keys-empty">No keys recorded for this scope yet.</Caption>
        ) : (
          <Stack direction="row" gap="sm" align="center" className="flex-wrap" data-testid="storage-known-keys">
            {knownKeys.map((knownKey) => (
              <Button
                key={knownKey}
                variant={key === knownKey ? 'secondary' : 'outline'}
                size="sm"
                aria-pressed={key === knownKey}
                disabled={!canOperate}
                className="max-w-full min-w-0 text-left [overflow-wrap:anywhere]"
                onClick={(event) => {
                  interactionFocusRef.current = event.currentTarget
                  selectKnownKey(knownKey)
                }}
              >
                {knownKey}
              </Button>
            ))}
          </Stack>
        )}
      </Stack>
      <Stack direction="row" gap="sm" align="center" className="flex-wrap">
        <Button
          variant="secondary"
          size="sm"
          disabled={!canOperate}
          loading={pendingAction === 'save'}
          before={<IconUpload aria-hidden="true" />}
          onClick={(event) => {
            interactionFocusRef.current = event.currentTarget
            runStorage('save')
          }}
        >
          Save
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={!canOperate}
          loading={pendingAction === 'read'}
          before={<IconDownload aria-hidden="true" />}
          onClick={(event) => {
            interactionFocusRef.current = event.currentTarget
            runStorage('read')
          }}
        >
          Read
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={!canOperate}
          loading={pendingAction === 'remove'}
          before={<IconTrash aria-hidden="true" />}
          onClick={(event) => {
            interactionFocusRef.current = event.currentTarget
            runStorage('remove')
          }}
        >
          Remove
        </Button>
      </Stack>
      <Caption
        role="status"
        data-testid="storage-status"
        data-outcome={displayOutcome.kind}
        className={
          displayOutcome.kind === 'failed' || displayOutcome.kind === 'declined'
            ? 'min-w-0 [overflow-wrap:anywhere] text-destructive'
            : 'min-w-0 [overflow-wrap:anywhere] text-muted-foreground'
        }
      >
        {displayOutcome.message}
      </Caption>
    </Stack>
  )
}

export function CapabilitiesLab() {
  const descriptionId = useId()
  return (
    <Section header="Unibridge capabilities lab" data-testid="capabilities-lab" aria-describedby={descriptionId}>
      <Stack gap="lg">
        <div className={styles.stack()}>
          <Text id={descriptionId} className="text-muted-foreground">
            Live host capabilities from <Code>@unibridge/react</Code>. Supported features invoke the current host;
            unavailable actions stay disabled, while controls keep MINIS fallbacks.
          </Text>
          <FeatureSupport />
        </div>
        <Divider />
        <HostControlsDemo />
        <Divider />
        <DialogDemo />
        <Divider />
        <LifecycleLinksDemo />
        <Divider />
        <HapticsDemo />
        <Divider />
        <ClosingConfirmationDemo />
        <Divider />
        <DeviceActionsDemo />
        <Divider />
        <StorageDemo />
      </Stack>
    </Section>
  )
}
