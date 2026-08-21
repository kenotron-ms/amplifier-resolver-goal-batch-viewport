// ---------------------------------------------------------------------------
// TabPanel — tabbed panel below the timeline: Activity / Diff / Terminal,
// with badge counts on Activity and Diff, and the focused lane/manager's
// name + branch shown top-right of the tab bar.
// ---------------------------------------------------------------------------

import { useState } from 'react'
import type { ActivityEntry, DiffFile } from '../types'
import { COLORS, FONTS } from '../constants'
import { ActivityFeed } from './ActivityFeed'
import { DiffList } from './DiffList'

type TabName = 'Activity' | 'Diff' | 'Terminal'

export interface TabPanelProps {
  focusTitle: string
  focusBranch: string
  entries: ActivityEntry[]
  diffFiles: DiffFile[]
  terminal: string
}

export function TabPanel({ focusTitle, focusBranch, entries, diffFiles, terminal }: TabPanelProps) {
  const [tab, setTab] = useState<TabName>('Activity')

  const tabs: { name: TabName; badge?: number }[] = [
    { name: 'Activity', badge: entries.length },
    { name: 'Diff', badge: diffFiles.length },
    { name: 'Terminal' },
  ]

  return (
    <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
      <div
        data-testid="tab-bar"
        style={{
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          gap: '2px',
          padding: '0 14px',
          borderBottom: `1px solid ${COLORS.borderSubtle}`,
        }}
      >
        {tabs.map(({ name, badge }) => {
          const isActive = tab === name
          return (
            <div
              key={name}
              data-testid={`tab-${name.toLowerCase()}`}
              onClick={() => setTab(name)}
              style={{
                padding: '9px 12px',
                fontSize: '12.5px',
                cursor: 'pointer',
                transition: 'all 120ms ease-out',
                borderBottom: `2px solid ${isActive ? COLORS.cyan : 'transparent'}`,
                color: isActive ? COLORS.textPrimary : COLORS.textTertiary,
              }}
            >
              {name}
              {badge !== undefined && badge > 0 && (
                <span
                  style={{
                    marginLeft: '6px',
                    padding: '1px 5px',
                    borderRadius: '8px',
                    background: COLORS.surface3,
                    fontFamily: FONTS.mono,
                    fontSize: '9.5px',
                    color: COLORS.textSecondary,
                  }}
                >
                  {badge}
                </span>
              )}
            </div>
          )
        })}
        <div
          style={{
            marginLeft: 'auto',
            minWidth: 0,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            overflow: 'hidden',
            fontFamily: FONTS.mono,
            fontSize: '11px',
            color: COLORS.textTertiary,
          }}
        >
          <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{focusTitle}</span>
          <span style={{ color: COLORS.textQuaternary, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{focusBranch}</span>
        </div>
      </div>

      <div className="amp-scroll" style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '8px 0' }}>
        {tab === 'Activity' && <ActivityFeed entries={entries} />}
        {tab === 'Diff' && <DiffList files={diffFiles} />}
        {tab === 'Terminal' && (
          <pre
            data-testid="terminal-view"
            style={{
              margin: '0 14px',
              padding: '12px 14px',
              background: COLORS.surface1,
              border: `1px solid ${COLORS.borderDim}`,
              borderRadius: '8px',
              fontFamily: FONTS.mono,
              fontSize: '12px',
              lineHeight: 1.7,
              color: COLORS.textSecondary,
              whiteSpace: 'pre-wrap',
            }}
          >
            {terminal}
          </pre>
        )}
      </div>
    </div>
  )
}

export default TabPanel
