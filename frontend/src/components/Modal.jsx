import React from 'react'
import './Modal.css'

const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null

  return (
    <div className="modal-backdrop show" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button className="close-x" onClick={onClose}>✕</button>
        {title && <h3>{title}</h3>}
        <div className="modal-content">
          {children}
        </div>
      </div>
    </div>
  )
}

export default Modal
