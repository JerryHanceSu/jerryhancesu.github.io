'use client'

import { useState } from 'react'
import { SceneCanvas, type Animation } from '@/components/scene-canvas'
import type { PaperVisualName } from '@/data/profile'
import {
  bricksAnimation,
  databankAnimation,
  shellsAnimation,
} from '@/lib/paper-animations'

const animations: Record<PaperVisualName, Animation> = {
  moieties: bricksAnimation,
  databank: databankAnimation,
  solvation: shellsAnimation,
}

/**
 * A small animated sketch of each first-author paper's key idea, with a label
 * that follows the step being shown.
 */
export function PaperVisual({ name }: { name: PaperVisualName }) {
  const animation = animations[name]
  const [level, setLevel] = useState(0)
  return (
    <div className="paper-visual" aria-hidden="true">
      <SceneCanvas
        animation={animation}
        fog="--tile"
        onLevel={setLevel}
        className="pv-canvas"
      />
      <div className="pv-tag">
        <span className="pv-steps">
          {animation.levels.map((name, index) => (
            <span
              key={name}
              className={index === level ? 'pv-step is-active' : 'pv-step'}
            />
          ))}
        </span>
        <span key={level} className="pv-label">
          {animation.levels[level]}
        </span>
      </div>
    </div>
  )
}
