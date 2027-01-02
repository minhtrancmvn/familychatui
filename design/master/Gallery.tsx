// The component library: each component in its variants and states, in both themes where the theme matters.
import type { ReactNode } from 'react'
import type { FrameDef } from '@studio/types'
import { App, type Device } from '../components/App'
import { ModelAvatar, ProfileAvatar } from '../components/Avatars'
import { Button } from '../components/Button'
import { ModelCard, ModelOption } from '../components/Cards'
import { Composer } from '../components/Composer'
import { LANGUAGES, Segmented, Spinner, Toggle } from '../components/Controls'
import { SearchField, TextField } from '../components/Fields'
import { FileCard } from '../components/FileCard'
import { Icon, type IconName } from '../components/Icon'
import { IconButton } from '../components/IconButton'
import { Logo } from '../components/Logo'
import { Markdown } from '../components/Markdown'
import { Menu, MenuItem } from '../components/Menu'
import { Reply, UserMessage } from '../components/Message'
import { ModelMenu } from '../components/ModelMenu'
import { Usage } from '../components/Usage'
import { MODELS } from '../data/app'
import { CHATS, PROFILES, type AppState } from '../data/family'
import { fileIn } from '../data/files'
import icons from '../data/icons.json'
import { c, col, row, text } from './ds'

function Board({ title, device = 'desktop', width, state, children }: { title: string; device?: Device; width: number; state?: Partial<AppState>; children: ReactNode }) {
  return (
    <App device={device} state={state} grow style={{ width, minHeight: 0, gap: 28, padding: 32 }}>
      <h1 style={text('title-md')}>{title}</h1>
      {children}
    </App>
  )
}
function Set({ name, children, stack }: { name: string; children: ReactNode; stack?: boolean }) {
  return (
    <section style={col(12)}>
      <h2 style={{ color: c('muted'), ...text('caption-medium') }}>{name}</h2>
      <div style={stack ? col(16) : row(12, { flexWrap: 'wrap' })}>{children}</div>
    </section>
  )
}

const reply = (chat: string) => CHATS.find((x) => x.id === chat)!.messages[1]
const sent = (chat: string) => CHATS.find((x) => x.id === chat)!.messages[0]

const buttons = (
  <>
    <Set name="Variants">
      <Button variant="primary">Save</Button>
      <Button>Cancel</Button>
      <Button variant="ghost">PDF</Button>
      <Button variant="danger">Delete chat</Button>
    </Set>
    <Set name="Disabled">
      <Button variant="primary" disabled>Save</Button>
      <Button disabled>Cancel</Button>
      <Button variant="danger" disabled>Delete chats</Button>
    </Set>
    <Set name="Small and large">
      <Button size="sm">Cancel</Button>
      <Button size="lg" variant="primary">Unlock chats</Button>
    </Set>
    <Set name="Icon buttons: quiet, Send, Send with nothing to send, Stop">
      <IconButton icon="ellipsis" label="Chat menu" />
      <IconButton icon="arrow-up" fill="accent" label="Send" />
      <IconButton icon="arrow-up" fill="accent" label="Send" disabled />
      <IconButton icon="square" iconSize={14} filledIcon fill="text" label="Stop" />
    </Set>
  </>
)

const page = 'Components'
export const galleryFrames: FrameDef[] = [
  {
    id: 'components-brand', title: 'Logo and avatars', group: 'Brand', page, section: 'Brand', width: 640, height: 416, notes: 'The app icon, people and models. Avatars scale: the corner and the emoji follow the size. The logo shape is the one in `src/components/logo.tsx`.',
    render: () => (
      <Board title="Logo and avatars" width={640}>
        <Set name="Logo">{[56, 30, 22].map((s) => <Logo key={s} size={s} />)}</Set>
        <Set name="People">{PROFILES.map((p) => <ProfileAvatar key={p.id} profile={p} size={64} />)}<ProfileAvatar profile={PROFILES[0]} size={34} /><ProfileAvatar profile={PROFILES[0]} size={22} /></Set>
        <Set name="Models: Auto, provider logos, initials">{MODELS.map((m) => <ModelAvatar key={m.id} model={m} size={32} />)}</Set>
      </Board>
    ),
  },
  {
    id: 'components-icons', title: 'Icons', group: 'Brand', page, section: 'Brand', width: 900, height: 616, notes: 'Every lucide icon the app uses. Import by name from `lucide-react`; sizes 12, 14, 16, 18 and 20.',
    render: () => (
      <Board title="Icons" width={900}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gap: 20 }}>
          {(Object.keys(icons) as IconName[]).map((name) => (
            <div key={name} style={col(8, { alignItems: 'center', textAlign: 'center' })}>
              <Icon name={name} />
              <span style={{ color: c('muted'), ...text('caption-regular') }}>{name}</span>
            </div>
          ))}
        </div>
      </Board>
    ),
  },
  { id: 'components-buttons-desktop', title: 'Buttons, desktop', group: 'Controls', page, section: 'Controls', width: 560, height: 484, notes: 'Desktop heights: 40, small 32, large 48, icon 36. A label is a verb and its object.', render: () => <Board title="Buttons, desktop" width={560}>{buttons}</Board> },
  { id: 'components-buttons-phone', title: 'Buttons, phone', group: 'Controls', page, section: 'Controls', width: 560, height: 500, notes: 'Phone heights: 44 for every size but large (48).', render: () => <Board title="Buttons, phone" device="phone" width={560}>{buttons}</Board> },
  { id: 'components-buttons-dark', title: 'Buttons, dark', group: 'Controls', page, section: 'Controls', width: 560, height: 484, notes: 'The same buttons in the dark theme.', render: () => <Board title="Buttons, dark" state={{ theme: 'dark' }} width={560}>{buttons}</Board> },
  {
    id: 'components-controls', title: 'Fields and controls', group: 'Controls', page, section: 'Controls', width: 560, height: 1004, notes: 'Fields are 48 tall with corners of 12. An error is a red border and a sentence, never colour alone.',
    render: () => (
      <Board title="Fields and controls" width={560}>
        <Set name="Text field: default, focused, with a rule, wrong" stack>
          <TextField label="Name" value="" placeholder="Name" />
          <TextField label="Name" value="Mai" focused />
          <TextField type="password" label="New password" value="" help="At least 8 characters." />
          <TextField type="password" label="Repeat new password" value="nha-minh" error="The new passwords don't match." />
        </Set>
        <Set name="Search: sidebar, page, in a menu" stack>
          <SearchField value="" placeholder="Search chats" />
          <SearchField look="page" value="deep" placeholder="Search models" />
          <SearchField look="menu" value="" placeholder="Search models" />
        </Set>
        <Set name="Switch: on, off, disabled"><Toggle on label="On" /><Toggle on={false} label="Off" /><Toggle on disabled label="Disabled" /></Set>
        <Set name="One of a few"><Segmented label="Language" value="en" options={LANGUAGES} /></Set>
        <Set name="Loading"><Spinner /></Set>
      </Board>
    ),
  },
  {
    id: 'components-menus', title: 'Menus', group: 'Menus', page, section: 'Menus', width: 640, height: 544, notes: 'A small menu for a chat, and the model list. Escape, a choice or a tap outside closes them.',
    render: () => (
      <Board title="Menus" width={640}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 24 }}>
          <Menu at={{ position: 'static' }}>
            <MenuItem icon="pencil">Rename</MenuItem>
            <MenuItem icon="pin">Pin</MenuItem>
            <MenuItem icon="share-2">Share</MenuItem>
            <MenuItem danger icon="trash-2">Delete</MenuItem>
          </Menu>
          <ModelMenu selectedId={MODELS[0].id} at={{ position: 'static' }} />
        </div>
      </Board>
    ),
  },
  {
    id: 'components-composer', title: 'Message box', group: 'Chat', page, section: 'Chat', width: 832, height: 900, notes: 'Write, attach, choose a model, speak, send. While a reply is being written Send queues the next message and Stop ends the reply.',
    render: () => {
      const base = { modelId: MODELS[0].id, onModel: () => {}, onSend: () => {} }
      return (
        <Board title="Message box" width={832}>
          <Set name="Empty" stack><Composer {...base} /></Set>
          <Set name="Written, with a photo and a file being read" stack><Composer {...base} start={{ focused: true, draft: 'What is wrong with this plant?', attachments: [{ id: '1', name: 'balcony-plant.jpg', size: '1.8 MB', kind: 'image', src: 'pictures/balcony-plant.svg' }, { id: '2', name: 'fertiliser-label.pdf', size: '212 KB', kind: 'file', reading: true }] }} /></Set>
          <Set name="Speaking" stack><Composer {...base} start={{ voice: 'recording' }} /></Set>
          <Set name="A reply is being written, one message waits" stack><Composer {...base} streaming queued={[{ text: 'And what if it rains on Sunday?', modelId: MODELS[0].id }]} start={{ draft: 'Also find a hotel with a lift' }} /></Set>
        </Board>
      )
    },
  },
  {
    id: 'components-messages', title: 'Messages', group: 'Chat', page, section: 'Chat', width: 832, height: 1322, notes: 'A person is orange on the right, a model grey on the left with its tile and name. The bubble corner next to the speaker is tighter.',
    render: () => (
      <Board title="Messages" width={832}>
        <Set name="Sent: words, photo and file" stack><UserMessage message={sent('tap')} /><UserMessage message={sent('plant')} /></Set>
        <Set name="Reply with its actions" stack><Reply message={reply('tap')} latest /></Set>
        <Set name="Thinking, searching, being written" stack>
          <Reply message={{ ...reply('tap'), content: '', status: 'streaming' }} />
          <Reply message={{ ...reply('tap'), content: '', status: 'streaming', sources: [] }} />
          <Reply message={{ ...reply('tap'), content: 'Usually yes. Turn off the valve under', status: 'streaming' }} />
        </Set>
        <Set name="Stopped, failed" stack>
          <Reply message={{ ...reply('tap'), status: 'stopped' }} />
          <Reply message={{ ...reply('tap'), content: '', status: 'error', error: 'The reply took too long and was cut off.' }} />
        </Set>
      </Board>
    ),
  },
  {
    id: 'components-text', title: 'Text and files in a reply', group: 'Chat', page, section: 'Chat', width: 832, height: 1135, notes: 'Headings, lists, tables, code and file cards. Code blocks are dark in both themes. Formulas (KaTeX) are in the app but not drawn here.',
    render: () => (
      <Board title="Text and files in a reply" width={832}>
        <Set name="Headings and lists" stack><Markdown source={reply('trip').content} /></Set>
        <Set name="Table" stack><Markdown source={reply('medicine').content} /></Set>
        <Set name="Code" stack><Markdown source={'```python\n# Share the bill\ntotal = 850000\nprint(total / 5)\n```'} /></Set>
        <Set name="File: ready, being written, preparing a download, failed">
          <FileCard file={fileIn(reply('packing').content, 'packing-checklist.docx')} />
          <FileCard writing file={fileIn(reply('bin').content, 'rainbow-quiz.html')} />
          <FileCard download="busy" file={fileIn(reply('bin').content, 'daily-walk.pptx')} />
          <FileCard download="failed" file={fileIn(reply('bin').content, 'name-tag.stl')} />
        </Set>
      </Board>
    ),
  },
  {
    id: 'components-cards', title: 'Model cards', group: 'Cards', page, section: 'Cards', width: 832, height: 448, notes: 'Small ones to choose a model, large ones on Explore.',
    render: () => (
      <Board title="Model cards" width={832}>
        <Set name="To choose: chosen, not chosen">
          <div style={{ width: 240 }}><ModelOption selected model={MODELS[0]} note="Default" /></div>
          <div style={{ width: 240 }}><ModelOption model={MODELS[1]} note={MODELS[1].via} /></div>
        </Set>
        <Set name="On Explore" stack>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}><ModelCard isDefault model={MODELS[0]} /><ModelCard model={MODELS[1]} /></div>
        </Set>
      </Board>
    ),
  },
  { id: 'components-usage', title: 'Family usage', group: 'Cards', page, section: 'Cards', width: 704, height: 921, notes: 'Messages a day, with totals. People are only counted, never named. Pointing at a bar shows its day; Show as table gives the same numbers as text.', render: () => <Board title="Family usage" width={704}><Usage /></Board> },
]
