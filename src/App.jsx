import { useState, useEffect } from 'react';

export default function App() {
  const [res, setRes] = useState("");
  const [inp, setInp] = useState("");
  const [load, setLoad] = useState(false);
  const [history, setHistory] = useState(() => {
    try {
      const saved = localStorage.getItem('image_history');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error("Failed to parse history:", e);
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('image_history', JSON.stringify(history));
  }, [history]);

  async function hf() {
    if (!inp) return;
    setLoad(true);
    
    try {
      const response = await fetch(
        "https://router.huggingface.co/nscale/v1/images/generations",
        {
          headers: {
            Authorization: `Bearer ${import.meta.env.VITE_HF_TOKEN}`,
            "Content-Type": "application/json",
          },
          method: "POST",
          body: JSON.stringify({
            prompt: inp,
            model: "stabilityai/stable-diffusion-xl-base-1.0",
            response_format: "b64_json",
          }),
        }
      );

      const result = await response.json();
      
      if (result.data && result.data[0]) {
        const base64Image = result.data[0].b64_json;
        const imageUrl = `data:image/png;base64,${base64Image}`;
        setRes(imageUrl);
        setHistory(prev => [{ prompt: inp, url: imageUrl, id: Date.now() }, ...prev].slice(0, 10));
      } else {
        throw new Error("Failed to generate image");
      }
      
    } catch (error) {
      console.error("Bot Error:", error);
      alert("Something went wrong. Please check your API token and try again.");
    } finally {
      setLoad(false);
    }
  }

  const downloadImage = () => {
    const link = document.createElement("a");
    link.href = res;
    link.download = `artic-ai-${Date.now()}.png`;
    link.click();
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(inp);
      alert("Prompt copied to clipboard!");
    } catch (err) {
      console.error("Failed to copy!", err);
    }
  };

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="history-sidebar">
        <h2 className="history-title">Recent Creations</h2>
        <div className="history-list">
          {history.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', marginTop: '2rem' }}>
              Your masterpieces will appear here
            </p>
          ) : (
            history.map((item) => (
              <div key={item.id} className="history-item" onClick={() => { setRes(item.url); setInp(item.prompt); }}>
                <img src={item.url} alt={item.prompt} className="history-img-thumb" />
                <p className="history-prompt">{item.prompt}</p>
              </div>
            ))
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-generator">
        <header className="hero-section">
          <h1 className="hero-title">AI Image Artisan</h1>
          <p className="hero-subtitle">Transform your creative thoughts into stunning visual masterpieces with the power of Stable Diffusion XL.</p>
        </header>

        <section className="input-group">
          <input 
            type='text' 
            className="prompt-input"
            value={inp} 
            onChange={(e) => setInp(e.target.value)} 
            onKeyDown={(e) => e.key === "Enter" && hf()} 
            placeholder="A cyberpunk city in the style of Blade Runner..."
          />
          <button className="generate-btn" onClick={hf} disabled={load || !inp}>
            {load ? (
              <>
                <div className="spinner" style={{ width: '20px', height: '20px', borderWidth: '2px' }}></div>
                <span>Artisan at work...</span>
              </>
            ) : (
              <span>Generate</span>
            )}
          </button>
        </section>

        <section className="result-container">
          <div className="result-card">
            {res ? (
              <>
                <img src={res} alt="AI output" className="generated-image" />
                <div className="image-actions">
                  <button className="action-btn" onClick={copyToClipboard}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                    Copy Prompt
                  </button>
                  <button className="action-btn" onClick={downloadImage}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                    Download
                  </button>
                </div>
              </>
            ) : (
              <div style={{ height: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                {load ? null : "Describe your vision and hit generate"}
              </div>
            )}
            
            {load && (
              <div className="thinking-overlay">
                <div className="spinner"></div>
                <p>Generating your masterpiece...</p>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}