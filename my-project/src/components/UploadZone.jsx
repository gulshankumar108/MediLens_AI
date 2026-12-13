import { useDropzone } from 'react-dropzone'
import { FileText, Image, RotateCcw, UploadCloud, X } from 'lucide-react'

const formatBytes = (bytes) => `${(bytes / (1024 * 1024)).toFixed(1)} MB`

function UploadZone({ file, onFileChange }) {
  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
    accept: {
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'image/webp': ['.webp'],
      'application/pdf': ['.pdf'],
    },
    maxFiles: 1,
    maxSize: 14 * 1024 * 1024,
    onDropAccepted: (files) => onFileChange(files[0]),
    onDropRejected: () => onFileChange(null),
    disabled: Boolean(file),
  })

  const rejectionMessage = fileRejections[0]?.errors[0]?.code === 'file-too-large'
    ? 'That file is over 14 MB. Choose a smaller file.'
    : fileRejections.length
      ? 'Choose one JPG, PNG, WebP, or PDF file.'
      : ''

  if (file) {
    const isImage = file.type.startsWith('image/')
    return (
      <div className="selected-file">
        <div className="selected-file-icon">{isImage ? <Image size={20} /> : <FileText size={20} />}</div>
        <div className="selected-file-info"><strong>{file.name}</strong><span>{formatBytes(file.size)} · Ready to analyze</span></div>
        <span className="file-ready">Ready</span>
        <button className="icon-button" type="button" onClick={() => onFileChange(null)} aria-label="Remove selected file"><X size={17} /></button>
      </div>
    )
  }

  return (
    <div {...getRootProps({ className: `dropzone${isDragActive ? ' dropzone-active' : ''}` })}>
      <input {...getInputProps()} aria-label="Choose a medical document" />
      <div className="dropzone-icon"><UploadCloud size={24} strokeWidth={1.8} /></div>
      <div className="dropzone-copy">
        <strong>{isDragActive ? 'Drop your document here' : 'Drag and drop your document here'}</strong>
        <span>or <span className="browse-link">browse files</span> from your device</span>
      </div>
      <span className="dropzone-format">PDF <i /> JPG <i /> PNG <i /> WEBP</span>
      {rejectionMessage && <span className="dropzone-error" role="alert">{rejectionMessage}</span>}
      <span className="dropzone-hint"><RotateCcw size={12} /> Scanned and handwritten documents supported</span>
    </div>
  )
}

export default UploadZone
