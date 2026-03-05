import { useState } from "react";

const mockProducts = [
  {
    id: 1,
    name: "Sony WH-1000XM5 Headphones",
    url: "https://amazon.com/sony-headphones",
    currentPrice: 320,
    targetPrice: 280,
    originalPrice: 399,
    image: "🎧",
    status: "tracking",
    history: [399, 380, 350, 340, 320],
  },
  {
    id: 2,
    name: "Apple AirPods Pro (2nd Gen)",
    url: "https://amazon.com/airpods-pro",
    currentPrice: 189,
    targetPrice: 200,
    originalPrice: 249,
    image: "🎵",
    status: "alerted",
    history: [249, 229, 210, 195, 189],
  },
  {
    id: 3,
    name: "Samsung 4K Monitor 27\"",
    url: "https://bestbuy.com/samsung-monitor",
    currentPrice: 430,
    targetPrice: 380,
    originalPrice: 499,
    image: "🖥️",
    status: "tracking",
    history: [499, 480, 460, 445, 430],
  },
];

const MiniChart = ({ history, alerted }) => {
  const max = Math.max(...history);
  const min = Math.min(...history);
  const range = max - min || 1;
  const w = 80, h = 30;
  const pts = history.map((v, i) => {
    const x = (i / (history.length - 1)) * w;
    const y = h - ((v - min) / range) * h;
    return `${x},${y}`;
  }).join(" ");

  return (
    <svg width={w} height={h} style={{ overflow: "visible" }}>
      <polyline
        points={pts}
        fill="none"
        stroke={alerted ? "#00e676" : "#ff9800"}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {history.map((v, i) => {
        const x = (i / (history.length - 1)) * w;
        const y = h - ((v - min) / range) * h;
        return (
          <circle key={i} cx={x} cy={y} r="2.5"
            fill={alerted ? "#00e676" : "#ff9800"} />
        );
      })}
    </svg>
  );
};

export default function App() {
  const [page, setPage] = useState("home");
  const [products, setProducts] = useState(mockProducts);
  const [url, setUrl] = useState("");
  const [targetPrice, setTargetPrice] = useState("");
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState({});

  const alertedCount = products.filter(p => p.status === "alerted").length;

  const validate = () => {
    const errs = {};
    if (!url.trim()) errs.url = "Product URL is required";
    else if (!url.startsWith("http")) errs.url = "Enter a valid URL starting with http";
    if (!targetPrice || isNaN(targetPrice) || Number(targetPrice) <= 0)
      errs.targetPrice = "Enter a valid price";
    if (!email.trim()) errs.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(email)) errs.email = "Enter a valid email";
    return errs;
  };

  const handleTrack = () => {
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setErrors({});
    setSubmitted(true);
    setTimeout(() => {
      setProducts([...products, {
        id: Date.now(),
        name: "New Product (fetching...)",
        url,
        currentPrice: parseFloat(targetPrice) + 30,
        targetPrice: parseFloat(targetPrice),
        originalPrice: parseFloat(targetPrice) + 60,
        image: "📦",
        status: "tracking",
        history: [parseFloat(targetPrice) + 60, parseFloat(targetPrice) + 45, parseFloat(targetPrice) + 30],
      }]);
      setUrl(""); setTargetPrice(""); setEmail("");
      setTimeout(() => setSubmitted(false), 3000);
    }, 1000);
  };

  const removeProduct = (id) => setProducts(products.filter(p => p.id !== id));

  const savings = (p) => p.originalPrice - p.currentPrice;
  const savingsPct = (p) => Math.round((savings(p) / p.originalPrice) * 100);

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0a0a0f",
      fontFamily: "'IBM Plex Mono', 'Courier New', monospace",
      color: "#e8e0d0",
      position: "relative",
      overflow: "hidden",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@300;400;500;600&family=Bebas+Neue&display=swap');

        * { box-sizing: border-box; margin: 0; padding: 0; }

        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #0a0a0f; }
        ::-webkit-scrollbar-thumb { background: #ff6b00; border-radius: 2px; }

        .grid-bg {
          position: fixed; inset: 0; pointer-events: none;
          background-image:
            linear-gradient(rgba(255,107,0,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,107,0,0.04) 1px, transparent 1px);
          background-size: 40px 40px;
          z-index: 0;
        }

        .nav-btn {
          background: none; border: none; cursor: pointer;
          font-family: 'IBM Plex Mono', monospace;
          font-size: 13px; letter-spacing: 2px; text-transform: uppercase;
          padding: 8px 16px; border-radius: 2px;
          transition: all 0.2s;
          position: relative;
        }
        .nav-btn:hover { background: rgba(255,107,0,0.1); }
        .nav-btn.active { color: #ff6b00; }
        .nav-btn.active::after {
          content: ''; position: absolute; bottom: 0; left: 16px; right: 16px;
          height: 2px; background: #ff6b00;
        }

        .input-field {
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 4px;
          color: #e8e0d0;
          font-family: 'IBM Plex Mono', monospace;
          font-size: 14px;
          padding: 12px 16px;
          width: 100%;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .input-field:focus {
          border-color: #ff6b00;
          box-shadow: 0 0 0 3px rgba(255,107,0,0.1);
        }
        .input-field.error { border-color: #ff4444; }
        .input-field::placeholder { color: rgba(232,224,208,0.3); }

        .track-btn {
          background: #ff6b00;
          border: none; border-radius: 4px;
          color: #0a0a0f;
          cursor: pointer;
          font-family: 'IBM Plex Mono', monospace;
          font-size: 13px; font-weight: 600;
          letter-spacing: 2px; text-transform: uppercase;
          padding: 14px 32px;
          transition: all 0.2s;
          width: 100%;
        }
        .track-btn:hover { background: #ff8c33; transform: translateY(-1px); box-shadow: 0 4px 20px rgba(255,107,0,0.3); }
        .track-btn:active { transform: translateY(0); }
        .track-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }

        .product-card {
          background: rgba(255,255,255,0.02);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 6px;
          padding: 20px;
          transition: all 0.2s;
          position: relative;
          overflow: hidden;
        }
        .product-card:hover {
          border-color: rgba(255,107,0,0.3);
          background: rgba(255,107,0,0.03);
          transform: translateY(-2px);
        }
        .product-card.alerted {
          border-color: rgba(0,230,118,0.3);
          background: rgba(0,230,118,0.03);
        }
        .product-card.alerted::before {
          content: '';
          position: absolute; top: 0; left: 0; right: 0; height: 2px;
          background: linear-gradient(90deg, transparent, #00e676, transparent);
          animation: scan 2s linear infinite;
        }

        @keyframes scan {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }

        .remove-btn {
          background: none; border: 1px solid rgba(255,68,68,0.3);
          border-radius: 3px; color: rgba(255,68,68,0.6);
          cursor: pointer; font-family: 'IBM Plex Mono', monospace;
          font-size: 11px; letter-spacing: 1px;
          padding: 4px 10px;
          transition: all 0.2s;
        }
        .remove-btn:hover { background: rgba(255,68,68,0.1); color: #ff4444; border-color: #ff4444; }

        .badge {
          display: inline-flex; align-items: center; gap: 4px;
          border-radius: 3px; font-size: 11px; letter-spacing: 1px;
          padding: 3px 8px; text-transform: uppercase; font-weight: 500;
        }
        .badge-tracking { background: rgba(255,152,0,0.15); color: #ff9800; border: 1px solid rgba(255,152,0,0.3); }
        .badge-alerted { background: rgba(0,230,118,0.15); color: #00e676; border: 1px solid rgba(0,230,118,0.3); }

        .success-msg {
          background: rgba(0,230,118,0.1); border: 1px solid rgba(0,230,118,0.3);
          border-radius: 4px; color: #00e676;
          font-size: 13px; letter-spacing: 1px;
          padding: 12px 16px; text-align: center;
          animation: fadeIn 0.3s ease;
        }

        @keyframes fadeIn { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }

        .page-enter { animation: slideUp 0.4s ease forwards; }

        .error-msg { color: #ff4444; font-size: 11px; letter-spacing: 0.5px; margin-top: 4px; }

        .stat-box {
          background: rgba(255,255,255,0.02);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 6px; padding: 16px 20px;
          text-align: center;
        }
      `}</style>

      <div className="grid-bg" />

      {/* NAV */}
      <nav style={{
        position: "relative", zIndex: 10,
        borderBottom: "1px solid rgba(255,255,255,0.07)",
        padding: "0 40px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        height: 60,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 18 }}>📉</span>
          <span style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: 22, letterSpacing: 3,
            color: "#ff6b00",
          }}>DROPWATCH</span>
        </div>

        <div style={{ display: "flex", gap: 4 }}>
          <button className={`nav-btn ${page === "home" ? "active" : ""}`}
            style={{ color: page === "home" ? "#ff6b00" : "rgba(232,224,208,0.5)" }}
            onClick={() => setPage("home")}>Track</button>
          <button className={`nav-btn ${page === "dashboard" ? "active" : ""}`}
            style={{ color: page === "dashboard" ? "#ff6b00" : "rgba(232,224,208,0.5)", position: "relative" }}
            onClick={() => setPage("dashboard")}>
            Dashboard
            {alertedCount > 0 && (
              <span style={{
                position: "absolute", top: 6, right: 6,
                background: "#00e676", color: "#0a0a0f",
                borderRadius: "50%", width: 16, height: 16,
                fontSize: 10, fontWeight: 700,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>{alertedCount}</span>
            )}
          </button>
        </div>
      </nav>

      {/* HOME PAGE */}
      {page === "home" && (
        <div className="page-enter" style={{
          position: "relative", zIndex: 1,
          maxWidth: 560, margin: "0 auto",
          padding: "80px 24px",
        }}>
          {/* Hero */}
          <div style={{ marginBottom: 56, textAlign: "center" }}>
            <div style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: "clamp(52px, 10vw, 80px)",
              letterSpacing: 4, lineHeight: 1,
              color: "#ff6b00",
              textShadow: "0 0 40px rgba(255,107,0,0.3)",
            }}>
              STOP OVERPAYING
            </div>
            <p style={{
              marginTop: 16, fontSize: 13, letterSpacing: 2,
              color: "rgba(232,224,208,0.5)", textTransform: "uppercase",
            }}>
              Paste a URL. Set your price. We'll watch it for you.
            </p>
          </div>

          {/* Form */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {submitted ? (
              <div className="success-msg">
                ✓ &nbsp; NOW TRACKING — we'll email you when the price drops
              </div>
            ) : (
              <>
                <div>
                  <label style={{ fontSize: 11, letterSpacing: 2, color: "rgba(232,224,208,0.4)", textTransform: "uppercase", display: "block", marginBottom: 6 }}>
                    Product URL
                  </label>
                  <input
                    className={`input-field ${errors.url ? "error" : ""}`}
                    placeholder="https://amazon.com/product..."
                    value={url}
                    onChange={e => { setUrl(e.target.value); setErrors(prev => ({ ...prev, url: "" })); }}
                  />
                  {errors.url && <div className="error-msg">⚠ {errors.url}</div>}
                </div>

                <div>
                  <label style={{ fontSize: 11, letterSpacing: 2, color: "rgba(232,224,208,0.4)", textTransform: "uppercase", display: "block", marginBottom: 6 }}>
                    Alert me when price drops below
                  </label>
                  <input
                    className={`input-field ${errors.targetPrice ? "error" : ""}`}
                    placeholder="$ 49.99"
                    value={targetPrice}
                    onChange={e => { setTargetPrice(e.target.value); setErrors(prev => ({ ...prev, targetPrice: "" })); }}
                    type="number" min="0" step="0.01"
                  />
                  {errors.targetPrice && <div className="error-msg">⚠ {errors.targetPrice}</div>}
                </div>

                <div>
                  <label style={{ fontSize: 11, letterSpacing: 2, color: "rgba(232,224,208,0.4)", textTransform: "uppercase", display: "block", marginBottom: 6 }}>
                    Your Email
                  </label>
                  <input
                    className={`input-field ${errors.email ? "error" : ""}`}
                    placeholder="you@email.com"
                    value={email}
                    onChange={e => { setEmail(e.target.value); setErrors(prev => ({ ...prev, email: "" })); }}
                    type="email"
                  />
                  {errors.email && <div className="error-msg">⚠ {errors.email}</div>}
                </div>

                <button className="track-btn" onClick={handleTrack}>
                  Start Tracking →
                </button>

                <p style={{ textAlign: "center", fontSize: 11, letterSpacing: 1, color: "rgba(232,224,208,0.25)" }}>
                  No account needed. No spam. Untrack anytime.
                </p>
              </>
            )}
          </div>

          {/* How it works */}
          <div style={{ marginTop: 64, borderTop: "1px solid rgba(255,255,255,0.07)", paddingTop: 48 }}>
            <div style={{ fontSize: 11, letterSpacing: 3, color: "#ff6b00", textTransform: "uppercase", marginBottom: 24, textAlign: "center" }}>
              How it works
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
              {[
                { step: "01", label: "Paste URL", desc: "Any product from any store" },
                { step: "02", label: "Set Price", desc: "Your target price threshold" },
                { step: "03", label: "Get Alerted", desc: "Email when the price drops" },
              ].map(({ step, label, desc }) => (
                <div key={step} style={{ textAlign: "center" }}>
                  <div style={{ fontFamily: "'Bebas Neue'", fontSize: 32, color: "rgba(255,107,0,0.3)", letterSpacing: 2 }}>{step}</div>
                  <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: 1, marginBottom: 4 }}>{label}</div>
                  <div style={{ fontSize: 11, color: "rgba(232,224,208,0.4)", letterSpacing: 0.5 }}>{desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* DASHBOARD PAGE */}
      {page === "dashboard" && (
        <div className="page-enter" style={{
          position: "relative", zIndex: 1,
          maxWidth: 760, margin: "0 auto",
          padding: "48px 24px",
        }}>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 32 }}>
            <div>
              <div style={{ fontFamily: "'Bebas Neue'", fontSize: 36, letterSpacing: 3, color: "#ff6b00" }}>
                YOUR WATCHLIST
              </div>
              <div style={{ fontSize: 11, letterSpacing: 2, color: "rgba(232,224,208,0.4)", textTransform: "uppercase", marginTop: 2 }}>
                {products.length} item{products.length !== 1 ? "s" : ""} tracked
              </div>
            </div>
            {alertedCount > 0 && (
              <div style={{
                background: "rgba(0,230,118,0.1)", border: "1px solid rgba(0,230,118,0.3)",
                borderRadius: 4, padding: "8px 16px",
                fontSize: 12, letterSpacing: 1, color: "#00e676",
              }}>
                🎉 {alertedCount} price drop{alertedCount > 1 ? "s" : ""} hit!
              </div>
            )}
          </div>

          {/* Stats row */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 32 }}>
            <div className="stat-box">
              <div style={{ fontFamily: "'Bebas Neue'", fontSize: 28, color: "#ff6b00", letterSpacing: 2 }}>{products.length}</div>
              <div style={{ fontSize: 10, letterSpacing: 2, color: "rgba(232,224,208,0.4)", textTransform: "uppercase", marginTop: 2 }}>Tracking</div>
            </div>
            <div className="stat-box">
              <div style={{ fontFamily: "'Bebas Neue'", fontSize: 28, color: "#00e676", letterSpacing: 2 }}>{alertedCount}</div>
              <div style={{ fontSize: 10, letterSpacing: 2, color: "rgba(232,224,208,0.4)", textTransform: "uppercase", marginTop: 2 }}>Alerted</div>
            </div>
            <div className="stat-box">
              <div style={{ fontFamily: "'Bebas Neue'", fontSize: 28, color: "#ff9800", letterSpacing: 2 }}>
                ${products.reduce((s, p) => s + savings(p), 0).toFixed(0)}
              </div>
              <div style={{ fontSize: 10, letterSpacing: 2, color: "rgba(232,224,208,0.4)", textTransform: "uppercase", marginTop: 2 }}>Total Saved</div>
            </div>
          </div>

          {/* Product cards */}
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {products.length === 0 && (
              <div style={{ textAlign: "center", padding: "48px 0", color: "rgba(232,224,208,0.3)", fontSize: 13, letterSpacing: 1 }}>
                No products tracked yet. Go add one →
              </div>
            )}
            {products.map(p => (
              <div key={p.id} className={`product-card ${p.status === "alerted" ? "alerted" : ""}`}>
                <div style={{ display: "flex", alignItems: "flex-start", gap: 16 }}>
                  <div style={{ fontSize: 28, lineHeight: 1, flexShrink: 0 }}>{p.image}</div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
                      <div style={{ fontSize: 14, fontWeight: 500, letterSpacing: 0.5, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 300 }}>
                        {p.name}
                      </div>
                      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                        <span className={`badge ${p.status === "alerted" ? "badge-alerted" : "badge-tracking"}`}>
                          {p.status === "alerted" ? "● price dropped" : "● watching"}
                        </span>
                        <button className="remove-btn" onClick={() => removeProduct(p.id)}>remove</button>
                      </div>
                    </div>

                    <div style={{ marginTop: 12, display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
                      <div style={{ display: "flex", gap: 20 }}>
                        <div>
                          <div style={{ fontSize: 10, letterSpacing: 2, color: "rgba(232,224,208,0.4)", textTransform: "uppercase", marginBottom: 2 }}>Current</div>
                          <div style={{ fontFamily: "'Bebas Neue'", fontSize: 22, letterSpacing: 2, color: p.status === "alerted" ? "#00e676" : "#e8e0d0" }}>
                            ${p.currentPrice}
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: 10, letterSpacing: 2, color: "rgba(232,224,208,0.4)", textTransform: "uppercase", marginBottom: 2 }}>Target</div>
                          <div style={{ fontFamily: "'Bebas Neue'", fontSize: 22, letterSpacing: 2, color: "#ff6b00" }}>
                            ${p.targetPrice}
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: 10, letterSpacing: 2, color: "rgba(232,224,208,0.4)", textTransform: "uppercase", marginBottom: 2 }}>Saved</div>
                          <div style={{ fontFamily: "'Bebas Neue'", fontSize: 22, letterSpacing: 2, color: "#ff9800" }}>
                            {savingsPct(p)}%
                          </div>
                        </div>
                      </div>

                      <div>
                        <div style={{ fontSize: 10, letterSpacing: 2, color: "rgba(232,224,208,0.4)", textTransform: "uppercase", marginBottom: 6 }}>Price trend</div>
                        <MiniChart history={p.history} alerted={p.status === "alerted"} />
                      </div>
                    </div>

                    {p.status === "alerted" && (
                      <div style={{ marginTop: 12 }}>
                        <a href={p.url} target="_blank" rel="noreferrer" style={{
                          display: "inline-block",
                          background: "#00e676", color: "#0a0a0f",
                          borderRadius: 3, padding: "6px 16px",
                          fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase",
                          textDecoration: "none",
                          transition: "all 0.2s",
                        }}>
                          Buy Now →
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 32, textAlign: "center" }}>
            <button onClick={() => setPage("home")} style={{
              background: "none", border: "1px solid rgba(255,107,0,0.3)",
              borderRadius: 4, color: "#ff6b00",
              cursor: "pointer", fontFamily: "'IBM Plex Mono', monospace",
              fontSize: 12, letterSpacing: 2, textTransform: "uppercase",
              padding: "10px 24px",
              transition: "all 0.2s",
            }}
              onMouseEnter={e => e.target.style.background = "rgba(255,107,0,0.1)"}
              onMouseLeave={e => e.target.style.background = "none"}
            >
              + Track Another Product
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
