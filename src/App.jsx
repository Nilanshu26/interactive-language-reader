import { useState, useEffect, useRef } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

// Configure PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

// Translation dictionary (English -> German)
const translations = {
  "Hello": "Hallo",
  "World": "Welt",
  "PDF": "PDF-Dokument",
  "interactive": "interaktiv",
  "reader": "Leser",
  "upload": "hochladen",
  "click": "klicken",
  "hover": "hovern",
  "translation": "Übersetzung",
  "a": "ein",
  "the": "der/die/das",
  "this": "dieser/diese/dieses",
  "is": "ist",
  "with": "mit",
  "from": "von",
  "to": "zu",
  "and": "und",
  "of": "von",
  "in": "in",
  "for": "für",
  "on": "auf",
  "at": "an",
  "by": "bei",
  "be": "sein"
};

function App() {
  const [file, setFile] = useState(null);
  const [tooltip, setTooltip] = useState({ visible: false, text: "", x: 0, y: 0 });
  const [error, setError] = useState(null);
  const pageRef = useRef(null);

  function handleFileChange(event) {
    const selectedFile = event.target.files[0];
    if (selectedFile) {
      console.log("File selected:", selectedFile.name);
      setFile(selectedFile);
      setError(null);
    }
  }

  function onDocumentLoadSuccess() {
    console.log("PDF loaded successfully");
    // Give time for text layer to render
    setTimeout(() => {
      const spans = document.querySelectorAll(".react-pdf__Page__textContent span");
      console.log(`Found ${spans.length} text spans`);
      if (spans.length === 0) {
        setError("No selectable text found. Try a different PDF with real text.");
      }
    }, 500);
  }

  function onDocumentLoadError(error) {
    console.error("PDF loading error:", error);
    setError("Failed to load PDF. Please try another file.");
  }

  useEffect(() => {
    if (!pageRef.current || !file) return;

    const attachEvents = () => {
      const spans = document.querySelectorAll(".react-pdf__Page__textContent span");
      console.log(`Attaching events to ${spans.length} spans`);
      
      spans.forEach((span) => {
        span.removeEventListener("mouseenter", handleMouseEnter);
        span.removeEventListener("mouseleave", handleMouseLeave);
        span.addEventListener("mouseenter", handleMouseEnter);
        span.addEventListener("mouseleave", handleMouseLeave);
      });
    };

    // Wait for page to render
    const timeout = setTimeout(attachEvents, 1000);
    
    // Also watch for dynamic changes
    const observer = new MutationObserver(() => {
      attachEvents();
    });
    
    if (pageRef.current) {
      observer.observe(pageRef.current, { childList: true, subtree: true });
    }
    
    return () => {
      clearTimeout(timeout);
      observer.disconnect();
    };
  }, [file]);

  const handleMouseEnter = (event) => {
    const originalText = event.target.innerText.trim();
    if (!originalText) return;

    const translated = translations[originalText] || `? ${originalText}`;
    const rect = event.target.getBoundingClientRect();

    setTooltip({
      visible: true,
      text: `${originalText} → ${translated}`,
      x: rect.left + window.scrollX,
      y: rect.top + window.scrollY - 30,
    });
  };

  const handleMouseLeave = () => {
    setTooltip({ ...tooltip, visible: false });
  };

  return (
    <div style={{
      padding: "30px",
      textAlign: "center",
      fontFamily: "Arial",
      backgroundColor: "#0f111a",
      minHeight: "100vh",
      color: "white"
    }}>
      <h1>📖 Interactive Foreign Language Reader</h1>
      <p>Upload a PDF and hover over any word to see its translation</p>
      
      <input 
        type="file" 
        accept=".pdf" 
        onChange={handleFileChange}
        style={{ margin: "20px", padding: "10px" }}
      />

      {error && (
        <div style={{ 
          color: "#ff6b6b", 
          backgroundColor: "#2a1a1a", 
          padding: "10px", 
          margin: "10px auto",
          borderRadius: "5px",
          maxWidth: "500px"
        }}>
          ⚠️ {error}
        </div>
      )}

      <div 
        style={{ 
          marginTop: "20px", 
          display: "flex", 
          justifyContent: "center", 
          position: "relative",
          minHeight: "400px"
        }} 
        ref={pageRef}
      >
        {file && (
          <Document
            file={file}
            onLoadSuccess={onDocumentLoadSuccess}
            onLoadError={onDocumentLoadError}
          >
            <Page 
              pageNumber={1} 
              width={600}
            />
          </Document>
        )}
      </div>

      {tooltip.visible && (
        <div
          style={{
            position: "absolute",
            left: tooltip.x,
            top: tooltip.y,
            backgroundColor: "#ffd700",
            color: "black",
            padding: "6px 12px",
            borderRadius: "8px",
            fontSize: "14px",
            fontWeight: "bold",
            border: "2px solid #ff6b6b",
            pointerEvents: "none",
            zIndex: 1000,
            whiteSpace: "nowrap",
            boxShadow: "2px 2px 8px rgba(0,0,0,0.3)"
          }}
        >
          {tooltip.text}
        </div>
      )}
    </div>
  );
}

export default App;