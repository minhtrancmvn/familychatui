// Canvas frames of the desktop file: one per screen and state. The component draws the state from its props.
import type { FrameDef } from '@studio/types'
import { DEFAULT_MODEL_ID } from '../data/app'
import { EIGHT, TRIP_ANSWER, tripReply } from '../data/family'
import { Login } from './Login'
import login from './Login.md?raw'
import { Profiles } from './Profiles'
import profiles from './Profiles.md?raw'
import { NewChat } from './NewChat'
import newChat from './NewChat.md?raw'
import { Chat } from './Chat'
import chat from './Chat.md?raw'
import { Explore } from './Explore'
import explore from './Explore.md?raw'
import { Settings } from './Settings'
import settings from './Settings.md?raw'

export const desktopFrames: FrameDef[] = [
  { id: 'desktop-login', title: 'default', page: 'Login', group: 'Login', section: 'Login', width: 1440, height: 900, notes: login, render: () => <Login device="desktop" /> },
  { id: 'desktop-login-filled', title: 'password typed, shown', page: 'Login', group: 'Login', section: 'Login', width: 1440, height: 900, notes: login, render: () => <Login device="desktop" password="trăng rằm tháng tám" shown focused /> },
  { id: 'desktop-login-wrong', title: 'wrong password', page: 'Login', group: 'Login', section: 'Login', width: 1440, height: 900, notes: login, render: () => <Login device="desktop" error="wrong" /> },
  { id: 'desktop-login-dark', title: 'dark', page: 'Login', group: 'Login', section: 'Login', width: 1440, height: 900, notes: login, render: () => <Login device="desktop" state={{ theme: 'dark' }} /> },
  { id: 'desktop-profiles', title: 'default', page: 'Profiles', group: 'Profiles', section: 'Pick', width: 1440, height: 900, notes: profiles, render: () => <Profiles device="desktop" /> },
  { id: 'desktop-profiles-empty', title: 'nobody yet', page: 'Profiles', group: 'Profiles', section: 'Pick', width: 1440, height: 900, notes: profiles, render: () => <Profiles device="desktop" state={{ profiles: [] }} /> },
  { id: 'desktop-profiles-full', title: 'eight people, dark', page: 'Profiles', group: 'Profiles', section: 'Pick', width: 1440, height: 900, notes: profiles, render: () => <Profiles device="desktop" state={{ theme: 'dark', profiles: EIGHT }} grow /> },
  { id: 'desktop-profiles-pin', title: 'PIN, two digits', page: 'Profiles', group: 'Profiles', section: 'PIN', width: 1440, height: 900, notes: profiles, render: () => <Profiles device="desktop" pinFor={{ id: 'mai', purpose: 'enter', digits: 2 }} /> },
  { id: 'desktop-profiles-managing', title: 'managing', page: 'Profiles', group: 'Profiles', section: 'Manage', width: 1440, height: 900, notes: profiles, render: () => <Profiles device="desktop" managing /> },
  { id: 'desktop-profiles-add', title: 'add someone', page: 'Profiles', group: 'Profiles', section: 'Manage', width: 1440, height: 900, notes: profiles, render: () => <Profiles device="desktop" managing editing="new" /> },
  { id: 'desktop-profiles-edit', title: 'edit, as the admin', page: 'Profiles', group: 'Profiles', section: 'Manage', width: 1440, height: 900, notes: profiles, render: () => <Profiles device="desktop" managing editing="bin" /> },
  { id: 'desktop-new-chat', title: 'default', page: 'New chat', group: 'New chat', section: 'New chat', width: 1440, height: 900, notes: newChat, render: () => <NewChat device="desktop" grow /> },
  { id: 'desktop-new-chat-models', title: 'choosing a model', page: 'New chat', group: 'New chat', section: 'New chat', width: 1440, height: 900, notes: newChat, render: () => <NewChat device="desktop" composer={{ menu: true }} /> },
  { id: 'desktop-new-chat-mention', title: '@ to switch model', page: 'New chat', group: 'New chat', section: 'New chat', width: 1440, height: 900, notes: newChat, render: () => <NewChat device="desktop" composer={{ draft: 'Plan our Sunday @g', focused: true }} /> },
  { id: 'desktop-new-chat-attachments', title: 'photo and a file being read', page: 'New chat', group: 'New chat', section: 'New chat', width: 1440, height: 900, notes: newChat, render: () => <NewChat device="desktop" composer={{ focused: true, draft: 'What is wrong with this plant?', attachments: [{ id: 'd1', name: 'balcony-plant.jpg', size: '1.8 MB', kind: 'image', src: 'pictures/balcony-plant.svg' }, { id: 'd2', name: 'fertiliser-label.pdf', size: '212 KB', kind: 'file', reading: true }] }} /> },
  { id: 'desktop-new-chat-speaking', title: 'speaking', page: 'New chat', group: 'New chat', section: 'New chat', width: 1440, height: 900, notes: newChat, render: () => <NewChat device="desktop" composer={{ voice: 'recording' }} /> },
  { id: 'desktop-new-chat-drop', title: 'dropping a file', page: 'New chat', group: 'New chat', section: 'New chat', width: 1440, height: 900, notes: newChat, render: () => <NewChat device="desktop" composer={{ dropping: true }} /> },
  { id: 'desktop-new-chat-vi', title: 'Vietnamese, Grandma', page: 'New chat', group: 'New chat', section: 'New chat', width: 1440, height: 900, notes: newChat, render: () => <NewChat device="desktop" state={{ profileId: 'grandma' }} /> },
  { id: 'desktop-new-chat-dark', title: 'dark', page: 'New chat', group: 'New chat', section: 'New chat', width: 1440, height: 900, notes: newChat, render: () => <NewChat device="desktop" state={{ theme: 'dark' }} /> },
  { id: 'desktop-chats-hidden', title: 'sidebar put away', page: 'New chat', group: 'New chat', section: 'Chats', width: 1440, height: 900, notes: newChat, render: () => <NewChat device="desktop" state={{ sidebarHidden: true }} /> },
  { id: 'desktop-chats-search', title: 'search, hit inside a message', page: 'New chat', group: 'New chat', section: 'Chats', width: 1440, height: 900, notes: newChat, render: () => <NewChat device="desktop" sidebar={{ query: 'grandma' }} /> },
  { id: 'desktop-chats-empty', title: 'no chats yet', page: 'New chat', group: 'New chat', section: 'Chats', width: 1440, height: 900, notes: newChat, render: () => <NewChat device="desktop" state={{ chats: [] }} /> },
  { id: 'desktop-chats-menu', title: 'menu of a chat', page: 'New chat', group: 'New chat', section: 'Chats', width: 1440, height: 900, notes: newChat, render: () => <NewChat device="desktop" sidebar={{ menuFor: 'packing' }} /> },
  { id: 'desktop-chat', title: 'answer with sources', page: 'Chat', group: 'Chat', section: 'Conversation', width: 1440, height: 900, notes: chat, render: () => <Chat device="desktop" /> },
  { id: 'desktop-chat-thinking', title: 'thinking', page: 'Chat', group: 'Chat', section: 'Conversation', width: 1440, height: 900, notes: chat, render: () => <Chat device="desktop" state={tripReply({ content: '', status: 'streaming', sources: undefined })} /> },
  { id: 'desktop-chat-writing', title: 'being written, one waiting', page: 'Chat', group: 'Chat', section: 'Conversation', width: 1440, height: 900, notes: chat, render: () => <Chat device="desktop" state={tripReply({ content: TRIP_ANSWER.slice(0, 214), status: 'streaming', sources: undefined })} queued={[{ text: 'And what if it rains on Sunday?', modelId: DEFAULT_MODEL_ID }]} /> },
  { id: 'desktop-chat-error', title: 'failed', page: 'Chat', group: 'Chat', section: 'Conversation', width: 1440, height: 900, notes: chat, render: () => <Chat device="desktop" state={tripReply({ content: '', status: 'error', error: 'The reply took too long and was cut off.', sources: undefined })} /> },
  { id: 'desktop-chat-table', title: 'table, pinned chat', page: 'Chat', group: 'Chat', section: 'Conversation', width: 1440, height: 900, notes: chat, render: () => <Chat device="desktop" state={{ chatId: 'medicine' }} /> },
  { id: 'desktop-chat-dark', title: 'dark', page: 'Chat', group: 'Chat', section: 'Conversation', width: 1440, height: 900, notes: chat, render: () => <Chat device="desktop" state={{ theme: 'dark' }} /> },
  { id: 'desktop-chat-loading', title: 'opening', page: 'Chat', group: 'Chat', section: 'Conversation', width: 1440, height: 900, notes: chat, render: () => <Chat device="desktop" load="loading" /> },
  { id: 'desktop-chat-missing', title: 'not found', page: 'Chat', group: 'Chat', section: 'Conversation', width: 1440, height: 900, notes: chat, render: () => <Chat device="desktop" load="missing" /> },
  { id: 'desktop-chat-photo', title: 'photo and file sent', page: 'Chat', group: 'Chat', section: 'Photos and pictures', width: 1440, height: 900, notes: chat, render: () => <Chat device="desktop" state={{ chatId: 'plant' }} /> },
  { id: 'desktop-chat-lightbox', title: 'photo full size', page: 'Chat', group: 'Chat', section: 'Photos and pictures', width: 1440, height: 900, notes: chat, render: () => <Chat device="desktop" state={{ chatId: 'plant' }} photo /> },
  { id: 'desktop-chat-picture', title: 'picture made', page: 'Chat', group: 'Chat', section: 'Photos and pictures', width: 1440, height: 900, notes: chat, render: () => <Chat device="desktop" state={{ chatId: 'lantern' }} /> },
  { id: 'desktop-chat-menu', title: 'chat menu', page: 'Chat', group: 'Chat', section: 'Menus and dialogs', width: 1440, height: 900, notes: chat, render: () => <Chat device="desktop" menuOpen /> },
  { id: 'desktop-chat-retry', title: 'retry with another model', page: 'Chat', group: 'Chat', section: 'Menus and dialogs', width: 1440, height: 900, notes: chat, render: () => <Chat device="desktop" retryOpen /> },
  { id: 'desktop-chat-rename', title: 'rename', page: 'Chat', group: 'Chat', section: 'Menus and dialogs', width: 1440, height: 900, notes: chat, render: () => <Chat device="desktop" dialog="rename" /> },
  { id: 'desktop-chat-delete', title: 'delete', page: 'Chat', group: 'Chat', section: 'Menus and dialogs', width: 1440, height: 900, notes: chat, render: () => <Chat device="desktop" dialog="delete" /> },
  { id: 'desktop-chat-share', title: 'share the chat, sent to Dad', page: 'Chat', group: 'Chat', section: 'Menus and dialogs', width: 1440, height: 900, notes: chat, render: () => <Chat device="desktop" dialog="share chat" sentTo={['dad']} /> },
  { id: 'desktop-file-document', title: 'document', page: 'Chat', group: 'Chat', section: 'Files', width: 1440, height: 900, notes: chat, render: () => <Chat device="desktop" state={{ chatId: 'packing' }} file="packing-checklist.docx" /> },
  { id: 'desktop-file-source', title: 'source', page: 'Chat', group: 'Chat', section: 'Files', width: 1440, height: 900, notes: chat, render: () => <Chat device="desktop" state={{ chatId: 'bin' }} file="rainbow-quiz.html" fileView={{ view: 'code' }} /> },
  { id: 'desktop-file-editing', title: 'editing', page: 'Chat', group: 'Chat', section: 'Files', width: 1440, height: 900, notes: chat, render: () => <Chat device="desktop" state={{ chatId: 'packing' }} file="packing-checklist.docx" fileView={{ editing: true }} /> },
  { id: 'desktop-file-table', title: 'table', page: 'Chat', group: 'Chat', section: 'Files', width: 1440, height: 900, notes: chat, render: () => <Chat device="desktop" state={{ chatId: 'packing' }} file="trip-budget.csv" /> },
  { id: 'desktop-file-web', title: 'web page', page: 'Chat', group: 'Chat', section: 'Files', width: 1440, height: 900, notes: chat, render: () => <Chat device="desktop" state={{ chatId: 'bin' }} file="rainbow-quiz.html" /> },
  { id: 'desktop-file-slides', title: 'presentation', page: 'Chat', group: 'Chat', section: 'Files', width: 1440, height: 900, notes: chat, render: () => <Chat device="desktop" state={{ chatId: 'bin' }} file="daily-walk.pptx" /> },
  { id: 'desktop-file-model', title: '3D model', page: 'Chat', group: 'Chat', section: 'Files', width: 1440, height: 900, notes: chat, render: () => <Chat device="desktop" state={{ chatId: 'bin' }} file="name-tag.stl" /> },
  { id: 'desktop-explore', title: 'default', page: 'Explore', group: 'Explore', section: 'Explore', width: 1440, height: 1092, notes: explore, render: () => <Explore device="desktop" grow /> },
  { id: 'desktop-explore-filtered', title: 'one filter', page: 'Explore', group: 'Explore', section: 'Explore', width: 1440, height: 900, notes: explore, render: () => <Explore device="desktop" tag="Reasoning" /> },
  { id: 'desktop-explore-no-match', title: 'nothing found', page: 'Explore', group: 'Explore', section: 'Explore', width: 1440, height: 900, notes: explore, render: () => <Explore device="desktop" query="midjourney" /> },
  { id: 'desktop-explore-dark', title: 'dark', page: 'Explore', group: 'Explore', section: 'Explore', width: 1440, height: 900, notes: explore, render: () => <Explore device="desktop" state={{ theme: 'dark' }} /> },
  { id: 'desktop-settings', title: 'admin', page: 'Settings', group: 'Settings', section: 'Settings', width: 1440, height: 3952, notes: settings, render: () => <Settings device="desktop" grow /> },
  { id: 'desktop-settings-member', title: 'member', page: 'Settings', group: 'Settings', section: 'Settings', width: 1440, height: 1467, notes: settings, render: () => <Settings device="desktop" grow state={{ profileId: 'dad', about: 'I have high blood pressure. Keep answers short.' }} /> },
  { id: 'desktop-settings-edit-profile', title: 'edit your profile', page: 'Settings', group: 'Settings', section: 'Dialogs', width: 1440, height: 900, notes: settings, render: () => <Settings device="desktop" dialog="edit profile" /> },
  { id: 'desktop-settings-delete-chats', title: 'delete chats', page: 'Settings', group: 'Settings', section: 'Dialogs', width: 1440, height: 900, notes: settings, render: () => <Settings device="desktop" history={{ choice: 'all' }} dialog="delete chats" /> },
  { id: 'desktop-settings-log-out', title: 'log out', page: 'Settings', group: 'Settings', section: 'Dialogs', width: 1440, height: 900, notes: settings, render: () => <Settings device="desktop" dialog="log out" /> },
]
