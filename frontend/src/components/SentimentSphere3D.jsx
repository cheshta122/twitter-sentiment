/**
 * components/SentimentSphere3D.jsx
 * Interactive 3D Canvas Sentiment Sphere / Particle Constellation.
 * Features:
 * - 150 points arranged in a 3D spherical Fibonacci lattice
 * - Color-coded sentiment nodes (emerald, amber, rose, violet)
 * - 3D depth perspective projection with constellation linkages
 * - Interactive mouse rotation & inertia
 * - Pure HTML5 Canvas 60 FPS performance (zero heavy 3D engine overhead)
 * Strictly emoji-free.
 */

import { useRef, useEffect } from 'react'

const NODE_COLORS = {
  positive: 'rgba(16, 185, 129, ', // emerald
  neutral:  'rgba(245, 158, 11, ',  // amber
  negative: 'rgba(244, 63, 94, ',   // rose
  sarcasm:  'rgba(139, 92, 246, ',  // violet
}

export default function SentimentSphere3D({
  size = 320,
  positiveRatio = 0.45,
  neutralRatio = 0.20,
  negativeRatio = 0.25,
  sarcasmRatio = 0.10,
}) {
  const canvasRef = useRef(null)
  const animFrameRef = useRef(null)
  const isHoveredRef = useRef(false)
  const mousePosRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Retina display scaling
    const dpr = window.devicePixelRatio || 1
    canvas.width = size * dpr
    canvas.height = size * dpr
    canvas.style.width = `${size}px`
    canvas.style.height = `${size}px`
    ctx.scale(dpr, dpr)

    const numPoints = 140
    const points = []
    const goldenRatio = (1 + Math.sqrt(5)) / 2

    // Fibonacci sphere distribution for uniform 3D distribution
    for (let i = 0; i < numPoints; i++) {
      const theta = 2 * Math.PI * i / goldenRatio
      const phi = Math.acos(1 - 2 * (i + 0.5) / numPoints)
      const x = Math.sin(phi) * Math.cos(theta)
      const y = Math.sin(phi) * Math.sin(theta)
      const z = Math.cos(phi)

      // Assign sentiment class based on current distribution
      const rand = i / numPoints
      let colorType = 'positive'
      if (rand < positiveRatio) {
        colorType = 'positive'
      } else if (rand < positiveRatio + neutralRatio) {
        colorType = 'neutral'
      } else if (rand < positiveRatio + neutralRatio + negativeRatio) {
        colorType = 'negative'
      } else {
        colorType = 'sarcasm'
      }

      points.push({
        x, y, z,
        baseX: x, baseY: y, baseZ: z,
        colorType,
        radius: 1.8 + Math.sin(i) * 0.6,
      })
    }

    let angleX = 0.002
    let angleY = 0.004
    let rotX = 0.2
    let rotY = 0.4
    const sphereRadius = size * 0.38
    const fov = 400
    const centerX = size / 2
    const centerY = size / 2

    const render = () => {
      ctx.clearRect(0, 0, size, size)

      // Smooth mouse tracking with inertia
      if (isHoveredRef.current) {
        const dx = mousePosRef.current.targetX - mousePosRef.current.x
        const dy = mousePosRef.current.targetY - mousePosRef.current.y
        mousePosRef.current.x += dx * 0.06
        mousePosRef.current.y += dy * 0.06
        rotY += mousePosRef.current.x * 0.0008
        rotX += mousePosRef.current.y * 0.0008
      } else {
        rotY += 0.003
        rotX += 0.001
      }

      // Draw subtle ambient glow in the center of the sphere
      const radialGradient = ctx.createRadialGradient(
        centerX, centerY, 10,
        centerX, centerY, sphereRadius * 1.1
      )
      radialGradient.addColorStop(0, 'rgba(99, 102, 241, 0.12)')
      radialGradient.addColorStop(0.5, 'rgba(139, 92, 246, 0.06)')
      radialGradient.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = radialGradient
      ctx.beginPath()
      ctx.arc(centerX, centerY, sphereRadius * 1.1, 0, Math.PI * 2)
      ctx.fill()

      // Calculate 3D transformation for each point
      const cosX = Math.cos(rotX)
      const sinX = Math.sin(rotX)
      const cosY = Math.cos(rotY)
      const sinY = Math.sin(rotY)

      const projected = points.map((p) => {
        // Rotate around Y
        let x1 = p.baseX * cosY - p.baseZ * sinY
        let z1 = p.baseZ * cosY + p.baseX * sinY

        // Rotate around X
        let y2 = p.baseY * cosX - z1 * sinX
        let z2 = z1 * cosX + p.baseY * sinX

        // Perspective projection
        const depth = z2 + 1.8
        const scale = fov / (fov + depth * 140)
        const screenX = centerX + x1 * sphereRadius * scale
        const screenY = centerY + y2 * sphereRadius * scale
        const alpha = Math.max(0.12, Math.min(0.95, (z2 + 1.1) / 2.2))

        return {
          screenX,
          screenY,
          z: z2,
          scale,
          alpha,
          colorType: p.colorType,
          radius: p.radius * scale,
        }
      })

      // Sort by depth (painter's algorithm)
      projected.sort((a, b) => a.z - b.z)

      // Draw subtle constellation connecting lines between nearest points
      for (let i = 0; i < projected.length; i++) {
        const p1 = projected[i]
        if (p1.z < -0.4) continue // Don't draw lines for points deep in the back

        for (let j = i + 1; j < projected.length; j++) {
          const p2 = projected[j]
          const dx = p1.screenX - p2.screenX
          const dy = p1.screenY - p2.screenY
          const distSq = dx * dx + dy * dy

          if (distSq < 1200) {
            const lineAlpha = (1 - distSq / 1200) * 0.18 * Math.min(p1.alpha, p2.alpha)
            ctx.strokeStyle = `rgba(147, 197, 253, ${lineAlpha})`
            ctx.lineWidth = 0.75
            ctx.beginPath()
            ctx.moveTo(p1.screenX, p1.screenY)
            ctx.lineTo(p2.screenX, p2.screenY)
            ctx.stroke()
          }
        }
      }

      // Draw particle nodes
      for (let i = 0; i < projected.length; i++) {
        const p = projected[i]
        const colorPrefix = NODE_COLORS[p.colorType] || NODE_COLORS.positive

        // Glowing outer halo for front nodes
        if (p.z > 0.3) {
          ctx.beginPath()
          ctx.arc(p.screenX, p.screenY, p.radius * 2.2, 0, Math.PI * 2)
          ctx.fillStyle = `${colorPrefix}${p.alpha * 0.25})`
          ctx.fill()
        }

        // Core particle
        ctx.beginPath()
        ctx.arc(p.screenX, p.screenY, Math.max(1, p.radius), 0, Math.PI * 2)
        ctx.fillStyle = `${colorPrefix}${p.alpha})`
        ctx.fill()
      }

      animFrameRef.current = requestAnimationFrame(render)
    }

    render()

    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current)
      }
    }
  }, [size, positiveRatio, neutralRatio, negativeRatio, sarcasmRatio])

  const handleMouseMove = (e) => {
    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) return
    const x = e.clientX - rect.left - size / 2
    const y = e.clientY - rect.top - size / 2
    mousePosRef.current.targetX = x
    mousePosRef.current.targetY = y
  }

  const handleMouseEnter = () => {
    isHoveredRef.current = true
  }

  const handleMouseLeave = () => {
    isHoveredRef.current = false
    mousePosRef.current.targetX = 0
    mousePosRef.current.targetY = 0
  }

  return (
    <div
      className="relative flex items-center justify-center select-none cursor-grab active:cursor-grabbing"
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <canvas ref={canvasRef} className="block pointer-events-auto" />
    </div>
  )
}
