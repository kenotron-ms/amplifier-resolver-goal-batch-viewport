// ---------------------------------------------------------------------------
// DiffList — file list for the Diff tab: path + green add count + red del
// count + a small proportional bar sized against the largest file's total
// change count in the list.
// ---------------------------------------------------------------------------

import type { DiffFile } from '../types'
import { COLORS, FONTS } from '../constants'

export interface DiffListProps {
  files: DiffFile[]
}

export function DiffList({ files }: DiffListProps) {
  if (files.length === 0) {
    return (
      <div style={{ fontFamily: FONTS.ui, fontSize: '12px', color: COLORS.textTertiary, textAlign: 'center', padding: '20px 14px' }}>
        No file changes yet
      </div>
    )
  }

  const maxTotal = Math.max(1, ...files.map((f) => f.add + f.del))

  return (
    <div data-testid="diff-list" style={{ padding: '4px 14px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {files.map((f) => {
        const width = Math.max(4, ((f.add + f.del) / maxTotal) * 100)
        return (
          <div
            key={f.path}
            data-testid={`diff-file-${f.path}`}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '8px 10px',
              border: `1px solid ${COLORS.borderDim}`,
              borderRadius: '6px',
              background: COLORS.surface1,
              fontFamily: FONTS.mono,
              fontSize: '12px',
            }}
          >
            <span style={{ flex: 1, color: COLORS.textPrimary, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{f.path}</span>
            <span style={{ color: COLORS.diffAdd }}>+{f.add}</span>
            <span style={{ color: COLORS.diffDel }}>{'\u2212'}{f.del}</span>
            <span style={{ display: 'inline-block', height: '3px', borderRadius: '2px', background: COLORS.diffAdd, width: `${width}px`, opacity: 0.7 }} />
          </div>
        )
      })}
    </div>
  )
}

export default DiffList
