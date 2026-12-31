import {
  ActionSheet,
  Button,
  Divider,
  Dropdown,
  Field,
  Input,
  Modal,
  Popover,
  Sheet,
  Snackbar,
  Stack,
  Subheadline,
  Text,
  Tooltip,
} from '@macrox-pro/minis'
import {
  IconBell,
  IconCheck,
  IconClick,
  IconDeviceMobile,
  IconInfoCircle,
  IconList,
  IconShare,
  IconTrash,
  IconWindowMaximize,
  IconX,
} from '@tabler/icons-react'
import { useState } from 'react'

export function OverlayLab() {
  const [modalOpen, setModalOpen] = useState(false)
  const [protectedOpen, setProtectedOpen] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [actionsOpen, setActionsOpen] = useState(false)
  const [snackbarOpen, setSnackbarOpen] = useState(false)
  const [lastAction, setLastAction] = useState('No overlay action selected yet.')

  return (
    <Stack gap="md">
      <Stack direction="row" gap="sm" align="center" className="flex-wrap">
        <Button before={<IconWindowMaximize aria-hidden="true" />} onClick={() => setModalOpen(true)}>
          Open modal
        </Button>
        <Button
          variant="outline"
          before={<IconWindowMaximize aria-hidden="true" />}
          onClick={() => setProtectedOpen(true)}
        >
          Open protected form
        </Button>
        <Button variant="secondary" before={<IconDeviceMobile aria-hidden="true" />} onClick={() => setSheetOpen(true)}>
          Open sheet
        </Button>
        <Button variant="secondary" before={<IconList aria-hidden="true" />} onClick={() => setActionsOpen(true)}>
          Open action sheet
        </Button>
        <Dropdown
          trigger={
            <Button variant="outline" before={<IconList aria-hidden="true" />}>
              Quick actions
            </Button>
          }
          items={[
            { id: 'share', label: 'Share', icon: <IconShare aria-hidden="true" /> },
            { id: 'delete', label: 'Delete', icon: <IconTrash aria-hidden="true" />, disabled: true },
          ]}
          onAction={(id) => setLastAction(`Dropdown: ${id}`)}
        />
        <Popover
          trigger={
            <Button variant="outline" before={<IconClick aria-hidden="true" />}>
              Open popover
            </Button>
          }
          placement="bottom-start"
        >
          <Stack gap="sm" className="max-w-56">
            <Subheadline Component="p" weight="2">
              Popover surface
            </Subheadline>
            <Text className="text-muted-foreground">
              Click a trigger again, press Escape, or use host Back on a host device to dismiss.
            </Text>
            <Button
              size="sm"
              before={<IconCheck aria-hidden="true" />}
              onClick={() => setLastAction('Popover action selected')}
            >
              Choose option
            </Button>
          </Stack>
        </Popover>
        <Tooltip
          trigger={
            <Button variant="ghost" before={<IconInfoCircle aria-hidden="true" />}>
              Hover or focus me
            </Button>
          }
          content="Tooltip from the Overlays group"
        />
        <Button variant="ghost" before={<IconBell aria-hidden="true" />} onClick={() => setSnackbarOpen(true)}>
          Show snackbar
        </Button>
      </Stack>

      <Text className="text-muted-foreground" data-testid="overlay-action">
        {lastAction}
      </Text>

      <Modal open={modalOpen} onOpenChange={setModalOpen} title="Modal overlay">
        <Stack gap="sm">
          <Text>
            Modal traps focus, locks scroll, closes on Escape or backdrop press, and releases host Back when it closes.
          </Text>
          <Stack direction="row" gap="sm" align="center" className="flex-wrap">
            <Button
              before={<IconCheck aria-hidden="true" />}
              onClick={() => {
                setLastAction('Modal confirmed')
                setModalOpen(false)
              }}
            >
              Confirm
            </Button>
            <Button variant="ghost" before={<IconX aria-hidden="true" />} onClick={() => setModalOpen(false)}>
              Close
            </Button>
          </Stack>
        </Stack>
      </Modal>

      <Modal open={protectedOpen} onOpenChange={setProtectedOpen} title="Protected form" dismissible={false}>
        <Stack gap="sm">
          <Text>
            This important form ignores backdrop, Escape and host Back. Use an explicit action to save or cancel.
          </Text>
          <Stack direction="row" gap="sm" align="center" className="flex-wrap">
            <Button
              before={<IconCheck aria-hidden="true" />}
              onClick={() => {
                setLastAction('Protected form saved')
                setProtectedOpen(false)
              }}
            >
              Save changes
            </Button>
            <Button variant="ghost" before={<IconX aria-hidden="true" />} onClick={() => setProtectedOpen(false)}>
              Cancel
            </Button>
          </Stack>
        </Stack>
      </Modal>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen} title="Sheet overlay">
        <Stack gap="md">
          <Text>The bottom sheet keeps full width and adds the bottom safe-area inset to its padding.</Text>
          <Field label="Display name" description="Editable while the sheet is open.">
            <Input defaultValue="MINIS sandbox" />
          </Field>
          <Stack direction="row" gap="sm" align="center" className="flex-wrap">
            <Button
              before={<IconCheck aria-hidden="true" />}
              onClick={() => {
                setLastAction('Sheet applied')
                setSheetOpen(false)
              }}
            >
              Apply
            </Button>
            <Button variant="ghost" before={<IconX aria-hidden="true" />} onClick={() => setSheetOpen(false)}>
              Cancel
            </Button>
          </Stack>
        </Stack>
      </Sheet>

      <ActionSheet open={actionsOpen} onOpenChange={setActionsOpen} title="Choose an action">
        <Button
          variant="secondary"
          before={<IconShare aria-hidden="true" />}
          onClick={() => {
            setLastAction('Action sheet: Share')
            setActionsOpen(false)
          }}
        >
          Share
        </Button>
        <Button
          variant="destructive"
          before={<IconTrash aria-hidden="true" />}
          onClick={() => {
            setLastAction('Action sheet: Delete')
            setActionsOpen(false)
          }}
        >
          Delete
        </Button>
        <Divider className="my-space-2" />
        <Button variant="ghost" before={<IconX aria-hidden="true" />} onClick={() => setActionsOpen(false)}>
          Cancel
        </Button>
      </ActionSheet>

      <Snackbar open={snackbarOpen} onOpenChange={setSnackbarOpen} duration={4000}>
        Snackbar status message with a close control.
      </Snackbar>
    </Stack>
  )
}
