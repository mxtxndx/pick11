import { useState, useRef, useCallback, useEffect } from "react";
import { toPng } from "html-to-image";

/* ─── FORMATIONS ─────────────────────────────────────────────────────────── */
const FORMATIONS = {
  "4-3-3":   [["GK",50,88],["RB",82,70],["CB",62,73],["CB",38,73],["LB",18,70],["CM",68,50],["CM",50,46],["CM",32,50],["RW",78,24],["ST",50,16],["LW",22,24]],
  "4-4-2":   [["GK",50,88],["RB",82,70],["CB",62,73],["CB",38,73],["LB",18,70],["RM",82,48],["CM",60,50],["CM",40,50],["LM",18,48],["ST",62,18],["ST",38,18]],
  "4-2-3-1": [["GK",50,88],["RB",82,70],["CB",62,73],["CB",38,73],["LB",18,70],["DM",62,58],["DM",38,58],["RAM",75,36],["CAM",50,33],["LAM",25,36],["ST",50,16]],
  "3-5-2":   [["GK",50,88],["CB",70,74],["CB",50,76],["CB",30,74],["RWB",86,52],["CM",66,50],["CM",50,46],["CM",34,50],["LWB",14,52],["ST",63,18],["ST",37,18]],
  "3-4-3":   [["GK",50,88],["CB",70,74],["CB",50,76],["CB",30,74],["RM",80,50],["CM",60,50],["CM",40,50],["LM",20,50],["RW",78,24],["ST",50,16],["LW",22,24]],
  "4-1-4-1": [["GK",50,88],["RB",82,70],["CB",62,73],["CB",38,73],["LB",18,70],["DM",50,60],["RM",80,44],["CM",60,44],["CM",40,44],["LM",20,44],["ST",50,16]],
  "5-3-2":   [["GK",50,88],["RWB",88,68],["CB",69,74],["CB",50,76],["CB",31,74],["LWB",12,68],["CM",66,48],["CM",50,46],["CM",34,48],["ST",62,18],["ST",38,18]],
  "4-5-1":   [["GK",50,88],["RB",82,70],["CB",62,73],["CB",38,73],["LB",18,70],["RM",82,46],["RCM",63,48],["CM",50,45],["LCM",37,48],["LM",18,46],["ST",50,16]],
  "4-3-2-1": [["GK",50,88],["RB",82,70],["CB",62,73],["CB",38,73],["LB",18,70],["RCM",68,52],["CM",50,48],["LCM",32,52],["RSS",68,30],["LSS",32,30],["ST",50,16]],
  "4-4-1-1": [["GK",50,88],["RB",82,70],["CB",62,73],["CB",38,73],["LB",18,70],["RM",82,52],["RCM",62,52],["LCM",38,52],["LM",18,52],["SS",50,32],["ST",50,18]],
};

const BENCH_POSITIONS = ["GK","SUB","SUB","SUB","SUB","SUB","SUB"];

/* ─── KIT SYSTEM ────────────────────────────────────────────────────────── */
const KIT_PATTERNS = [
  { id:"solid",      name:"Solid" },
  { id:"stripes",    name:"Stripes" },
  { id:"hoops",      name:"Hoops" },
  { id:"halves",     name:"Halves" },
  { id:"sash",       name:"Sash" },
  { id:"pinstripes", name:"Pinstripes" },
  { id:"chevron",    name:"Chevron" },
  { id:"sleeves",    name:"Sleeves" },
  { id:"quarters",   name:"Quarters" },
];

const PITCH_PATTERNS = [
  { id:"classic",     name:"Classic",     bg:"linear-gradient(180deg,#1a5c2e 0%,#1f6b35 30%,#1a5c2e 60%,#1f6b35 100%)",
    stripes:"repeating-linear-gradient(180deg,transparent 0,transparent 48px,rgba(255,255,255,0.018) 48px,rgba(255,255,255,0.018) 96px)" },
  { id:"mowed",       name:"Mowed",       bg:"linear-gradient(180deg,#1b6830 0%,#1e7a38 50%,#1b6830 100%)",
    stripes:"repeating-linear-gradient(180deg,rgba(0,0,0,0.04) 0,rgba(0,0,0,0.04) 32px,transparent 32px,transparent 64px)" },
  { id:"checkerboard", name:"Checkerboard", bg:"#1d6b33",
    stripes:"repeating-conic-gradient(rgba(255,255,255,0.025) 0% 25%, transparent 0% 50%) 0 0/64px 64px" },
  { id:"diamonds",    name:"Diamonds",    bg:"linear-gradient(180deg,#1a5c2e 0%,#1c6430 100%)",
    stripes:"repeating-linear-gradient(45deg,transparent 0,transparent 22px,rgba(255,255,255,0.015) 22px,rgba(255,255,255,0.015) 44px),repeating-linear-gradient(-45deg,transparent 0,transparent 22px,rgba(255,255,255,0.015) 22px,rgba(255,255,255,0.015) 44px)" },
  { id:"dark",        name:"Dark",        bg:"linear-gradient(180deg,#0f3d1e 0%,#144a24 30%,#0f3d1e 60%,#144a24 100%)",
    stripes:"repeating-linear-gradient(180deg,transparent 0,transparent 48px,rgba(255,255,255,0.012) 48px,rgba(255,255,255,0.012) 96px)" },
  { id:"vivid",       name:"Vivid",       bg:"linear-gradient(180deg,#1e8a3c 0%,#24a044 30%,#1e8a3c 60%,#24a044 100%)",
    stripes:"repeating-linear-gradient(180deg,transparent 0,transparent 48px,rgba(255,255,255,0.025) 48px,rgba(255,255,255,0.025) 96px)" },
  { id:"winter",      name:"Winter",      bg:"linear-gradient(180deg,#3a6b4a 0%,#4a7d5a 30%,#3a6b4a 60%,#4a7d5a 100%)",
    stripes:"repeating-linear-gradient(180deg,rgba(255,255,255,0.03) 0,rgba(255,255,255,0.03) 48px,transparent 48px,transparent 96px)" },
  { id:"autumn",      name:"Autumn",      bg:"linear-gradient(180deg,#3d5c2e 0%,#4a6b35 30%,#3d5c2e 60%,#4a6b35 100%)",
    stripes:"repeating-linear-gradient(180deg,transparent 0,transparent 48px,rgba(200,180,50,0.015) 48px,rgba(200,180,50,0.015) 96px)" },
  { id:"night",       name:"Night",       bg:"linear-gradient(180deg,#0a2918 0%,#0f3520 30%,#0a2918 60%,#0f3520 100%)",
    stripes:"repeating-linear-gradient(180deg,transparent 0,transparent 48px,rgba(255,255,255,0.008) 48px,rgba(255,255,255,0.008) 96px)" },
  { id:"training",    name:"Training",    bg:"#2c7a42",
    stripes:"none" },
];

const COLOR_SWATCHES = [
  "#D32F2F","#B71C1C","#1565C0","#0D47A1",
  "#2E7D32","#1B5E20","#F9A825","#EF6C00",
  "#6A1B9A","#E91E63","#039BE5","#00838F",
  "#FAFAFA","#B0BEC5","#37474F","#0D1117",
];

const RATING_COLOR = (r) => {
  if (!r) return "#555";
  if (r >= 9) return "#f59e0b";
  if (r >= 7) return "#10b981";
  if (r >= 5) return "#f97316";
  return "#ef4444";
};

function contrastText(hex) {
  if (!hex || hex.length < 7) return "#fff";
  const r = parseInt(hex.slice(1,3),16);
  const g = parseInt(hex.slice(3,5),16);
  const b = parseInt(hex.slice(5,7),16);
  return (0.299*r + 0.587*g + 0.114*b) / 255 > 0.55 ? "#1a1a1a" : "#ffffff";
}

/* ─── SHIRT SVG ─────────────────────────────────────────────────────────── */
const SHIRT_PATH = "M19 8 C19 8 22 12 26 12 C30 12 33 8 33 8 L40 11 L47 19 L41 23 L36 19 L36 46 L16 46 L16 19 L11 23 L5 19 L12 11 Z";

function Shirt({ kit, number, size = 52, uid = "x" }) {
  const p = kit.primary;
  const s = kit.secondary;
  const txt = kit.text || contrastText(p);
  const pat = kit.pattern || "solid";
  const id = `sh-${uid}`;

  const patternEl = (() => {
    switch (pat) {
      case "stripes":
        return <pattern id={`pt-${id}`} x="0" y="0" width="6" height="52" patternUnits="userSpaceOnUse">
          <rect width="3" height="52" fill={p}/><rect x="3" width="3" height="52" fill={s}/>
        </pattern>;
      case "hoops":
        return <pattern id={`pt-${id}`} x="0" y="0" width="52" height="8" patternUnits="userSpaceOnUse">
          <rect width="52" height="4" fill={p}/><rect y="4" width="52" height="4" fill={s}/>
        </pattern>;
      case "halves":
        return <pattern id={`pt-${id}`} x="0" y="0" width="52" height="52" patternUnits="userSpaceOnUse">
          <rect width="26" height="52" fill={p}/><rect x="26" width="26" height="52" fill={s}/>
        </pattern>;
      case "sash":
        return <pattern id={`pt-${id}`} x="0" y="0" width="52" height="52" patternUnits="userSpaceOnUse">
          <rect width="52" height="52" fill={p}/>
          <polygon points="12,0 24,0 52,36 52,48 40,48 0,10 0,0" fill={s} opacity="0.85"/>
        </pattern>;
      case "pinstripes":
        return <pattern id={`pt-${id}`} x="0" y="0" width="3" height="52" patternUnits="userSpaceOnUse">
          <rect width="3" height="52" fill={p}/><rect width="0.6" height="52" fill={s} opacity="0.45"/>
        </pattern>;
      case "chevron":
        return <pattern id={`pt-${id}`} x="0" y="0" width="52" height="52" patternUnits="userSpaceOnUse">
          <rect width="52" height="52" fill={p}/>
          <polygon points="0,24 26,12 52,24 52,32 26,20 0,32" fill={s}/>
        </pattern>;
      case "quarters":
        return <pattern id={`pt-${id}`} x="0" y="0" width="52" height="52" patternUnits="userSpaceOnUse">
          <rect width="26" height="26" fill={p}/><rect x="26" width="26" height="26" fill={s}/>
          <rect y="26" width="26" height="26" fill={s}/><rect x="26" y="26" width="26" height="26" fill={p}/>
        </pattern>;
      default: return null;
    }
  })();

  const needsPattern = pat !== "solid" && pat !== "sleeves";

  return (
    <svg width={size} height={size} viewBox="0 0 52 52" fill="none">
      <defs>
        <clipPath id={`cp-${id}`}><path d={SHIRT_PATH}/></clipPath>
        {patternEl}
      </defs>
      <g clipPath={`url(#cp-${id})`}>
        {pat === "sleeves" ? (
          <>
            <rect width="52" height="52" fill={s}/>
            <rect x="16" y="0" width="20" height="52" fill={p}/>
          </>
        ) : needsPattern ? (
          <rect width="52" height="52" fill={`url(#pt-${id})`}/>
        ) : (
          <rect width="52" height="52" fill={p}/>
        )}
      </g>
      <path d={SHIRT_PATH} fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="0.6"/>
      <path d="M21 9.5 Q26 14 31 9.5" stroke="rgba(255,255,255,0.35)" strokeWidth="0.8" fill="none"/>
      {number !== "" && number != null && (
        <text x="26" y="33" textAnchor="middle" fill={txt} fontSize="13" fontWeight="800"
          fontFamily="'Inter',sans-serif" stroke="rgba(0,0,0,0.3)" strokeWidth="0.4" paintOrder="stroke">
          {number}
        </text>
      )}
    </svg>
  );
}

/* ─── PLAYER TOKEN ──────────────────────────────────────────────────────── */
function PlayerToken({ player, kit, isSelected, isCaptain, isDragging, onMouseDown, onTouchStart, onClick, is3D }) {
  return (
    <div
      onMouseDown={onMouseDown}
      onTouchStart={onTouchStart}
      onClick={onClick}
      className={`p11-token ${isSelected ? "p11-token--sel" : ""} ${isDragging ? "p11-token--drag" : ""} ${is3D ? "p11-token--3d" : ""}`}
      style={{
        position:"absolute",
        left:`${player.x}%`, top:`${player.y}%`,
        transform: is3D
          ? "translate(-50%,-50%) rotateX(-35deg)"
          : "translate(-50%,-50%)",
        zIndex: isDragging ? 100 : isSelected ? 50 : 10,
      }}
    >
      <div style={{ position:"relative" }}>
        <Shirt kit={kit} number={player.number} size={isSelected ? 54 : 48} uid={player.id} />
        {isCaptain && <div className="p11-captain-badge">C</div>}
        {player.rating > 0 && (
          <div className="p11-rating-badge" style={{ background: RATING_COLOR(player.rating) }}>
            {player.rating}
          </div>
        )}
      </div>
      <div className="p11-token-name">{player.name || "\u2014\u2014\u2014"}</div>
    </div>
  );
}

/* ─── EDIT PANEL ────────────────────────────────────────────────────────── */
function EditPanel({ player, onUpdate, onClose, onCaptain, isCaptain }) {
  if (!player) return null;
  return (
    <div className="p11-edit-card" onClick={e => e.stopPropagation()}>
      <div className="p11-edit-header">
        <span className="p11-edit-pos">{player.pos}</span>
        <button onClick={onClose} className="p11-edit-close">{"\u2715"}</button>
      </div>
      <label className="p11-label">Name</label>
      <input className="p11-input" value={player.name} maxLength={14}
        onChange={e => onUpdate("name", e.target.value)}
        placeholder="Player surname" autoFocus />
      <div style={{ display:"flex", gap:8, marginTop:8 }}>
        <div style={{ flex:1 }}>
          <label className="p11-label">Number</label>
          <input className="p11-input" type="number" min={1} max={99} value={player.number}
            onChange={e => onUpdate("number", Math.min(99, Math.max(1, +e.target.value || 1)))} />
        </div>
        <div style={{ flex:1 }}>
          <label className="p11-label">Rating</label>
          <input className="p11-input" type="number" min={1} max={10} value={player.rating || ""}
            placeholder="\u2014"
            onChange={e => onUpdate("rating", Math.min(10, Math.max(1, +e.target.value || 0)))} />
        </div>
      </div>
      <button onClick={onCaptain} className={`p11-captain-btn ${isCaptain ? "active" : ""}`}>
        {isCaptain ? "\u2605 CAPTAIN" : "Set as Captain"}
      </button>
    </div>
  );
}

/* ─── MAIN APP ──────────────────────────────────────────────────────────── */
export default function Chosen11() {
  const [formation, setFormation] = useState("4-3-3");
  const [players, setPlayers] = useState(() => buildPlayers("4-3-3"));
  const [bench, setBench] = useState(() => buildBench());
  const [kit, setKit] = useState({ primary:"#D32F2F", secondary:"#FFFFFF", text:"#fff", pattern:"solid" });
  const [gkKit, setGkKit] = useState({ primary:"#FFB300", secondary:"#1a1a1a", text:"#1a1a1a", pattern:"solid" });
  const [captainId, setCaptainId] = useState("p0");
  const [selectedId, setSelectedId] = useState(null);
  const [dragging, setDragging] = useState(null);
  const [homeTeam, setHomeTeam] = useState("HOME TEAM");
  const [awayTeam, setAwayTeam] = useState("AWAY TEAM");
  const [tab, setTab] = useState("squad");
  const [kitTab, setKitTab] = useState("outfield");
  const pitchRef = useRef(null);
  const captureRef = useRef(null);
  const pitchOnlyRef = useRef(null);
  const dragOffset = useRef({ x:0, y:0 });
  const [pitchFlipped, setPitchFlipped] = useState(false);
  const [is3D, setIs3D] = useState(false);
  const [pitchPattern, setPitchPattern] = useState(PITCH_PATTERNS[0]);
  const [copied, setCopied] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [textSize, setTextSize] = useState("small");

  const activeKit = kitTab === "outfield" ? kit : gkKit;
  const setActiveKit = kitTab === "outfield" ? setKit : setGkKit;

  function buildPlayers(f) {
    return FORMATIONS[f].map(([pos, x, y], i) => ({
      id: `p${i}`, pos, x, y, name:"", number: i+1, rating: 0,
    }));
  }
  function buildBench() {
    return BENCH_POSITIONS.map((pos, i) => ({
      id: `b${i}`, pos, name:"", number: i+12, rating: 0,
    }));
  }

  const changeFormation = (f) => {
    setFormation(f);
    setPlayers(prev => {
      const base = FORMATIONS[f];
      return base.map(([pos, x, y], i) => ({
        id: `p${i}`, pos, x, y,
        name: prev[i]?.name || "",
        number: prev[i]?.number ?? i+1,
        rating: prev[i]?.rating || 0,
      }));
    });
    setSelectedId(null);
  };

  const updatePlayer = (id, field, val, isBench = false) => {
    if (isBench) setBench(prev => prev.map(p => p.id === id ? {...p, [field]: val} : p));
    else setPlayers(prev => prev.map(p => p.id === id ? {...p, [field]: val} : p));
  };

  const selected = players.find(p => p.id === selectedId);
  const selectedBench = bench.find(p => p.id === selectedId);

  const startDrag = useCallback((e, id, px, py) => {
    const pitch = pitchRef.current;
    const rect = pitch.getBoundingClientRect();
    const player = players.find(p => p.id === id);
    const ox = (player.x / 100) * rect.width;
    const oy = (player.y / 100) * rect.height;
    dragOffset.current = { x: px - rect.left - ox, y: py - rect.top - oy };
    setDragging(id);
    setSelectedId(id);
  }, [players]);

  const onMouseDown = (e, id) => { e.preventDefault(); startDrag(e, id, e.clientX, e.clientY); };
  const onTouchStart = (e, id) => { const t = e.touches[0]; startDrag(e, id, t.clientX, t.clientY); };

  const moveDrag = useCallback((cx, cy) => {
    if (!dragging) return;
    const pitch = pitchRef.current;
    const rect = pitch.getBoundingClientRect();
    const rx = cx - rect.left - dragOffset.current.x;
    const ry = cy - rect.top - dragOffset.current.y;
    const x = Math.min(94, Math.max(6, (rx / rect.width) * 100));
    const y = Math.min(94, Math.max(6, (ry / rect.height) * 100));
    setPlayers(prev => prev.map(p => p.id === dragging ? {...p, x, y} : p));
  }, [dragging]);

  useEffect(() => {
    const mm = e => moveDrag(e.clientX, e.clientY);
    const tm = e => { e.preventDefault(); moveDrag(e.touches[0].clientX, e.touches[0].clientY); };
    const up = () => setDragging(null);
    window.addEventListener("mousemove", mm);
    window.addEventListener("mouseup", up);
    window.addEventListener("touchmove", tm, { passive: false });
    window.addEventListener("touchend", up);
    return () => { window.removeEventListener("mousemove", mm); window.removeEventListener("mouseup", up); window.removeEventListener("touchmove", tm); window.removeEventListener("touchend", up); };
  }, [moveDrag]);

  const handleCopy = () => {
    navigator.clipboard?.writeText(window.location.href).catch(()=>{});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveImage = () => setShowSaveModal(true);

  const doSaveImage = async (withSubs) => {
    setShowSaveModal(false);
    try {
      const node = withSubs ? captureRef.current : pitchOnlyRef.current;
      if (!node) return;
      const dataUrl = await toPng(node, { pixelRatio: 2, backgroundColor: "#07090d" });
      const link = document.createElement("a");
      link.download = "pick11-lineup.png";
      link.href = dataUrl;
      link.click();
    } catch (e) {
      window.print();
    }
  };

  const dismissSelected = (e) => {
    if (e.target === e.currentTarget) setSelectedId(null);
  };

  const updateKitColor = (field, value) => {
    setActiveKit(prev => ({
      ...prev,
      [field]: value,
      ...(field === "primary" ? { text: contrastText(value) } : {}),
    }));
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap');

        *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }
        html { -webkit-font-smoothing:antialiased; -moz-osx-font-smoothing:grayscale; }
        body { background:#07090d; font-family:'Inter',system-ui,-apple-system,sans-serif; color:#e2e8f0; }

        .p11-root {
          min-height:100vh;
          background:#07090d;
          display:flex;
          flex-direction:column;
        }

        .p11-header {
          background:rgba(10,14,22,0.85);
          backdrop-filter:blur(20px) saturate(1.4);
          -webkit-backdrop-filter:blur(20px) saturate(1.4);
          border-bottom:1px solid rgba(255,255,255,0.05);
          padding:0 24px;
          height:56px;
          display:flex;
          align-items:center;
          justify-content:space-between;
          gap:20px;
          flex-shrink:0;
          position:sticky;
          top:0;
          z-index:300;
        }
        .p11-logo {
          font-weight:800; font-size:15px; letter-spacing:3px; color:#fff;
          text-transform:uppercase; white-space:nowrap;
          display:flex; align-items:center; gap:10px;
        }
        .p11-logo-icon {
          width:28px; height:28px; border-radius:7px;
          background:linear-gradient(135deg,#6366f1,#8b5cf6);
          display:flex; align-items:center; justify-content:center; font-size:13px;
          box-shadow:0 2px 12px rgba(99,102,241,0.35);
        }
        .p11-match {
          display:flex; align-items:center; gap:12px; flex:1; justify-content:center;
        }
        .p11-team-inp {
          background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.06);
          border-radius:6px; color:#fff; font-family:'Inter',sans-serif; font-weight:700;
          font-size:12px; letter-spacing:2px; text-align:center; text-transform:uppercase;
          width:140px; outline:none; padding:6px 10px; transition:all 0.2s;
        }
        .p11-team-inp:focus {
          border-color:rgba(99,102,241,0.5); background:rgba(99,102,241,0.06);
          box-shadow:0 0 0 3px rgba(99,102,241,0.1);
        }
        .p11-vs { color:rgba(255,255,255,0.2); font-size:10px; font-weight:800; letter-spacing:3px; }
        .p11-header-actions { display:flex; gap:8px; align-items:center; }
        .p11-btn {
          height:34px; padding:0 16px; border-radius:7px; border:none;
          font-family:'Inter',sans-serif; font-weight:700; font-size:11px; letter-spacing:1px;
          cursor:pointer; transition:all 0.15s; white-space:nowrap;
          display:flex; align-items:center; gap:6px; text-transform:uppercase;
        }
        .p11-btn-ghost {
          background:rgba(255,255,255,0.05); color:rgba(255,255,255,0.55);
          border:1px solid rgba(255,255,255,0.07);
        }
        .p11-btn-ghost:hover { background:rgba(255,255,255,0.09); color:#fff; border-color:rgba(255,255,255,0.12); }
        .p11-btn-primary {
          background:linear-gradient(135deg,#6366f1,#8b5cf6); color:#fff;
          box-shadow:0 2px 12px rgba(99,102,241,0.3);
        }
        .p11-btn-primary:hover { box-shadow:0 4px 20px rgba(99,102,241,0.45); transform:translateY(-1px); }
        .p11-btn-copied { background:#10b981; color:#fff; box-shadow:0 2px 12px rgba(16,185,129,0.3); }

        .p11-body { display:flex; flex:1; overflow:hidden; }

        .p11-sidebar {
          width:280px; flex-shrink:0;
          background:rgba(10,14,22,0.6); backdrop-filter:blur(12px);
          border-right:1px solid rgba(255,255,255,0.04);
          display:flex; flex-direction:column; overflow-y:auto;
        }
        .p11-sidebar::-webkit-scrollbar { width:3px; }
        .p11-sidebar::-webkit-scrollbar-track { background:transparent; }
        .p11-sidebar::-webkit-scrollbar-thumb { background:rgba(255,255,255,0.08); border-radius:3px; }

        .p11-tabs {
          display:flex; border-bottom:1px solid rgba(255,255,255,0.05); padding:0 4px;
        }
        .p11-tab {
          flex:1; padding:14px 0; background:none; border:none;
          color:rgba(255,255,255,0.3); font-family:'Inter',sans-serif;
          font-size:11px; font-weight:700; letter-spacing:1.5px; text-transform:uppercase;
          cursor:pointer; transition:all 0.2s; border-bottom:2px solid transparent;
        }
        .p11-tab.active { color:#a78bfa; border-bottom-color:#8b5cf6; }
        .p11-tab:hover:not(.active) { color:rgba(255,255,255,0.55); }

        .p11-section { padding:18px 16px; }
        .p11-section + .p11-section { border-top:1px solid rgba(255,255,255,0.04); }
        .p11-section-label {
          font-size:9px; font-weight:800; letter-spacing:2.5px; text-transform:uppercase;
          color:rgba(255,255,255,0.2); margin-bottom:12px;
        }

        .p11-f-grid { display:grid; grid-template-columns:repeat(2,1fr); gap:5px; }
        .p11-f-btn {
          background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.06);
          border-radius:6px; color:rgba(255,255,255,0.45); font-family:'Inter',sans-serif;
          font-weight:700; font-size:12px; padding:9px 4px; cursor:pointer;
          transition:all 0.15s; letter-spacing:0.5px;
        }
        .p11-f-btn:hover { background:rgba(139,92,246,0.06); color:#a78bfa; border-color:rgba(139,92,246,0.25); }
        .p11-f-btn.active {
          background:rgba(139,92,246,0.1); color:#a78bfa;
          border-color:rgba(139,92,246,0.4); box-shadow:0 0 12px rgba(139,92,246,0.1);
        }

        .p11-roster { display:flex; flex-direction:column; gap:2px; }
        .p11-roster-row {
          display:flex; align-items:center; gap:7px; padding:7px 10px; border-radius:7px;
          border:1px solid transparent; transition:all 0.15s; cursor:pointer;
        }
        .p11-roster-row:hover { background:rgba(255,255,255,0.03); }
        .p11-roster-row.sel { background:rgba(139,92,246,0.06); border-color:rgba(139,92,246,0.2); }
        .p11-pos-chip {
          font-size:9px; font-weight:800; color:#8b5cf6; letter-spacing:0.5px;
          width:30px; text-align:center; flex-shrink:0;
          background:rgba(139,92,246,0.08); padding:2px 0; border-radius:4px;
        }
        .p11-num-inp {
          width:22px; background:transparent; border:none;
          color:rgba(255,255,255,0.25); font-family:'Inter',sans-serif;
          font-size:11px; font-weight:700; text-align:center; outline:none; flex-shrink:0;
        }
        .p11-name-inp {
          flex:1; background:transparent; border:none; border-bottom:1px solid transparent;
          color:rgba(255,255,255,0.85); font-family:'Inter',sans-serif;
          font-size:12px; font-weight:500; outline:none; padding:2px 0; min-width:0; transition:all 0.15s;
        }
        .p11-name-inp:focus { border-bottom-color:rgba(139,92,246,0.4); }
        .p11-name-inp::placeholder { color:rgba(255,255,255,0.12); font-size:11px; }
        .p11-rating-chip {
          width:22px; height:22px; border-radius:5px;
          display:flex; align-items:center; justify-content:center;
          font-size:9px; font-weight:800; flex-shrink:0;
        }

        /* ─ Kit Tab ─ */
        .p11-kit-toggle {
          display:flex; gap:4px; padding:2px;
          background:rgba(255,255,255,0.03); border-radius:8px;
          border:1px solid rgba(255,255,255,0.05);
        }
        .p11-kit-toggle-btn {
          flex:1; padding:8px 0; border:none; border-radius:6px;
          font-family:'Inter',sans-serif; font-size:10px; font-weight:700;
          letter-spacing:1px; text-transform:uppercase; cursor:pointer;
          transition:all 0.15s; background:transparent; color:rgba(255,255,255,0.3);
        }
        .p11-kit-toggle-btn.active {
          background:rgba(139,92,246,0.15); color:#a78bfa;
          box-shadow:0 1px 6px rgba(139,92,246,0.1);
        }
        .p11-kit-toggle-btn:hover:not(.active) { color:rgba(255,255,255,0.5); }

        .p11-pattern-grid {
          display:grid; grid-template-columns:repeat(3,1fr); gap:6px;
        }
        .p11-pattern-btn {
          display:flex; flex-direction:column; align-items:center; gap:5px;
          padding:10px 4px 8px; border-radius:8px; cursor:pointer;
          border:1.5px solid rgba(255,255,255,0.05);
          background:rgba(255,255,255,0.02); transition:all 0.15s;
        }
        .p11-pattern-btn:hover {
          background:rgba(255,255,255,0.05); border-color:rgba(255,255,255,0.1);
        }
        .p11-pattern-btn.active {
          background:rgba(139,92,246,0.08); border-color:rgba(139,92,246,0.4);
          box-shadow:0 0 10px rgba(139,92,246,0.08);
        }
        .p11-pattern-label {
          font-size:8px; font-weight:700; color:rgba(255,255,255,0.35);
          letter-spacing:0.5px; text-transform:uppercase;
        }
        .p11-pattern-btn.active .p11-pattern-label { color:#a78bfa; }

        .p11-color-row {
          display:flex; align-items:center; gap:10px;
        }
        .p11-color-picker-wrap {
          position:relative; width:32px; height:32px; border-radius:7px;
          overflow:hidden; border:2px solid rgba(255,255,255,0.1);
          flex-shrink:0; cursor:pointer;
          transition:border-color 0.15s;
        }
        .p11-color-picker-wrap:hover { border-color:rgba(255,255,255,0.25); }
        .p11-color-picker {
          position:absolute; inset:-4px; width:calc(100% + 8px); height:calc(100% + 8px);
          border:none; cursor:pointer; background:none;
        }
        .p11-color-hex {
          flex:1; background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.06);
          border-radius:6px; color:rgba(255,255,255,0.7); font-family:'Inter',monospace;
          font-size:11px; font-weight:600; padding:7px 10px; outline:none;
          text-transform:uppercase; letter-spacing:0.5px; transition:all 0.15s;
        }
        .p11-color-hex:focus {
          border-color:rgba(139,92,246,0.4); background:rgba(139,92,246,0.05);
        }

        .p11-swatches {
          display:flex; flex-wrap:wrap; gap:4px;
        }
        .p11-swatch {
          width:22px; height:22px; border-radius:5px; cursor:pointer;
          border:2px solid transparent; transition:all 0.12s;
          box-shadow:inset 0 0 0 1px rgba(255,255,255,0.08);
        }
        .p11-swatch:hover { transform:scale(1.15); border-color:rgba(255,255,255,0.3); }
        .p11-swatch.active { border-color:#a78bfa; box-shadow:0 0 8px rgba(139,92,246,0.3); }

        .p11-kit-preview {
          display:flex; justify-content:center; padding:16px 0 8px;
        }

        .p11-main {
          flex:1; display:flex; flex-direction:column; align-items:center;
          padding:24px 20px 32px; overflow-y:auto; gap:18px;
          background: radial-gradient(ellipse at 50% 0%, rgba(99,102,241,0.04) 0%, transparent 60%), #07090d;
        }

        .p11-formation-bar {
          display:flex; align-items:center; gap:12px;
          background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.05);
          border-radius:10px; padding:10px 20px; width:100%; max-width:500px;
          justify-content:center; backdrop-filter:blur(8px);
        }
        .p11-formation-title {
          font-size:24px; font-weight:800; color:#fff; letter-spacing:3px;
          background:linear-gradient(135deg,#fff,rgba(255,255,255,0.7));
          -webkit-background-clip:text; -webkit-text-fill-color:transparent;
        }
        .p11-formation-sub {
          font-size:9px; font-weight:700; color:rgba(255,255,255,0.2);
          letter-spacing:2px; text-transform:uppercase;
        }
        .p11-flip-btn {
          background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.07);
          border-radius:6px; color:rgba(255,255,255,0.35); font-size:15px;
          padding:5px 10px; cursor:pointer; transition:all 0.15s; margin-left:8px;
        }
        .p11-flip-btn:hover { background:rgba(255,255,255,0.1); color:#fff; }

        .p11-pitch-wrap {
          width:100%; max-width:500px; position:relative;
          transition:perspective 0.5s, transform 0.5s;
        }
        .p11-pitch-wrap.is3d {
          perspective:900px;
          perspective-origin:50% 30%;
        }
        .p11-pitch {
          width:100%; aspect-ratio:0.67; border-radius:12px; position:relative; overflow:hidden;
          background:linear-gradient(180deg,#1a5c2e 0%,#1f6b35 30%,#1a5c2e 60%,#1f6b35 100%);
          box-shadow: 0 0 0 1px rgba(255,255,255,0.06), 0 4px 16px rgba(0,0,0,0.4),
            0 20px 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.04);
          user-select:none;
          transition:transform 0.5s ease, box-shadow 0.5s ease;
          transform-style:preserve-3d;
        }
        .p11-pitch-wrap.is3d .p11-pitch {
          transform:rotateX(35deg) scale(0.92);
          border-radius:6px;
          overflow:visible;
          box-shadow: 0 30px 60px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.06),
            inset 0 1px 0 rgba(255,255,255,0.06);
        }
        .p11-pitch-wrap.is3d .p11-token {
          transform-style:preserve-3d;
          transition:transform 0.4s ease, filter 0.15s;
        }
        .p11-token--3d {
          transform-origin:50% 100%;
        }
        .p11-token--3d::after {
          content:'';
          position:absolute;
          bottom:-4px; left:50%;
          transform:translateX(-50%) rotateX(90deg);
          width:32px; height:12px;
          background:radial-gradient(ellipse, rgba(0,0,0,0.45) 0%, transparent 70%);
          border-radius:50%;
          pointer-events:none;
        }
        .p11-3d-btn {
          background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.07);
          border-radius:6px; color:rgba(255,255,255,0.35); font-size:10px; font-weight:800;
          font-family:'Inter',sans-serif; letter-spacing:1px;
          padding:5px 10px; cursor:pointer; transition:all 0.15s; margin-left:4px;
        }
        .p11-3d-btn:hover { background:rgba(255,255,255,0.1); color:#fff; }
        .p11-3d-btn.active {
          background:rgba(139,92,246,0.15); color:#a78bfa;
          border-color:rgba(139,92,246,0.4);
        }
        .p11-stripes {
          position:absolute; inset:0;
          background:repeating-linear-gradient(180deg,transparent 0,transparent 48px,rgba(255,255,255,0.018) 48px,rgba(255,255,255,0.018) 96px);
          pointer-events:none;
        }
        .p11-pitch-svg { position:absolute; inset:0; width:100%; height:100%; pointer-events:none; }

        .p11-token {
          display:flex; flex-direction:column; align-items:center; gap:2px;
          cursor:grab; user-select:none; transition:filter 0.15s, transform 0.1s;
        }
        .p11-token--drag { cursor:grabbing; filter:drop-shadow(0 10px 25px rgba(0,0,0,0.6)); }
        .p11-token--sel { filter:drop-shadow(0 4px 16px rgba(139,92,246,0.5)); }
        .p11-token--drag.p11-token--sel { filter:drop-shadow(0 10px 25px rgba(0,0,0,0.6)); }

        .p11-token-name {
          background:rgba(0,0,0,0.7); backdrop-filter:blur(6px);
          color:rgba(255,255,255,0.9); font-size:9px; font-weight:700; letter-spacing:0.5px;
          padding:2px 8px; border-radius:4px; white-space:nowrap;
          border:1px solid rgba(255,255,255,0.06);
        }

        /* ─ Text size: medium ─ */
        .p11-ts-medium .p11-token-name {
          font-size:11px; padding:3px 9px;
        }
        .p11-ts-medium .p11-bench-name {
          font-size:9.5px;
        }
        .p11-ts-medium .p11-captain-badge {
          font-size:8px; width:16px; height:16px;
        }
        .p11-ts-medium .p11-rating-badge {
          font-size:8.5px; padding:1.5px 5px;
        }

        /* ─ Text size: large ─ */
        .p11-ts-large .p11-token-name {
          font-size:13px; padding:3px 10px; border-radius:5px;
        }
        .p11-ts-large .p11-bench-name {
          font-size:11px;
        }
        .p11-ts-large .p11-captain-badge {
          font-size:9px; width:18px; height:18px;
        }
        .p11-ts-large .p11-rating-badge {
          font-size:9.5px; padding:2px 5px;
        }
        .p11-token--sel .p11-token-name {
          background:rgba(139,92,246,0.9); color:#fff; border-color:rgba(139,92,246,0.6);
        }
        .p11-captain-badge {
          position:absolute; top:-3px; right:-3px;
          background:linear-gradient(135deg,#fbbf24,#f59e0b); color:#000;
          font-size:7px; font-weight:900; width:14px; height:14px; border-radius:50%;
          display:flex; align-items:center; justify-content:center;
          box-shadow:0 2px 6px rgba(0,0,0,0.3); border:1.5px solid rgba(0,0,0,0.15);
        }
        .p11-rating-badge {
          position:absolute; bottom:-3px; right:-3px; color:#fff; font-size:7.5px; font-weight:800;
          padding:1px 4px; border-radius:3px; box-shadow:0 2px 6px rgba(0,0,0,0.3);
          border:1px solid rgba(0,0,0,0.15);
        }

        .p11-edit-card {
          position:absolute; top:10px; right:10px; z-index:200;
          background:rgba(15,18,28,0.92); backdrop-filter:blur(24px) saturate(1.3);
          border:1px solid rgba(255,255,255,0.08); border-radius:14px; padding:18px; width:210px;
          box-shadow:0 12px 48px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.04);
        }
        .p11-edit-header { display:flex; justify-content:space-between; align-items:center; margin-bottom:14px; }
        .p11-edit-pos {
          font-size:10px; font-weight:800; letter-spacing:2px; color:#8b5cf6; text-transform:uppercase;
          background:rgba(139,92,246,0.1); padding:3px 8px; border-radius:4px;
        }
        .p11-edit-close {
          background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.08);
          border-radius:5px; cursor:pointer; color:rgba(255,255,255,0.35);
          font-size:12px; width:24px; height:24px;
          display:flex; align-items:center; justify-content:center; transition:all 0.15s;
        }
        .p11-edit-close:hover { background:rgba(255,255,255,0.1); color:#fff; }

        .p11-label {
          display:block; font-size:9px; font-weight:700; color:rgba(255,255,255,0.25);
          letter-spacing:1.5px; text-transform:uppercase; margin-bottom:4px;
        }
        .p11-input {
          width:100%; border:1px solid rgba(255,255,255,0.08); border-radius:7px;
          padding:8px 10px; font-size:13px; font-family:'Inter',sans-serif; font-weight:600;
          outline:none; background:rgba(255,255,255,0.04); box-sizing:border-box;
          color:#e2e8f0; transition:all 0.15s;
        }
        .p11-input:focus {
          border-color:rgba(139,92,246,0.4); background:rgba(139,92,246,0.05);
          box-shadow:0 0 0 3px rgba(139,92,246,0.08);
        }
        .p11-input::placeholder { color:rgba(255,255,255,0.15); }

        .p11-captain-btn {
          margin-top:14px; width:100%; padding:8px 0;
          background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.08);
          border-radius:7px; font-size:10px; font-weight:700; font-family:'Inter',sans-serif;
          letter-spacing:1.5px; cursor:pointer; color:rgba(255,255,255,0.4);
          transition:all 0.15s; text-transform:uppercase;
        }
        .p11-captain-btn:hover { background:rgba(255,255,255,0.07); color:rgba(255,255,255,0.6); }
        .p11-captain-btn.active {
          background:linear-gradient(135deg,rgba(251,191,36,0.15),rgba(245,158,11,0.1));
          border-color:rgba(251,191,36,0.35); color:#fbbf24;
        }

        .p11-bench-wrap { width:100%; max-width:500px; }
        .p11-bench-label {
          font-size:9px; font-weight:800; letter-spacing:2.5px;
          color:rgba(255,255,255,0.18); text-transform:uppercase; margin-bottom:10px;
        }
        .p11-bench {
          display:flex; gap:6px; justify-content:space-between;
          background:rgba(255,255,255,0.02); border:1px solid rgba(255,255,255,0.04);
          border-radius:10px; padding:14px 12px; backdrop-filter:blur(8px);
        }
        .p11-bench-slot {
          display:flex; flex-direction:column; align-items:center; gap:4px;
          cursor:pointer; flex:1; padding:6px 2px; border-radius:8px;
          border:1px solid transparent; transition:all 0.15s;
        }
        .p11-bench-slot:hover { background:rgba(255,255,255,0.03); }
        .p11-bench-slot.sel { background:rgba(139,92,246,0.06); border-color:rgba(139,92,246,0.2); }
        .p11-bench-name {
          font-size:8px; font-weight:700; color:rgba(255,255,255,0.35);
          white-space:nowrap; text-align:center; letter-spacing:0.3px;
        }

        .p11-bench-edit {
          margin-top:10px; background:rgba(255,255,255,0.02);
          border:1px solid rgba(139,92,246,0.15); border-radius:10px; padding:12px 16px;
          display:flex; gap:10px; align-items:center; backdrop-filter:blur(8px);
        }
        .p11-bench-edit-pos {
          font-size:9px; font-weight:800; color:#8b5cf6; letter-spacing:1px;
          background:rgba(139,92,246,0.1); padding:3px 6px; border-radius:4px;
        }
        .p11-bench-edit-input {
          flex:1; background:transparent; border:none;
          border-bottom:1px solid rgba(255,255,255,0.08); border-radius:0;
          color:rgba(255,255,255,0.8); font-size:12px; font-family:'Inter',sans-serif;
          font-weight:500; outline:none; padding:4px 0; box-sizing:border-box; transition:border-color 0.15s;
        }
        .p11-bench-edit-input:focus { border-bottom-color:rgba(139,92,246,0.4); }
        .p11-bench-edit-input::placeholder { color:rgba(255,255,255,0.15); }
        .p11-bench-edit-num {
          width:38px; background:transparent; border:none;
          border-bottom:1px solid rgba(255,255,255,0.08); border-radius:0;
          color:rgba(255,255,255,0.4); text-align:center; font-size:12px;
          font-family:'Inter',sans-serif; font-weight:600; outline:none; padding:4px 0; box-sizing:border-box;
        }
        .p11-bench-edit-close {
          background:none; border:none; color:rgba(255,255,255,0.2); cursor:pointer;
          font-size:14px; transition:color 0.15s; padding:4px;
        }
        .p11-bench-edit-close:hover { color:rgba(255,255,255,0.5); }

        .p11-textsize-row {
          display:flex; gap:6px;
        }
        .p11-textsize-btn {
          flex:1; display:flex; flex-direction:column; align-items:center; gap:5px;
          padding:10px 6px 8px; border-radius:8px; cursor:pointer;
          border:1.5px solid rgba(255,255,255,0.05);
          background:rgba(255,255,255,0.02); transition:all 0.15s;
          color:rgba(255,255,255,0.5); font-family:inherit;
          font-size:10px; font-weight:600;
        }
        .p11-textsize-btn:hover {
          background:rgba(255,255,255,0.05); border-color:rgba(255,255,255,0.1);
        }
        .p11-textsize-btn.active {
          background:rgba(139,92,246,0.08); border-color:rgba(139,92,246,0.4);
          color:#a78bfa;
          box-shadow:0 0 10px rgba(139,92,246,0.08);
        }
        .p11-ts-preview {
          font-family:'Inter',sans-serif; font-weight:700; color:rgba(255,255,255,0.7);
        }
        .p11-ts-preview--small { font-size:12px; }
        .p11-ts-preview--medium { font-size:16px; }
        .p11-ts-preview--large { font-size:20px; }
        .p11-textsize-btn.active .p11-ts-preview { color:#fff; }

        .p11-save-overlay {
          position:fixed; inset:0; z-index:9999;
          background:rgba(0,0,0,0.65); backdrop-filter:blur(6px);
          display:flex; align-items:center; justify-content:center;
          animation:p11FadeIn 0.18s ease;
        }
        @keyframes p11FadeIn { from { opacity:0; } to { opacity:1; } }
        .p11-save-modal {
          background:linear-gradient(145deg,#161a26,#0e1118);
          border:1px solid rgba(255,255,255,0.08);
          border-radius:16px; padding:28px 32px 24px;
          min-width:320px; max-width:380px; text-align:center;
          box-shadow:0 24px 64px rgba(0,0,0,0.5),0 0 0 1px rgba(139,92,246,0.12);
        }
        .p11-save-modal h3 {
          margin:0 0 6px; color:#fff; font-size:16px; font-weight:700;
          letter-spacing:0.3px;
        }
        .p11-save-modal p {
          margin:0 0 22px; color:rgba(255,255,255,0.45); font-size:12px;
        }
        .p11-save-options {
          display:flex; flex-direction:column; gap:10px;
        }
        .p11-save-opt-btn {
          display:flex; align-items:center; gap:12px;
          padding:14px 16px; border-radius:10px; cursor:pointer;
          border:1.5px solid rgba(255,255,255,0.06);
          background:rgba(255,255,255,0.03);
          color:#fff; font-size:13px; font-weight:600;
          font-family:inherit; transition:all 0.15s; text-align:left;
        }
        .p11-save-opt-btn:hover {
          background:rgba(139,92,246,0.1); border-color:rgba(139,92,246,0.35);
          transform:translateY(-1px);
        }
        .p11-save-opt-btn .save-icon {
          font-size:22px; width:36px; text-align:center; flex-shrink:0;
        }
        .p11-save-opt-btn .save-label {
          display:flex; flex-direction:column; gap:2px;
        }
        .p11-save-opt-btn .save-sub {
          font-size:10.5px; font-weight:400; color:rgba(255,255,255,0.35);
        }
        .p11-save-cancel {
          margin-top:14px; background:none; border:none; cursor:pointer;
          color:rgba(255,255,255,0.3); font-size:11.5px; font-family:inherit;
          font-weight:500; transition:color 0.15s; padding:6px 12px;
        }
        .p11-save-cancel:hover { color:rgba(255,255,255,0.55); }

        .p11-pitch-pattern-grid {
          display:grid; grid-template-columns:repeat(2,1fr); gap:6px;
        }
        .p11-pitch-pat-btn {
          display:flex; flex-direction:column; align-items:center; gap:6px;
          padding:8px 6px 6px; border-radius:8px; cursor:pointer;
          border:1.5px solid rgba(255,255,255,0.05);
          background:rgba(255,255,255,0.02); transition:all 0.15s;
        }
        .p11-pitch-pat-btn:hover {
          background:rgba(255,255,255,0.05); border-color:rgba(255,255,255,0.1);
        }
        .p11-pitch-pat-btn.active {
          background:rgba(139,92,246,0.08); border-color:rgba(139,92,246,0.4);
          box-shadow:0 0 10px rgba(139,92,246,0.08);
        }
        .p11-pitch-pat-swatch {
          width:100%; aspect-ratio:0.7; border-radius:5px; overflow:hidden;
          border:1px solid rgba(255,255,255,0.06);
        }
        .p11-pitch-pat-name {
          font-size:9px; font-weight:700; color:rgba(255,255,255,0.35);
          letter-spacing:0.5px; text-transform:uppercase;
        }
        .p11-pitch-pat-btn.active .p11-pitch-pat-name { color:#a78bfa; }

        @keyframes p11FadeIn {
          from { opacity:0; transform:translateY(6px); }
          to { opacity:1; transform:translateY(0); }
        }
        .p11-root { animation:p11FadeIn 0.3s ease; }
      `}</style>

      <div className="p11-root">
        <header className="p11-header">
          <div className="p11-logo">
            <div className="p11-logo-icon">{"\u26BD"}</div>
            PICK 11
          </div>

          <div className="p11-match">
            <input className="p11-team-inp" value={homeTeam}
              onChange={e => setHomeTeam(e.target.value)} maxLength={16} />
            <span className="p11-vs">VS</span>
            <input className="p11-team-inp" value={awayTeam}
              onChange={e => setAwayTeam(e.target.value)} maxLength={16} />
          </div>

          <div className="p11-header-actions">
            <button className={`p11-btn ${copied ? "p11-btn-copied" : "p11-btn-ghost"}`} onClick={handleCopy}>
              {copied ? "\u2713 COPIED" : "\u2398 SHARE"}
            </button>
            <button className="p11-btn p11-btn-primary" onClick={handleSaveImage}>
              {"\uD83D\uDCF7"} SAVE IMAGE
            </button>
          </div>
        </header>

        <div className="p11-body">
          <aside className="p11-sidebar">
            <div className="p11-tabs">
              {["squad","kit","pitch"].map(t => (
                <button key={t} className={`p11-tab ${tab===t?"active":""}`} onClick={() => setTab(t)}>
                  {t === "squad" ? "\u26BD Squad" : t === "kit" ? "\uD83D\uDC55 Kit" : "\u26F3 Pitch"}
                </button>
              ))}
            </div>

            {tab === "squad" && (
              <>
                <div className="p11-section">
                  <div className="p11-section-label">Formation</div>
                  <div className="p11-f-grid">
                    {Object.keys(FORMATIONS).map(f => (
                      <button key={f} className={`p11-f-btn ${formation===f?"active":""}`}
                        onClick={() => changeFormation(f)}>{f}</button>
                    ))}
                  </div>
                </div>

                <div className="p11-section" style={{ flex:1 }}>
                  <div className="p11-section-label">Starting XI</div>
                  <div className="p11-roster">
                    {players.map(p => (
                      <div key={p.id}
                        className={`p11-roster-row ${selectedId===p.id?"sel":""}`}
                        onClick={() => setSelectedId(p.id)}>
                        <span className="p11-pos-chip">{p.pos}</span>
                        <input className="p11-num-inp" type="number" value={p.number} min={1} max={99}
                          onChange={e => updatePlayer(p.id,"number",Math.min(99,Math.max(1,+e.target.value||1)))}
                          onClick={e => e.stopPropagation()} />
                        <input className="p11-name-inp" value={p.name} placeholder="Name" maxLength={14}
                          onChange={e => updatePlayer(p.id,"name",e.target.value)}
                          onClick={e => e.stopPropagation()} />
                        {p.rating > 0 && (
                          <div className="p11-rating-chip"
                            style={{ background: RATING_COLOR(p.rating)+"18", color: RATING_COLOR(p.rating) }}>
                            {p.rating}
                          </div>
                        )}
                        {captainId === p.id && (
                          <span style={{ fontSize:9, color:"#fbbf24", fontWeight:800 }}>C</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {tab === "kit" && (
              <>
                {/* Outfield / Goalkeeper toggle */}
                <div className="p11-section">
                  <div className="p11-kit-toggle">
                    <button className={`p11-kit-toggle-btn ${kitTab==="outfield"?"active":""}`}
                      onClick={() => setKitTab("outfield")}>Outfield</button>
                    <button className={`p11-kit-toggle-btn ${kitTab==="goalkeeper"?"active":""}`}
                      onClick={() => setKitTab("goalkeeper")}>Goalkeeper</button>
                  </div>
                </div>

                {/* Live preview */}
                <div className="p11-kit-preview">
                  <Shirt kit={activeKit} number={10} size={72} uid="preview" />
                </div>

                {/* Pattern selector */}
                <div className="p11-section">
                  <div className="p11-section-label">Jersey Pattern</div>
                  <div className="p11-pattern-grid">
                    {KIT_PATTERNS.map(pat => (
                      <div key={pat.id}
                        className={`p11-pattern-btn ${activeKit.pattern===pat.id?"active":""}`}
                        onClick={() => setActiveKit(prev => ({...prev, pattern:pat.id}))}>
                        <Shirt
                          kit={{...activeKit, pattern:pat.id}}
                          number="" size={30}
                          uid={`pv-${kitTab}-${pat.id}`}
                        />
                        <span className="p11-pattern-label">{pat.name}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Primary color */}
                <div className="p11-section">
                  <div className="p11-section-label">Primary Color</div>
                  <div className="p11-color-row">
                    <div className="p11-color-picker-wrap" style={{ background:activeKit.primary }}>
                      <input type="color" className="p11-color-picker" value={activeKit.primary}
                        onChange={e => updateKitColor("primary", e.target.value)} />
                    </div>
                    <input className="p11-color-hex" value={activeKit.primary}
                      onChange={e => {
                        const v = e.target.value;
                        if (/^#[0-9a-fA-F]{6}$/.test(v)) updateKitColor("primary", v);
                        else setActiveKit(prev => ({...prev, primary:v}));
                      }}
                      maxLength={7} />
                  </div>
                  <div className="p11-swatches" style={{ marginTop:8 }}>
                    {COLOR_SWATCHES.map(c => (
                      <div key={c} className={`p11-swatch ${activeKit.primary===c?"active":""}`}
                        style={{ background:c }}
                        onClick={() => updateKitColor("primary", c)} />
                    ))}
                  </div>
                </div>

                {/* Secondary color */}
                <div className="p11-section">
                  <div className="p11-section-label">Secondary Color</div>
                  <div className="p11-color-row">
                    <div className="p11-color-picker-wrap" style={{ background:activeKit.secondary }}>
                      <input type="color" className="p11-color-picker" value={activeKit.secondary}
                        onChange={e => setActiveKit(prev => ({...prev, secondary:e.target.value}))} />
                    </div>
                    <input className="p11-color-hex" value={activeKit.secondary}
                      onChange={e => {
                        const v = e.target.value;
                        if (/^#[0-9a-fA-F]{6}$/.test(v)) setActiveKit(prev => ({...prev, secondary:v}));
                        else setActiveKit(prev => ({...prev, secondary:v}));
                      }}
                      maxLength={7} />
                  </div>
                  <div className="p11-swatches" style={{ marginTop:8 }}>
                    {COLOR_SWATCHES.map(c => (
                      <div key={c} className={`p11-swatch ${activeKit.secondary===c?"active":""}`}
                        style={{ background:c }}
                        onClick={() => setActiveKit(prev => ({...prev, secondary:c}))} />
                    ))}
                  </div>
                </div>

                {/* Number color */}
                <div className="p11-section">
                  <div className="p11-section-label">Number Color</div>
                  <div style={{ display:"flex", gap:6 }}>
                    {[
                      { label:"Auto", val:null },
                      { label:"White", val:"#ffffff" },
                      { label:"Black", val:"#1a1a1a" },
                    ].map(opt => {
                      const isActive = opt.val === null
                        ? !activeKit.textOverride
                        : activeKit.textOverride === opt.val;
                      return (
                        <button key={opt.label}
                          className={`p11-f-btn ${isActive?"active":""}`}
                          style={{ flex:1, fontSize:10, padding:"7px 4px" }}
                          onClick={() => {
                            if (opt.val === null) {
                              setActiveKit(prev => {
                                const { textOverride, ...rest } = prev;
                                return { ...rest, text: contrastText(prev.primary) };
                              });
                            } else {
                              setActiveKit(prev => ({...prev, text:opt.val, textOverride:opt.val}));
                            }
                          }}>
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {tab === "pitch" && (
              <div className="p11-section">
                <div className="p11-section-label">Pitch Style</div>
                <div className="p11-pitch-pattern-grid">
                  {PITCH_PATTERNS.map(pp => (
                    <div key={pp.id}
                      className={`p11-pitch-pat-btn ${pitchPattern.id===pp.id?"active":""}`}
                      onClick={() => setPitchPattern(pp)}>
                      <div className="p11-pitch-pat-swatch">
                        <div style={{
                          width:"100%", height:"100%", borderRadius:4,
                          background:pp.bg, position:"relative", overflow:"hidden"
                        }}>
                          {pp.stripes !== "none" && (
                            <div style={{ position:"absolute", inset:0, background:pp.stripes }} />
                          )}
                          <svg viewBox="0 0 40 60" style={{ position:"absolute", inset:0, width:"100%", height:"100%" }}>
                            <g stroke="rgba(255,255,255,0.25)" strokeWidth="0.5" fill="none">
                              <rect x="4" y="3" width="32" height="54" />
                              <line x1="4" y1="30" x2="36" y2="30" />
                              <circle cx="20" cy="30" r="5" />
                            </g>
                          </svg>
                        </div>
                      </div>
                      <span className="p11-pitch-pat-name">{pp.name}</span>
                    </div>
                  ))}
                </div>

                <div className="p11-section-label" style={{ marginTop:18 }}>Text Size</div>
                <div className="p11-textsize-row">
                  {["small","medium","large"].map(s => (
                    <button key={s}
                      className={`p11-textsize-btn ${textSize===s?"active":""}`}
                      onClick={() => setTextSize(s)}>
                      <span className={`p11-ts-preview p11-ts-preview--${s}`}>Aa</span>
                      <span>{s.charAt(0).toUpperCase()+s.slice(1)}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </aside>

          <main className="p11-main">
            <div className="p11-formation-bar">
              <div>
                <div className="p11-formation-sub">Formation</div>
                <div className="p11-formation-title">{formation}</div>
              </div>
              <button className="p11-flip-btn" title="Flip pitch"
                onClick={() => setPitchFlipped(f => !f)}>{"\u21C5"}</button>
              <button className={`p11-3d-btn ${is3D?"active":""}`} title="Toggle 3D view"
                onClick={() => setIs3D(v => !v)}>3D</button>
            </div>

            <div ref={captureRef} className={`p11-ts-${textSize}`}>
              <div ref={pitchOnlyRef} className={`p11-pitch-wrap ${is3D?"is3d":""}`}>
                <div className="p11-pitch" ref={pitchRef}
                  onClick={dismissSelected}
                  style={{
                    background: pitchPattern.bg,
                    transform: is3D
                      ? `rotateX(35deg) scale(0.92)${pitchFlipped ? " scaleY(-1)" : ""}`
                      : pitchFlipped ? "scaleY(-1)" : "none",
                    transition:"transform 0.5s ease, background 0.4s ease"
                  }}>

                  <div className="p11-stripes" style={{ background: pitchPattern.stripes !== "none" ? pitchPattern.stripes : "none" }} />

                  <svg className="p11-pitch-svg" viewBox="0 0 100 149" preserveAspectRatio="none">
                    <g stroke="rgba(255,255,255,0.18)" strokeWidth="0.4" fill="none">
                      <rect x="3" y="2" width="94" height="145" />
                      <line x1="3" y1="74.5" x2="97" y2="74.5" />
                      <circle cx="50" cy="74.5" r="12" />
                      <circle cx="50" cy="74.5" r="0.7" fill="rgba(255,255,255,0.2)" />
                      <rect x="21" y="2" width="58" height="22" />
                      <rect x="35" y="2" width="30" height="9" />
                      <rect x="43" y="0" width="14" height="3" stroke="rgba(255,255,255,0.25)" />
                      <circle cx="50" cy="17" r="0.6" fill="rgba(255,255,255,0.18)" />
                      <path d="M37 24 A13 13 0 0 1 63 24" />
                      <rect x="21" y="125" width="58" height="22" />
                      <rect x="35" y="138" width="30" height="9" />
                      <rect x="43" y="146" width="14" height="3" stroke="rgba(255,255,255,0.25)" />
                      <circle cx="50" cy="132" r="0.6" fill="rgba(255,255,255,0.18)" />
                      <path d="M37 125 A13 13 0 0 0 63 125" />
                      <path d="M3 6 A4 4 0 0 0 7 2" />
                      <path d="M94 2 A4 4 0 0 0 97 6" />
                      <path d="M3 143 A4 4 0 0 1 7 147" />
                      <path d="M94 147 A4 4 0 0 1 97 143" />
                    </g>
                  </svg>

                  {players.map((p, i) => (
                    <PlayerToken
                      key={p.id}
                      player={p}
                      kit={i === 0 ? gkKit : kit}
                      isSelected={selectedId === p.id}
                      isCaptain={captainId === p.id}
                      isDragging={dragging === p.id}
                      is3D={is3D}
                      onMouseDown={e => { e.stopPropagation(); onMouseDown(e, p.id); }}
                      onTouchStart={e => { onTouchStart(e, p.id); }}
                      onClick={e => { e.stopPropagation(); setSelectedId(p.id); }}
                    />
                  ))}

                  {selected && !dragging && (
                    <EditPanel
                      player={selected}
                      onUpdate={(f,v) => updatePlayer(selected.id, f, v)}
                      onClose={() => setSelectedId(null)}
                      onCaptain={() => setCaptainId(captainId === selected.id ? null : selected.id)}
                      isCaptain={captainId === selected.id}
                    />
                  )}
                </div>
              </div>

              <div className="p11-bench-wrap" style={{ marginTop:18 }}>
                <div className="p11-bench-label">Substitutes</div>
                <div className="p11-bench">
                  {bench.map((b, i) => (
                    <div key={b.id}
                      className={`p11-bench-slot ${selectedId===b.id?"sel":""}`}
                      onClick={() => setSelectedId(selectedId===b.id ? null : b.id)}>
                      <Shirt kit={i===0 ? gkKit : kit} number={b.number} size={36} uid={b.id} />
                      <div className="p11-bench-name">{b.name || (i===0?"GK":"SUB")}</div>
                      {b.rating > 0 && (
                        <div style={{ fontSize:7.5, fontWeight:800,
                          color: RATING_COLOR(b.rating), letterSpacing:0.3 }}>{b.rating}</div>
                      )}
                    </div>
                  ))}
                </div>

                {selectedBench && (
                  <div className="p11-bench-edit">
                    <span className="p11-bench-edit-pos">{selectedBench.pos}</span>
                    <input className="p11-bench-edit-input"
                      value={selectedBench.name} placeholder="Player name" maxLength={14}
                      onChange={e => updatePlayer(selectedBench.id,"name",e.target.value,true)} />
                    <input className="p11-bench-edit-num"
                      type="number" min={1} max={99} value={selectedBench.number}
                      onChange={e => updatePlayer(selectedBench.id,"number",Math.min(99,Math.max(1,+e.target.value||1)),true)} />
                    <input className="p11-bench-edit-num"
                      type="number" min={1} max={10} value={selectedBench.rating||""} placeholder="Rtg"
                      onChange={e => updatePlayer(selectedBench.id,"rating",Math.min(10,Math.max(1,+e.target.value||0)),true)} />
                    <button onClick={() => setSelectedId(null)} className="p11-bench-edit-close">{"\u2715"}</button>
                  </div>
                )}
              </div>
            </div>
          </main>
        </div>
      </div>

      {showSaveModal && (
        <div className="p11-save-overlay" onClick={() => setShowSaveModal(false)}>
          <div className="p11-save-modal" onClick={e => e.stopPropagation()}>
            <h3>Save Lineup Image</h3>
            <p>Choose what to include in your exported image</p>
            <div className="p11-save-options">
              <button className="p11-save-opt-btn" onClick={() => doSaveImage(false)}>
                <span className="save-icon">{"\u26BD"}</span>
                <span className="save-label">
                  <span>Starting XI Only</span>
                  <span className="save-sub">Pitch and formation only</span>
                </span>
              </button>
              <button className="p11-save-opt-btn" onClick={() => doSaveImage(true)}>
                <span className="save-icon">{"\uD83D\uDCCB"}</span>
                <span className="save-label">
                  <span>With Substitutes</span>
                  <span className="save-sub">Include bench players below the pitch</span>
                </span>
              </button>
            </div>
            <button className="p11-save-cancel" onClick={() => setShowSaveModal(false)}>Cancel</button>
          </div>
        </div>
      )}
    </>
  );
}
