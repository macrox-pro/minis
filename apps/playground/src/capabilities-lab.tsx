import {
  Button,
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
import type { DialogState, FeatureName, PendingDialog, StorageFeature, StorageLimits } from '@unibridge/core'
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
import { useEffect, useId, useState } from 'react'
import type { ReactNode } from 'react'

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
  ready,
  platform,
  hostMode,
  hasControlFallback = false,
}: {
  available: boolean
  ready: boolean
  platform: string | undefined
  hostMode: 'auto' | 'browser' | 'telegram' | 'vk' | 'ok' | 'max'
  hasControlFallback?: boolean
}): FeatureState {
  if (!ready) return 'pending'
  if (available) {
    if (platform === 'browser') return 'browser-fallback'
    if (hostMode !== 'auto') return 'mock'
    return 'native'
  }
  return hasControlFallback ? 'control-fallback' : 'unavailable'
}

function FeatureRow({
  item,
  ready,
  platform,
  hostMode,
}: {
  item: FeatureItem
  ready: boolean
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
    ready,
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
  const ready = bridgeState.status === 'ready'
  return (
    <Stack gap="sm">
      <Text className="text-muted-foreground">
        Runtime feature availability from <Code>useFeature</Code>: native host features, mock preview features, browser
        adapter fallbacks, Minis control fallbacks, pending and unavailable are labelled separately. Browser adapter
        features are never shown as native host support.
      </Text>
      <div className={styles.featureList()}>
        {FEATURES.map((item) => (
          <FeatureRow key={item.name} item={item} ready={ready} platform={bridgeState.platform} hostMode={hostMode} />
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
        description="Native hosts render their own buttons; fallback hosts render Minis Buttons through ControlSlot."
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
      .alert('Minis alert from useDialog.')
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
        <Code>useDialog</Code> uses native host dialogs when present and the Minis Modal fallback otherwise. Dialog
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
  const haptics = useFeature('haptics')
  const [status, setStatus] = useState('No haptic fired yet.')

  return (
    <Stack gap="sm">
      <Subheadline Component="h3" weight="2" className={styles.heading()}>
        Haptics
      </Subheadline>
      <Text className="text-muted-foreground">
        {haptics
          ? 'Host haptics are available; trigger impact, notification and selection feedback.'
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
  const closingConfirmation = useFeature('closingConfirmation')
  const [enabled, setEnabled] = useState(false)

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
              .share({ link: PLAYGROUND_URL, text: 'Minis Playground' })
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

type StorageScope = 'storage' | 'cloudStorage' | 'secureStorage'

type StorageOutcome = {
  kind: 'idle' | 'pending' | 'success' | 'declined' | 'unsupported' | 'failed'
  message: string
}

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
  const code =
    error != null && typeof error === 'object' && 'code' in error && typeof error.code === 'string'
      ? error.code
      : undefined
  if (code === 'user_declined' || code === 'declined' || code === 'cancelled') return 'declined'
  if (code === 'unsupported_feature' || code === 'not_supported') return 'unsupported'
  return 'failed'
}

function StorageDemo() {
  const bridgeState = useBridgeState()
  const { hostMode } = usePlaygroundTheme()
  const storage = useFeature('storage')
  const cloudStorage = useFeature('cloudStorage')
  const secureStorage = useFeature('secureStorage')
  const ready = bridgeState.status === 'ready'
  const [scope, setScope] = useState<StorageScope>('storage')
  const [key, setKey] = useState('minis-playground-note')
  const [value, setValue] = useState('Hello from the Minis playground')
  const [outcome, setOutcome] = useState<StorageOutcome>({ kind: 'idle', message: 'No storage action yet.' })
  const features: Record<StorageScope, StorageFeature | undefined> = {
    storage,
    cloudStorage,
    secureStorage,
  }
  const feature = features[scope]
  const available = feature != null
  const scopeLabel = STORAGE_SCOPES.find((item) => item.value === scope)?.label ?? scope

  const runStorage = (action: 'save' | 'read' | 'remove') => {
    if (!feature) {
      setOutcome({ kind: 'unsupported', message: `${scope} is unavailable on this host.` })
      return
    }
    setOutcome({
      kind: 'pending',
      message: `${action === 'save' ? 'Saving' : action === 'read' ? 'Reading' : 'Removing'} "${key}" in ${scope}…`,
    })
    void (async () => {
      try {
        if (action === 'save') {
          await feature.set(key, value)
          // Unibridge 0.4.2 has no key enumeration; confirm the known key by reading it back.
          const stored = await feature.get(key)
          setOutcome({
            kind: 'success',
            message:
              stored === value
                ? `Saved "${key}" in ${scope}; read-after-write matched.`
                : `Saved "${key}" in ${scope}, but read-after-write returned ${stored == null ? 'no value' : `"${stored}"`}.`,
          })
        } else if (action === 'read') {
          const stored = await feature.get(key)
          setOutcome({
            kind: 'success',
            message: stored == null ? `"${key}" is not set in ${scope}.` : `Read "${key}": ${stored}`,
          })
        } else {
          await feature.remove(key)
          setOutcome({ kind: 'success', message: `Removed "${key}" from ${scope}.` })
        }
      } catch (error: unknown) {
        setOutcome({ kind: classifyStorageError(error), message: `${scope}: ${describeError(error)}` })
      }
    })()
  }

  return (
    <Stack gap="sm">
      <Subheadline Component="h3" weight="2" className={styles.heading()}>
        Storage
      </Subheadline>
      <Text className="text-muted-foreground">
        Device, cloud and secure storage share one key-value contract but expose separate features, sources and limits.
        Unibridge 0.4.2 has no key-listing API: this panel acts on known keys only and confirms saves with a read-back.
      </Text>
      <div className="grid gap-space-2 sm:grid-cols-3">
        {STORAGE_SCOPES.map((item) => {
          const itemFeature = features[item.value]
          const state = resolveFeatureState({
            available: itemFeature != null,
            ready,
            platform: bridgeState.platform,
            hostMode,
          })
          return (
            <Surface
              key={item.value}
              variant={scope === item.value ? 'surface' : 'subtle'}
              className="flex flex-col gap-space-1 p-space-2"
              data-testid={`storage-scope-${item.value}`}
              data-source={state}
              data-available={itemFeature != null ? 'true' : 'false'}
            >
              <Text weight="2">{item.label}</Text>
              <Text className="text-size-caption-1 leading-caption-1 text-muted-foreground">{item.description}</Text>
              <Text
                className="text-size-caption-1 leading-caption-1 text-foreground"
                data-testid={`storage-source-${item.value}`}
              >
                Source: {state} · {itemFeature != null ? 'available' : 'unavailable'}
              </Text>
              <Text
                className="text-size-caption-1 leading-caption-1 text-muted-foreground"
                data-testid={`storage-limits-${item.value}`}
              >
                Limits: {itemFeature ? formatStorageLimits(itemFeature.limits) : 'not exposed while unavailable'}
              </Text>
            </Surface>
          )
        })}
      </div>
      <Field
        label="Storage scope"
        description={
          available
            ? `${scopeLabel} is available on this host (${resolveFeatureState({
                available,
                ready,
                platform: bridgeState.platform,
                hostMode,
              })}).`
            : `${scopeLabel} is unavailable on this host.`
        }
      >
        <NativeSelect
          size="sm"
          before={<IconDeviceFloppy aria-hidden="true" />}
          value={scope}
          onChange={(event) => {
            const next = event.target.value as StorageScope
            const nextFeature = features[next]
            setScope(next)
            setOutcome(
              nextFeature
                ? { kind: 'idle', message: `Selected ${next}; known-key actions are ready.` }
                : { kind: 'unsupported', message: `${next} is unavailable on this host.` },
            )
          }}
        >
          <option value="storage">Device storage</option>
          <option value="cloudStorage">Cloud storage</option>
          <option value="secureStorage">Secure storage</option>
        </NativeSelect>
      </Field>
      <div className={styles.row()}>
        <Field label="Storage key" description="Known key; no persisted key list is available.">
          <Input size="sm" value={key} onChange={(event) => setKey(event.target.value)} />
        </Field>
        <Field label="Storage value" description="Saved value; read back immediately after write.">
          <Input size="sm" value={value} onChange={(event) => setValue(event.target.value)} />
        </Field>
      </div>
      <Stack direction="row" gap="sm" align="center" className="flex-wrap">
        <Button
          variant="secondary"
          size="sm"
          disabled={!available || !ready}
          before={<IconUpload aria-hidden="true" />}
          onClick={() => runStorage('save')}
        >
          Save
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={!available || !ready}
          before={<IconDownload aria-hidden="true" />}
          onClick={() => runStorage('read')}
        >
          Read
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={!available || !ready}
          before={<IconTrash aria-hidden="true" />}
          onClick={() => runStorage('remove')}
        >
          Remove
        </Button>
      </Stack>
      <Text
        className={
          outcome.kind === 'failed' || outcome.kind === 'declined'
            ? 'm-0 text-size-caption-1 leading-caption-1 text-destructive'
            : styles.status()
        }
        data-testid="storage-status"
        data-outcome={outcome.kind}
        role="status"
      >
        {outcome.message}
      </Text>
    </Stack>
  )
}

export function CapabilitiesLab() {
  const panelId = useId()
  return (
    <Section header="Unibridge capabilities lab" data-testid="capabilities-lab" aria-describedby={panelId}>
      <Stack gap="lg">
        <div id={panelId} className={styles.stack()}>
          <Text className="text-muted-foreground">
            Live host capabilities from <Code>@unibridge/react</Code>. Supported features invoke the current host;
            unavailable actions stay disabled, while controls keep Minis fallbacks.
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
