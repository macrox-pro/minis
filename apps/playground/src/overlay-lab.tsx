import {
  ActionSheet,
  Button,
  Divider,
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
import { useState } from 'react'

export function OverlayLab() {
  const [modalOpen, setModalOpen] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [actionsOpen, setActionsOpen] = useState(false)
  const [snackbarOpen, setSnackbarOpen] = useState(false)
  const [lastAction, setLastAction] = useState('No overlay action selected yet.')

  return (
    <Stack gap="md">
      <Stack direction="row" gap="sm" align="center" className="flex-wrap">
        <Button onClick={() => setModalOpen(true)}>Open modal</Button>
        <Button variant="secondary" onClick={() => setSheetOpen(true)}>
          Open sheet
        </Button>
        <Button variant="secondary" onClick={() => setActionsOpen(true)}>
          Open action sheet
        </Button>
        <Popover trigger={<Button variant="outline">Open popover</Button>} placement="bottom-start">
          <Stack gap="sm" className="max-w-56">
            <Subheadline Component="p" weight="2">
              Popover surface
            </Subheadline>
            <Text className="text-muted-foreground">
              Click a trigger again, press Escape, or use host Back on a host device to dismiss.
            </Text>
            <Button size="sm" onClick={() => setLastAction('Popover action selected')}>
              Choose option
            </Button>
          </Stack>
        </Popover>
        <Tooltip
          trigger={<Button variant="ghost">Hover or focus me</Button>}
          content="Tooltip from the Overlays group"
        />
        <Button variant="ghost" onClick={() => setSnackbarOpen(true)}>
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
              onClick={() => {
                setLastAction('Modal confirmed')
                setModalOpen(false)
              }}
            >
              Confirm
            </Button>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Close
            </Button>
          </Stack>
        </Stack>
      </Modal>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen} title="Sheet overlay">
        <Stack gap="md">
          <Text>The bottom sheet keeps full width and adds the bottom safe-area inset to its padding.</Text>
          <Field label="Display name" description="Editable while the sheet is open.">
            <Input defaultValue="Minis sandbox" />
          </Field>
          <Stack direction="row" gap="sm" align="center" className="flex-wrap">
            <Button
              onClick={() => {
                setLastAction('Sheet applied')
                setSheetOpen(false)
              }}
            >
              Apply
            </Button>
            <Button variant="ghost" onClick={() => setSheetOpen(false)}>
              Cancel
            </Button>
          </Stack>
        </Stack>
      </Sheet>

      <ActionSheet open={actionsOpen} onOpenChange={setActionsOpen} title="Choose an action">
        <Button
          variant="secondary"
          onClick={() => {
            setLastAction('Action sheet: Share')
            setActionsOpen(false)
          }}
        >
          Share
        </Button>
        <Button
          variant="destructive"
          onClick={() => {
            setLastAction('Action sheet: Delete')
            setActionsOpen(false)
          }}
        >
          Delete
        </Button>
        <Divider className="my-space-2" />
        <Button variant="ghost" onClick={() => setActionsOpen(false)}>
          Cancel
        </Button>
      </ActionSheet>

      <Snackbar open={snackbarOpen} onOpenChange={setSnackbarOpen} duration={4000}>
        Snackbar status message with a close control.
      </Snackbar>
    </Stack>
  )
}
