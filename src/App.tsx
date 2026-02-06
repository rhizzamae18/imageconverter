import { useState, useRef } from 'react'
import './App.css'

interface ImageFile {
  file: File
  previewUrl: string
  id: string
}

interface ConvertedImage {
  url: string
  name: string
  format: string
  id: string
}

function App() {
  const [selectedFiles, setSelectedFiles] = useState<ImageFile[]>([])
  const [targetFormat, setTargetFormat] = useState<string>('png')
  const [convertedImages, setConvertedImages] = useState<ConvertedImage[]>([])
  const [isConverting, setIsConverting] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const formats = ['png', 'jpeg', 'webp', 'gif', 'bmp', 'ico']

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files) {
      const imageFiles: ImageFile[] = []
      Array.from(files).forEach((file) => {
        if (file.type.startsWith('image/')) {
          imageFiles.push({
            file,
            previewUrl: URL.createObjectURL(file),
            id: Math.random().toString(36).substr(2, 9)
          })
        }
      })
      setSelectedFiles(prev => [...prev, ...imageFiles])
      setConvertedImages([])
    }
  }

  const removeFile = (id: string) => {
    setSelectedFiles(prev => prev.filter(f => f.id !== id))
  }

  const convertImages = async () => {
    if (selectedFiles.length === 0) return

    setIsConverting(true)
    const converted: ConvertedImage[] = []

    for (const imageFile of selectedFiles) {
      await new Promise<void>((resolve) => {
        const img = new Image()
        img.src = imageFile.previewUrl

        img.onload = () => {
          const canvas = document.createElement('canvas')
          canvas.width = img.width
          canvas.height = img.height
          const ctx = canvas.getContext('2d')

          if (ctx) {
            ctx.drawImage(img, 0, 0)

            const mimeType = `image/${targetFormat === 'jpeg' ? 'jpeg' : targetFormat}`
            canvas.toBlob((blob) => {
              if (blob) {
                const url = URL.createObjectURL(blob)
                const fileName = imageFile.file.name.replace(/\.[^/.]+$/, `.${targetFormat}`)
                converted.push({
                  url,
                  name: fileName,
                  format: targetFormat,
                  id: imageFile.id
                })
              }
              resolve()
            }, mimeType, 0.95)
          } else {
            resolve()
          }
        }
      })
    }

    setConvertedImages(converted)
    setIsConverting(false)
  }

  const downloadImage = (image: ConvertedImage) => {
    const link = document.createElement('a')
    link.href = image.url
    link.download = image.name
    link.click()
  }

  const downloadAll = () => {
    convertedImages.forEach((image, index) => {
      setTimeout(() => downloadImage(image), index * 100)
    })
  }

  const reset = () => {
    setSelectedFiles([])
    setConvertedImages([])
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div className="app">
      <div className="container">
        <h1 className="title">✨ Image Converter</h1>
        <p className="subtitle">Convert your images to any format</p>

        <div className="upload-section">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileSelect}
            className="file-input"
            id="file-input"
          />
          <label htmlFor="file-input" className="upload-button">
            📁 Choose Images
          </label>
          {selectedFiles.length > 0 && (
            <p className="file-count">{selectedFiles.length} image{selectedFiles.length > 1 ? 's' : ''} selected</p>
          )}
        </div>

        {selectedFiles.length > 0 && (
          <div className="preview-section">
            <div className="images-grid">
              {selectedFiles.map((imageFile) => (
                <div key={imageFile.id} className="image-card">
                  <button
                    className="remove-btn"
                    onClick={() => removeFile(imageFile.id)}
                  >
                    ✕
                  </button>
                  <img src={imageFile.previewUrl} alt="Preview" />
                  <p className="file-name">{imageFile.file.name}</p>
                </div>
              ))}
            </div>

            <div className="format-selector">
              <label>Convert to:</label>
              <div className="format-buttons">
                {formats.map((format) => (
                  <button
                    key={format}
                    className={`format-btn ${targetFormat === format ? 'active' : ''}`}
                    onClick={() => setTargetFormat(format)}
                  >
                    {format.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <button
              className="convert-button"
              onClick={convertImages}
              disabled={isConverting}
            >
              {isConverting ? '⏳ Converting...' : `🔄 Convert ${selectedFiles.length} Image${selectedFiles.length > 1 ? 's' : ''}`}
            </button>
          </div>
        )}

        {convertedImages.length > 0 && (
          <div className="result-section">
            <div className="success-message">✅ {convertedImages.length} image{convertedImages.length > 1 ? 's' : ''} converted successfully!</div>
            <div className="converted-grid">
              {convertedImages.map((image) => (
                <div key={image.id} className="converted-card">
                  <p className="converted-name">{image.name}</p>
                  <button
                    className="download-btn-small"
                    onClick={() => downloadImage(image)}
                  >
                    ⬇️ Download
                  </button>
                </div>
              ))}
            </div>
            <div className="action-buttons">
              <button className="download-button" onClick={downloadAll}>
                ⬇️ Download All
              </button>
              <button className="reset-button" onClick={reset}>
                🔄 Convert More
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default App
