# Releases

Every merge to `main` deploys automatically and gets an entry here, newest first. Versions follow `package.json`: new features bump the minor number, fixes the patch number.

## 0.20.2 (2027-01-02)

- Nothing changes in the app.
- For the owner: the design studio now holds the real app instead of the starter example. Every screen is there for phone and desktop with its states, along with the colours, type and components, notes for each screen, and a prototype you can click through from the family password to Settings.

## 0.20.1 (2027-01-02)

- Nothing changes in the app. Updates can go out again: the new design files in `design/` had stopped them.

## 0.20.0 (2027-01-02)

- **Speak instead of typing.** Tap the microphone next to Send, talk, then tap the check mark. Your words appear in the message box, so you can fix them before sending. It understands Vietnamese and English. One recording can be up to 5 minutes.
- **Answers read aloud.** Tap Read aloud under an answer and a natural Vietnamese or English voice reads it. Tap Stop reading to end it. Code and files are skipped.
- The first time, your phone asks if the app may use the microphone. Say yes.
- Good to know: recordings go to ChatGPT to be written down, and the text of an answer goes to Microsoft's voice service when you tap Read aloud. The app keeps neither the recording nor the sound.

## 0.19.0 (2027-01-02)

- **Ask for a PDF or a PowerPoint.** "Write this letter as a PDF" and "make a 5-slide presentation about walking, with speaker notes" now give real files. An open document or presentation also has a PDF button at the top. A PDF takes a few seconds to prepare.
- **Change a file yourself.** Open it, tap Edit, change the text and tap Save changes. The AI sees your version the next time you ask for something.
- **Names with accents on 3D models.** "A name tag that says Bà Nguyễn" now comes out with every accent, and letters have outlines so they are easy to see.
- **A 3D model that fails has an "Ask to fix it" button.** It tells the AI what went wrong and asks for a new version. Rounded handles, like on a mug, no longer leave gaps.

## 0.18.0 (2027-01-02)

- **"About me" in Settings.** Write a short note once, like "I'm diabetic, keep answers short", and the AI keeps it in mind in every chat. Only your own profile shows it; set a PIN if you don't want others opening your profile.
- **Search looks inside messages.** Type a word in the search box and it also finds old answers, not only chat titles. Accents don't matter: "an com" finds "ăn cơm". Tap a result to jump to that message.
- **Share with someone at home.** Tap Share under an answer, or in a chat's ⋯ menu, and pick a person. They get their own copy, marked "New".
- An app left open now catches up when you come back to it, so shared chats show up without a reload.

## 0.17.1 (2027-01-02)

- **Chats are now backed up every night.** The server keeps the last 14 nights, and the owner's Mac collects a copy each day it's on and keeps the last 30. If the server ever breaks, chats and profiles can be brought back.
- Good to know: a chat you delete disappears from the app at once, but stays in those backups until they age out (about a month).

## 0.17.0 (2027-01-01)

- **Ask for a 3D model and see it in the chat.** Try "make a phone stand I can 3D print" or "a name tag that says MINH". The reply shows a 3D model file: open it, drag to turn it, pinch or scroll to zoom. Its size in millimetres is shown below.
- **Downloads as STL**, the file type 3D printing apps open. If a shape has gaps that could spoil a print, the app says so.
- **Want it bigger, thicker or with a hole?** Say so in the chat and a new version arrives.
- Best for simple things: stands, boxes, hooks, holders, cups, tags. People and animals will look simplified, and lettering on models has no Vietnamese accents yet.
- Check the shape in your 3D printing app before printing.

## 0.16.0 (2027-01-01)

- **Ask for a file and open it right in the chat.** Ask for a letter, a small web page, a game, a table or a drawing, and the reply now shows it as a file. Tap it to open it: beside the chat on a computer, over the whole chat on a phone.
- **Download button.** It's on the file in the chat and at the top when the file is open. Letters and documents download as Word files, tables as CSV files that open in Excel, and web pages, drawings and code as they are.
- **Want something changed?** Say so in the chat, and the new version arrives as a new file. The old one stays where it was.
- Web pages and games run in a closed-off box: they can't see your chats or reach the internet.
- Not available yet: making PowerPoint or PDF files, and editing a file by hand in the app.

## 0.15.1 (2026-12-21)

- **GPT-6.2 Astra starts out hidden**, like GPT-6.1 Terra and GPT-6 Luna, now that GPT-6.3 Astra is here. This only changes a brand-new setup. On a site that's already running, the admin's choices in Settings → "Models the family can see" still decide, so switch it off there to hide it for everyone.

## 0.15.0 (2026-12-21)

- **New GPT model: GPT-6.3 Astra.** It's the newest GPT model and sits at the top of the model picker and Explore models. Like GPT-6.2, it can search the web, look at photos you send and read very long documents.
- The first reply from it after a quiet spell can take around 15 seconds to start; after that it answers in a couple of seconds.
- GPT-6.2 Sol, GPT-6.2 Astra and the older models stay available as before. The admin can still hide any model in Settings.

## 0.14.0 (2026-12-05)

- **Send your next message while a reply is still coming.** Type it and press Enter (on a phone, tap the orange send button; Stop moves one step to the left). It waits above the message box and goes out by itself as soon as the reply ends. You can line up several; they go one at a time, in order.
- **Changed your mind?** Tap the X next to a waiting message and it won't be sent.
- **Need it sooner?** Tap Stop: the current reply ends and your waiting message goes right away.
- Waiting messages live on this phone or computer only. If you close the app or reload the page before they go, they're dropped.

## 0.13.0 (2026-12-05)

- **Two new GPT models: GPT-6.2 Sol and GPT-6.2 Astra.** They're the newest GPT models, and they show up in the model picker and Explore models right away. Both can search the web, look at photos you send and read very long documents.
- GPT-6.1 Sol, GPT-6.1 Terra and GPT-6 Luna stay available as before. The admin can still hide any model in Settings.
- **The model list always fits on the screen.** With many models it used to slide under the top bar on the "Start a new chat" page, so the first few couldn't be tapped. It now opens downward when there isn't room above, and on a phone turned sideways it shrinks and scrolls instead. The same goes for "Retry with…" under a reply.

## 0.12.0 (2026-11-20)

- **Tap a photo you sent to see it big.** It opens full screen on a black background, right in the chat, instead of in a new browser tab. Tap the X, beside the photo, or press Esc to go back.
- **Sent several photos at once?** Swipe sideways, or use the arrows, to flip through them.
- On a computer, Ctrl-click (Cmd-click on a Mac) still opens the photo in a new tab.

## 0.11.0 (2026-11-20)

- **Math shows as real formulas.** When a model writes an equation (fractions, powers, square roots, boxed answers), you now see it typeset the way it would look in a textbook, instead of a jumble of `\frac{...}` code in square brackets. Dollar amounts and percentages inside formulas come out right too. Prices in normal sentences, like "$5 and $10", stay plain text.
- **On a phone, a long formula scrolls sideways** inside the reply. Swipe it left to see the rest; the page itself doesn't move.
- **Photos you send show as pictures in the chat,** not just a file name. Tap one to open it full size (the same copy the model saw). Older chats get this too.

## 0.10.1 (2026-11-19)

- **Behind the scenes:** corrected the notes on how much server memory the country check uses. Nothing changes in the app itself.

## 0.10.0 (2026-11-19)

- **The chat only opens in Vietnam, Singapore and the US.** Anywhere else, people see a short page in Vietnamese and English instead of the chat. Travelling? Turn on the Singapore VPN.
- **iPhones and Macs with iCloud Private Relay keep working.** The first try at this (0.3.1) blocked them, because Private Relay addresses often look like they're in another country. Now the app trusts Apple's own list of which country each Private Relay address stands for, and refreshes it every day.
- **A quiet robot check at the family password.** Google reCAPTCHA checks in the background that a person is typing the password. There's nothing to click. If it ever says it couldn't confirm you're a person, wait a moment and try again.
- **Search engines are asked to stay away,** so the chat's login page won't show up in Google.

## 0.9.0 (2026-11-17)

- **Attach code and Jupyter notebooks.** Press the paperclip (or drop a file on the chat) to attach Python, JavaScript, TypeScript, Go, Rust, Java, C/C++, SQL, shell scripts, config files (YAML, TOML, INI) and many other code files. Markdown and plain text attach the same way as before.
- **Notebooks (.ipynb) are read cell by cell.** The model gets the text, the code and what each cell printed, error messages included, so you can ask "why does cell 4 fail?". Charts and pictures in a notebook are left out, and very long printouts keep only their start and end.
- Files that contain code blocks of their own, such as Markdown notes, now reach the model in one piece.

## 0.8.0 (2026-11-16)

- **On phones and tablets, Return now starts a new line.** Tap the orange send button to send. This makes longer messages easier to write and stops half-finished messages from going out by accident. If you liked Return sending the message, turn on **Settings → Chat → Press Enter to send**.
- **Shift+Enter always starts a new line** on a computer or a keyboard, even while the @ model list is open.
- **The app version is shown at the bottom of Settings**, so you can tell whether you have the latest update.

## 0.7.0 (2026-11-16)

- **Phones on their side work like phones.** Turned sideways, the chat list used to stay open and take a third of the screen. Now it tucks into the menu button (☰) just like when the phone is upright, so the chat gets the whole width. Buttons stay big enough for fingers, and the menu scrolls as a whole on the short screen, so you can see your chats.
- **Hide the sidebar on a computer or iPad.** Press the panel button at the top of the sidebar to put it away and give the chat the whole width; the button at the top left brings it back. Each device remembers your choice.
- On phones, the menu now has its own close button next to the app name.

## 0.6.0 (2026-11-15)

- **Family usage in Settings (admin only).** See how the family uses the app over the last 7, 30 or 90 days: messages per day, replies and failures for each model, pictures made, the most common errors and how many profiles were active. It shows totals only, never who said what.
- **Behind the scenes:** the app now tells Google Analytics which features get used (sending, retrying, pictures, the home-screen app) and how fast replies arrive. Only labels and numbers are sent, never what anyone writes or anyone's name.

## 0.5.0 (2026-11-15)

- **Make pictures.** Pick **GPT Image** in the model menu and describe what you want; the picture appears in the chat after about 10 seconds. Tap it to see it full size, press **Download** to save it, or long-press it on a phone to save it to Photos.
- **Change pictures.** Attach a photo and say what to change, or, right after a picture, just ask ("now make the house blue"). Start a new chat for a fresh picture.
- The other models now say they can't draw and point you to GPT Image, instead of pretending to.

## 0.4.3 (2026-11-15)

- **The app opens from anywhere again.** It was limited to Vietnam and Singapore, but iPhones and Macs with iCloud Private Relay often look like they're somewhere else, so family members could get "403 Forbidden" instead of the app. The family password and PINs still keep everyone else out.

## 0.4.2 (2026-11-15)

- **Behind the scenes:** the server now keeps only recent versions of the app for going back if an update breaks something: the last 5, or every version from the past week when there are more. Nothing changes in the app itself.

## 0.4.1 (2026-11-14)

- **A different app icon.** The orange "f" looked too much like Facebook. The icon is now a little white house that is also a speech bubble, with three dots, on orange: home and chat. If you already added the app to your home screen, remove it and add it again to get the new icon.

## 0.4.0 (2026-11-14)

- **A new app icon.** An orange "f" on a dark tile, in the app's own font, replaces the generic chat bubble on the login screen, the profile picker and the sidebar, and now also shows in the browser tab.
- **Add it to your home screen.** On iPhone (Share → Add to Home Screen) or Android (menu → Add to Home screen), the app gets its own icon and opens full screen, without the browser bars.

## 0.3.1 (2026-11-14)

- **Only Vietnam and Singapore can open the app.** Visitors from anywhere else get "403 Forbidden". The country list comes from DB-IP and refreshes itself every month. The other sites on the server are not affected.

## 0.3.0 (2026-11-14)

- **Pin chats.** "Keep forever" is now **Pin**: pinned chats sit in their own section at the top of the sidebar, are still never deleted, and can be dragged into any order by their grip (mouse, touch, or keyboard: Space, arrow keys, Space). New pins go to the top. Chats that were kept forever are now pinned.

## 0.2.0 (2026-11-14)

- **Chats name themselves.** After a chat's first reply, a fast model writes a short title (up to six words) in the chat's language, and the sidebar and header update right away. Renaming a chat yourself always wins, and existing chats keep their titles.

## 0.1.1 (2026-11-14)

- **Fixed:** on phones, Settings scrolled sideways and cut off the "Default model" cards.
- The browser test now checks every scrolling area, not just the page, and opens Settings on a phone.

## 0.1.0 (2026-11-14): first public release

- One shared family password, then a "Who's chatting?" profile picker with optional 4-digit PINs.
- A family admin (the first profile) who alone changes the models the family sees, the default model and the family password, and adds or deletes profiles.
- Streaming replies that keep going on the server if the phone sleeps or loses signal; Stop, Regenerate and "Retry with…" another model; `@` to switch models.
- Web search with sources for models that support it.
- Attachments: photos for vision models, text files, and PDF / Word / Excel / PowerPoint files read on the server. Drag and drop anywhere on the page.
- Chats with no new message for 90 days are deleted automatically unless kept forever; Settings can clear your own old chats.
- English and Vietnamese, per profile; replies follow the language of the question.
