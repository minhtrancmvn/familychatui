// Interactive prototypes (Prototype tab > Interactive): the screens of the canvas, live, on a phone and on a computer.
// What happens on one screen is there on the next: the state lives in the session (see components/App.tsx).
import type { LiveProject, LiveSteps } from '@studio/proto/live/types'
import type { Device } from '../components/App'
import { kit } from '../master/live'
import { Chat } from '../screens/Chat'
import { Explore } from '../screens/Explore'
import { Login } from '../screens/Login'
import { NewChat } from '../screens/NewChat'
import { Profiles } from '../screens/Profiles'
import { Settings } from '../screens/Settings'

const login: LiveSteps = {
  decisions: [
    {
      key: 'Password',
      title: 'When the family password is checked',
      button: 'Unlock chats',
      choices: [
        { label: 'Right', leads: 'Who’s chatting?' },
        { label: 'Wrong', leads: 'Red message, field emptied' },
        { label: 'Too many tries', leads: 'Wait 30 seconds' },
        { label: 'Security check fails', leads: 'Try again in a moment' },
      ],
    },
  ],
  fill: { 'Family password': 'mooncake' },
  hints: ['Any password works: pick the outcome beside the screen.'],
}
const profiles: LiveSteps = {
  decisions: [
    {
      key: 'PIN',
      title: 'When the fourth digit is typed',
      button: 'Any fourth digit',
      choices: [
        { label: 'Right', leads: 'New chat, or the editor' },
        { label: 'Wrong', leads: 'The dots shake and empty' },
      ],
    },
  ],
  hints: ['Mai and Bin have a PIN (any four digits). Dad and Bà Ngoại go straight in, in their own language.'],
}
const newChat: LiveSteps = { hints: ['Take a suggestion, or write and send.', 'Type @ to switch model. The clip adds a sample photo.'] }
const chat: LiveSteps = {
  decisions: [
    { key: 'Reply', title: 'When a reply ends', button: 'Send message', choices: [{ label: 'Arrives', leads: 'The whole answer' }, { label: 'Fails', leads: 'Red message, Regenerate' }] },
    { key: 'Download', title: 'When a file is downloaded', button: 'Download', choices: [{ label: 'Works', leads: 'The file' }, { label: 'Fails', leads: 'Red line on the card' }] },
    { key: 'Save file', title: 'When a changed file is saved', button: 'Save changes', choices: [{ label: 'Saved', leads: 'The preview' }, { label: 'Changed elsewhere', leads: 'Red line, the text stays' }] },
    { key: 'Share', title: 'When a chat is shared', button: 'Share', choices: [{ label: 'Sent', leads: 'A tick beside the person' }, { label: 'Fails', leads: 'Red line in the dialog' }] },
  ],
  hints: ['Answers are samples: there is no model behind the prototype.', 'Send twice quickly to see a message wait.'],
}
const explore: LiveSteps = { hints: ['Start chat opens New chat with that model.'] }
const settings: LiveSteps = {
  decisions: [{ key: 'Change password', title: 'When the family password is changed', button: 'Change password', choices: [{ label: 'Changed', leads: 'Confirmation under the form' }, { label: 'Current one is wrong', leads: 'Red message' }] }],
  hints: ['Dark theme and language change every screen.', 'Enter as Dad to see what a member gets.'],
}

const screens = (device: Device): LiveProject['components'] => ({
  [`${device}.login`]: { title: 'Login', render: () => <Login device={device} />, steps: login },
  [`${device}.profiles`]: { title: 'Profiles', render: () => <Profiles device={device} />, steps: profiles },
  [`${device}.new-chat`]: { title: 'New chat', render: () => <NewChat device={device} />, steps: newChat },
  [`${device}.chat`]: { title: 'Chat', render: () => <Chat device={device} />, steps: chat },
  [`${device}.explore`]: { title: 'Explore models', render: () => <Explore device={device} />, steps: explore },
  [`${device}.settings`]: { title: 'Settings', render: () => <Settings device={device} />, steps: settings },
})
const pages = ['Login', 'Profiles', 'New chat', 'Chat', 'Explore', 'Settings']

export const live: LiveProject = {
  kit,
  screens: [],
  components: { ...screens('phone'), ...screens('desktop') },
  entries: [
    { id: 'phone', name: 'The whole app', group: 'Phone', platform: 'mobile', start: 'phone.login', files: ['phone'], pages: { phone: pages } },
    { id: 'desktop', name: 'The whole app', group: 'Desktop', platform: 'web', start: 'desktop.login', files: ['desktop'], pages: { desktop: pages } },
  ],
}
