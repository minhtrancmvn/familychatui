import type { ProjectDef } from '@studio/types'
import { masterFrames } from './master'
import { flows } from './flows'
import { live } from './prototypes'
import { appFrames } from './screens/frames'
import { concepts } from './concepts'

/**
 * Familychatui Design. Files: the master (foundations, components) and one file per platform or role. Add a file here
 * for each Figma file / app / role; a large file can load lazily (`frames: [], load: () => import('./files/x')`).
 * `targets`: the platforms developers build a file in (e.g. ['react-native'] for the app, ['nextjs'] for an admin
 * site, ['email'] for email templates); its specs, inspector tabs and token files cover only those. A file without it inherits: a sub-file (with
 * `parent: 'Mobile App'`) from its main file in `parents` ({ 'Mobile App': { targets: ['react-native'] } }), a main
 * file from the project (studio.json "targets").
 */
const project: ProjectDef = {
  name: 'Familychatui Design',
  short: 'familychatui',
  flows,
  live,
  concepts,
  files: [
    { id: 'master', name: 'Familychatui Master', kind: 'master', platform: 'web', description: 'Design system: tokens and components.', frames: masterFrames },
    { id: 'app', name: 'App', kind: 'platform', platform: 'mobile', description: 'Screens of the app (mobile frames are 390 wide).', frames: appFrames },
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
