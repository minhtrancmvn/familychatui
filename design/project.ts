import type { ProjectDef } from '@studio/types'
import { concepts } from './concepts'
import { flows } from './flows'
import { masterFrames } from './master'
import { live } from './prototypes'
import { desktopFrames } from './screens/desktop.frames'
import { phoneFrames } from './screens/phone.frames'

/**
 * Familychatui Design, drawn from the app in src/. Files: the master (foundations, components), the phone and the
 * desktop screens. Both layouts are one component per screen, as in the app. What developers build it in: studio.json "targets".
 */
const project: ProjectDef = {
  name: 'Familychatui Design',
  short: 'familychatui',
  flows,
  live,
  concepts,
  files: [
    { id: 'master', name: 'Familychatui Master', kind: 'master', platform: 'web', description: 'Design system: tokens and components.', frames: masterFrames },
    { id: 'phone', name: 'Phone', kind: 'platform', platform: 'mobile', description: 'Every screen and state at 390 wide. The family mostly uses phones, so start here.', frames: phoneFrames },
    { id: 'desktop', name: 'Desktop', kind: 'platform', platform: 'web', description: 'The same screens at 1440, with the sidebar and files beside the chat.', frames: desktopFrames },
    // Concepts: real pages to confirm layout and style (each also opens at /concept/<id>); shown once there is one.
    ...(concepts.length
      ? [
          {
            id: 'concepts',
            name: 'Concepts',
            kind: 'platform' as const,
            platform: 'mobile' as const,
            description: 'Concept pages built from the components. Open one as a real page at /concept/<id>.',
            frames: concepts.flatMap((cn) =>
              Object.entries(cn.pages).map(([pid, p]) => ({
                id: `concept-${cn.id}-${pid}`,
                title: `${p.title} (${cn.status})`,
                page: cn.title,
                group: cn.title,
                width: cn.platform === 'mobile' ? 440 : 1440,
                notes: `Open as a page: /concept/${cn.id}/${pid}\n\n${cn.notes ?? ''}`,
                render: p.render,
              })),
            ),
          },
        ]
      : []),
  ],
}
export default project
