import React from "react";
import { Leaf, ArrowLeft, Home } from "lucide-react";
import Footer from "./footer.jsx";

function SplittingTeaLeaf() {
  return (
    <div
      style={{
        width: 150,
        height: 112,
        margin: "0 auto var(--space-3)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
      }}
      aria-hidden="true"
    >
      <style>{`
        @keyframes teeLeafLeftSnap {
          0%, 14% {
            transform: translate(0px, 0px) rotate(0deg);
          }
          18% {
            transform: translate(-1.5px, -0.5px) rotate(-1.5deg);
          }
          21% {
            transform: translate(0.5px, 0px) rotate(0.5deg);
          }
          34% {
            transform: translate(-15px, 4px) rotate(-16deg);
          }
          52% {
            transform: translate(-18px, 9px) rotate(-20deg);
          }
          68% {
            transform: translate(-16px, 7px) rotate(-17deg);
          }
          88%, 100% {
            transform: translate(0px, 0px) rotate(0deg);
          }
        }
        @keyframes teeLeafRightSnap {
          0%, 14% {
            transform: translate(0px, 0px) rotate(0deg);
          }
          18% {
            transform: translate(1.5px, -0.5px) rotate(1.5deg);
          }
          21% {
            transform: translate(-0.5px, 0px) rotate(-0.5deg);
          }
          34% {
            transform: translate(15px, 6px) rotate(16deg);
          }
          52% {
            transform: translate(19px, 12px) rotate(22deg);
          }
          68% {
            transform: translate(17px, 9px) rotate(18deg);
          }
          88%, 100% {
            transform: translate(0px, 0px) rotate(0deg);
          }
        }
        @keyframes teeFiberDrop {
          0%, 20% {
            transform: translateY(0px) scale(0.5);
            opacity: 0;
          }
          28% {
            transform: translateY(4px) scale(1);
            opacity: 0.9;
          }
          60% {
            transform: translateY(20px) scale(0.8);
            opacity: 0;
          }
          100% {
            opacity: 0;
          }
        }
        @keyframes teeShadowSpread {
          0%, 14%, 88%, 100% {
            transform: scaleX(1);
            opacity: 0.16;
          }
          45%, 65% {
            transform: scaleX(1.35);
            opacity: 0.09;
          }
        }
        .tee-real-left {
          transform-origin: 70px 88px;
          animation: teeLeafLeftSnap 4.2s cubic-bezier(0.22, 1, 0.36, 1) infinite;
        }
        .tee-real-right {
          transform-origin: 70px 88px;
          animation: teeLeafRightSnap 4.2s cubic-bezier(0.22, 1, 0.36, 1) infinite;
        }
        .tee-fiber-1 {
          animation: teeFiberDrop 4.2s ease-out infinite;
        }
        .tee-fiber-2 {
          animation: teeFiberDrop 4.2s ease-out 0.12s infinite;
        }
        .tee-ground-shadow {
          transform-origin: 70px 102px;
          animation: teeShadowSpread 4.2s ease-in-out infinite;
        }
      `}</style>

      <svg width="150" height="112" viewBox="0 0 140 108" fill="none">
        <defs>
          <linearGradient id="teaLeafGradL" x1="25" y1="12" x2="72" y2="90" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#66BB6A" />
            <stop offset="50%" stopColor="#2E7D32" />
            <stop offset="100%" stopColor="#1B5E20" />
          </linearGradient>
          <linearGradient id="teaLeafGradR" x1="115" y1="12" x2="68" y2="90" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#81C784" />
            <stop offset="48%" stopColor="#388E3C" />
            <stop offset="100%" stopColor="#1B5E20" />
          </linearGradient>
          <linearGradient id="leafHighlight" x1="40" y1="18" x2="66" y2="65" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
          <filter id="leafSoftShadow" x="-15%" y="-15%" width="130%" height="135%">
            <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#1B5E20" floodOpacity="0.22" />
          </filter>
        </defs>

        {/* Ground shadow */}
        <ellipse className="tee-ground-shadow" cx="70" cy="101" rx="28" ry="4" fill="#1B5E20" />

        {/* Left Leaf Half with serrated organic margin & jagged tear */}
        <g className="tee-real-left" filter="url(#leafSoftShadow)">
          <path
            d="M70 8
               C61 12, 53 18, 47 24
               L44 26 L45 29
               C40 34, 36 40, 34 46
               L31 49 L33 52
               C32 58, 34 65, 39 71
               C45 79, 57 86, 70 88
               L67.5 76 L71.2 66 L68 55 L71.5 44 L67.8 33 L70.8 21 Z"
            fill="url(#teaLeafGradL)"
            stroke="#1B5E20"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Natural glossy sheen */}
          <path
            d="M66 15 C54 22, 42 36, 40 54 C46 42, 55 31, 67 24 Z"
            fill="url(#leafHighlight)"
          />
          {/* Left lateral veins + petiole stem */}
          <path
            d="M68 77 C58 72, 49 65, 42 58
               M69 62 C57 56, 47 49, 39 42
               M69 47 C58 41, 50 35, 44 29
               M69 32 C61 27, 55 22, 51 18"
            stroke="#A5D6A7"
            strokeOpacity="0.65"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
          <path
            d="M70 88 C69.5 93, 68 97, 66 99"
            stroke="#2E7D32"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </g>

        {/* Right Leaf Half matching the jagged tear */}
        <g className="tee-real-right" filter="url(#leafSoftShadow)">
          <path
            d="M70 8
               C79 12, 87 18, 93 24
               L96 26 L95 29
               C100 34, 104 40, 106 46
               L109 49 L107 52
               C108 58, 106 65, 101 71
               C95 79, 83 86, 70 88
               L67.5 76 L71.2 66 L68 55 L71.5 44 L67.8 33 L70.8 21 Z"
            fill="url(#teaLeafGradR)"
            stroke="#1B5E20"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Right lateral veins */}
          <path
            d="M72 77 C82 72, 91 65, 98 58
               M71 62 C83 56, 93 49, 101 42
               M71 47 C82 41, 90 35, 96 29
               M71 32 C79 27, 85 22, 89 18"
            stroke="#C8E6C9"
            strokeOpacity="0.7"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
        </g>

        {/* Tiny leaf fiber particles falling when it snaps */}
        <circle className="tee-fiber-1" cx="66" cy="52" r="1.6" fill="#43A047" />
        <circle className="tee-fiber-2" cx="74" cy="40" r="1.3" fill="#81C784" />
      </svg>
    </div>
  );
}

export default function NotFound({ onNavigate = () => {}, isAuthenticated = false }) {
  return (
    <div
      className="flex-col"
      style={{
        minHeight: "100vh",
        background: "var(--color-bg)",
        justifyContent: "space-between",
      }}
    >
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "var(--space-6)",
        }}
      >
        <div
          className="card"
          style={{
            maxWidth: 480,
            width: "100%",
            padding: "var(--space-8)",
            textAlign: "center",
          }}
        >
          <SplittingTeaLeaf />

          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              fontSize: "0.8rem",
              fontWeight: 600,
              color: "var(--color-primary)",
              marginBottom: "var(--space-2)",
            }}
          >
            <Leaf size={14} /> TEE Estate System
          </div>

          <h1
            style={{
              fontSize: "3.25rem",
              fontWeight: 800,
              lineHeight: 1.1,
              margin: "0 0 var(--space-2)",
              color: "var(--color-text-primary)",
            }}
          >
            404
          </h1>
          <h2 className="section-title" style={{ margin: "0 0 var(--space-2)" }}>
            Page Not Found
          </h2>
          <p className="text-muted" style={{ fontSize: "0.9rem", margin: "0 0 var(--space-6)" }}>
            The page you are looking for does not exist or may have been moved.
          </p>

          <div style={{ display: "flex", justifyContent: "center", gap: "var(--space-3)", flexWrap: "wrap" }}>
            <button
              type="button"
              className="btn-secondary"
              style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
              onClick={() => window.history.back()}
            >
              <ArrowLeft size={16} /> Go Back
            </button>
            <button
              type="button"
              className="btn-primary"
              style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
              onClick={() => onNavigate(isAuthenticated ? "dashboard" : "login")}
            >
              <Home size={16} /> {isAuthenticated ? "Go to Dashboard" : "Go to Login"}
            </button>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
