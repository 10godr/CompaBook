import { useEffect } from 'react'
import { createPortal } from 'react-dom'

// Confirmación breve abajo de la pantalla, pintada en <body>; se cierra sola a los 4 s.
export default function Toast({ message, onClose }: { message: string; onClose: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000)
    return () => clearTimeout(timer)
  }, [message, onClose])

  return createPortal(
    <div className="toast" role="status">
      {message}
    </div>,
    document.body,
  )
}
