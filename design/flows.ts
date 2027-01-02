// Flow maps of the Prototype tab. Each step is a frame of the file; hotspots say what is tapped (visible `text`, a
// `component` name or a CSS `selector`) and where it leads. `to: 'back'` goes to the previous step.
import type { FlowDef } from '@studio/types'

const label = (text: string) => `[aria-label="${text}"]`

export const flows: FlowDef[] = [
  {
    id: 'first-message',
    name: 'Unlock to first answer',
    file: 'phone',
    group: 'Chatting',
    description: 'From the family password to an answer: pick who is chatting, take a suggestion, read.',
    steps: [
      { screen: 'phone-login-filled', note: 'One password for the whole family.', hotspots: [{ text: 'Unlock chats', to: 'phone-profiles' }] },
      { screen: 'phone-profiles', note: 'Mai has a PIN. Dad would go straight in.', hotspots: [{ selector: label('Mai (PIN required)'), to: 'phone-profiles-pin', label: 'Mai' }] },
      { screen: 'phone-profiles-pin', note: 'The fourth digit checks the PIN at once.', hotspots: [{ selector: label('9'), to: 'phone-new-chat', label: 'Last digit' }] },
      { screen: 'phone-new-chat', hotspots: [{ selector: label('Plan a weekend trip for the family'), label: 'A suggestion', to: 'phone-chat-thinking' }] },
      { screen: 'phone-chat-thinking', hotspots: [{ after: 1500, to: 'phone-chat-writing', label: 'First words' }] },
      { screen: 'phone-chat-writing', note: 'A message sent now waits above the box.', hotspots: [{ after: 2000, to: 'phone-chat', label: 'Reply ends' }] },
      { screen: 'phone-chat' },
    ],
  },
  {
    id: 'file',
    name: 'Open and change a file',
    file: 'phone',
    group: 'Chatting',
    description: 'A file from an answer covers the screen on a phone. Changing it by hand changes the answer.',
    steps: [
      { screen: 'phone-chat-files', hotspots: [{ selector: label('Open packing-checklist.docx'), to: 'phone-file-document', label: 'The document' }] },
      { screen: 'phone-file-document', hotspots: [{ text: 'Edit', to: 'phone-file-editing' }, { selector: label('Close file'), to: 'back', label: 'Close' }] },
      { screen: 'phone-file-editing', hotspots: [{ text: 'Save changes', to: 'phone-file-document' }, { text: 'Cancel', to: 'phone-file-document' }] },
    ],
  },
  {
    id: 'chats',
    name: 'Find and tidy chats',
    file: 'phone',
    group: 'Chats',
    description: 'The drawer: open a chat, or rename and delete one.',
    steps: [
      { screen: 'phone-new-chat', hotspots: [{ selector: label('Open menu'), to: 'phone-chats', label: 'Menu' }] },
      { screen: 'phone-chats', hotspots: [{ selector: label('Options for Packing list and budget'), to: 'phone-chats-menu', label: 'Options' }, { selector: label('Packing list and budget'), to: 'phone-chat-files', label: 'Open the chat' }] },
      { screen: 'phone-chats-menu', hotspots: [{ text: 'Rename', to: 'phone-chats-rename' }, { text: 'Delete', to: 'phone-chats-delete' }] },
      { screen: 'phone-chats-rename', note: 'Enter or a tap elsewhere saves.' },
      { screen: 'phone-chats-delete', hotspots: [{ text: 'Cancel', to: 'phone-chats' }] },
      { screen: 'phone-chat-files' },
    ],
  },
  {
    id: 'people',
    name: 'Add and change people',
    file: 'phone',
    group: 'Family',
    description: 'Managing profiles. A PIN opens its own profile; the admin’s PIN opens any and may delete.',
    steps: [
      { screen: 'phone-profiles', hotspots: [{ text: 'Manage profiles', to: 'phone-profiles-managing' }] },
      { screen: 'phone-profiles-managing', hotspots: [{ selector: label('Edit Bin'), to: 'phone-profiles-pin-edit', label: 'Bin' }, { text: 'Add profile', to: 'phone-profiles-add' }, { text: 'Done', to: 'phone-profiles' }] },
      { screen: 'phone-profiles-pin-edit', note: 'Shown after the admin’s PIN: the editor with Delete profile.', hotspots: [{ selector: label('9'), to: 'phone-profiles-edit', label: 'Last digit' }] },
      { screen: 'phone-profiles-edit', hotspots: [{ text: 'Save profile', to: 'phone-profiles-managing' }] },
      { screen: 'phone-profiles-add', hotspots: [{ selector: label('Close'), to: 'phone-profiles-managing', label: 'Close' }] },
    ],
  },
  {
    id: 'desktop-file',
    name: 'A file beside the chat',
    file: 'desktop',
    group: 'Chatting',
    description: 'On a computer the file opens in the right half and the conversation stays.',
    steps: [
      { screen: 'desktop-new-chat', hotspots: [{ selector: label('Packing list and budget'), to: 'desktop-file-document', label: 'Open the chat' }] },
      { screen: 'desktop-file-document', hotspots: [{ selector: label('Open trip-budget.csv'), to: 'desktop-file-table', label: 'The budget' }, { text: 'Edit', to: 'desktop-file-editing' }] },
      { screen: 'desktop-file-editing', hotspots: [{ text: 'Save changes', to: 'desktop-file-document' }] },
      { screen: 'desktop-file-table', hotspots: [{ selector: label('Open packing-checklist.docx'), to: 'desktop-file-document', label: 'The document' }] },
    ],
  },
]
