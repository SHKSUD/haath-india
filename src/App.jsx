import { useState, useEffect, useRef, useCallback } from "react";

const T = {
  paper:"#FAFAF7", fog:"#F3F0EB", silk:"#E6E1D9", ash:"#C2BDB4",
  smoke:"#96918A", stone:"#6A6560", ink:"#18170F", void:"#0C0B08",
  ember:"#BF4010", glow:"#D95018", white:"#FFFFFF",
};

const callAI = (system, user) =>
  fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 800,
      system,
      messages: [{ role: "user", content: user }],
    }),
  })
    .then((r) => r.json())
    .then((d) => d.content?.[0]?.text || "")
    .catch(() => "Connection unavailable. Please try again.");

const ROOMS = [
  { id:"nordic",  label:"Nordic",  wall:"#EDE8E1", floor:"#C8B48C", board:"#D6CFBF" },
  { id:"loft",    label:"Loft",    wall:"#252018", floor:"#3A3020", board:"#1A1810" },
  { id:"japandi", label:"Japandi", wall:"#E5E1D8", floor:"#B09870", board:"#D0CABC" },
  { id:"gallery", label:"Gallery", wall:"#F8F8F5", floor:"#DCDAD4", board:"#ECECEA" },
  { id:"haveli",  label:"Haveli",  wall:"#EDD8A8", floor:"#C09050", board:"#DCBE80" },
  { id:"studio",  label:"Studio",  wall:"#2C2C2A", floor:"#1A1A18", board:"#3A3A38" },
];

const FRAMES = [
  { id:"float",   label:"Float",   b:"none",                       o:"none",             s:"0 28px 80px rgba(0,0,0,.38)" },
  { id:"thin",    label:"Thin",    b:"3px solid #9A7A5A",          o:"none",             s:"0 20px 60px rgba(0,0,0,.28)" },
  { id:"classic", label:"Classic", b:"14px solid #4A2E14",         o:"2px solid #9A7020",s:"0 24px 70px rgba(0,0,0,.32)" },
  { id:"museum",  label:"Museum",  b:"22px solid #F2EDE4",         o:"1px solid #CCC",   s:"0 16px 50px rgba(0,0,0,.20)" },
  { id:"gilded",  label:"Gilded",  b:"14px solid #C4A018",         o:"2px solid #E8C828",s:"0 24px 80px rgba(0,0,0,.32)" },
  { id:"ebony",   label:"Ebony",   b:"16px solid #1A1410",         o:"1px solid #3A2A18",s:"0 20px 60px rgba(0,0,0,.38)" },
];

// Pre-built SVG motifs as plain strings — no dynamic generation
const MOTIFS = {
  madhubani: `<svg viewBox="0 0 280 280" xmlns="http://www.w3.org/2000/svg"><circle cx="140" cy="140" r="105" fill="none" stroke="#B83A0C" stroke-width="1.5" opacity=".42"/><circle cx="140" cy="140" r="76" fill="none" stroke="#B83A0C" stroke-width="1" opacity=".33"/><circle cx="140" cy="140" r="48" fill="none" stroke="#B83A0C" stroke-width=".8" opacity=".28"/><line x1="140" y1="140" x2="245" y2="140" stroke="#B83A0C" stroke-width=".7" opacity=".22"/><line x1="140" y1="140" x2="231" y2="35" stroke="#B83A0C" stroke-width=".7" opacity=".22"/><line x1="140" y1="140" x2="192" y2="49" stroke="#B83A0C" stroke-width=".7" opacity=".22"/><line x1="140" y1="140" x2="140" y2="35" stroke="#B83A0C" stroke-width=".7" opacity=".22"/><line x1="140" y1="140" x2="88" y2="49" stroke="#B83A0C" stroke-width=".7" opacity=".22"/><line x1="140" y1="140" x2="49" y2="88" stroke="#B83A0C" stroke-width=".7" opacity=".22"/><line x1="140" y1="140" x2="35" y2="140" stroke="#B83A0C" stroke-width=".7" opacity=".22"/><line x1="140" y1="140" x2="49" y2="192" stroke="#B83A0C" stroke-width=".7" opacity=".22"/><line x1="140" y1="140" x2="88" y2="231" stroke="#B83A0C" stroke-width=".7" opacity=".22"/><line x1="140" y1="140" x2="140" y2="245" stroke="#B83A0C" stroke-width=".7" opacity=".22"/><line x1="140" y1="140" x2="192" y2="231" stroke="#B83A0C" stroke-width=".7" opacity=".22"/><line x1="140" y1="140" x2="231" y2="192" stroke="#B83A0C" stroke-width=".7" opacity=".22"/><circle cx="216" cy="140" r="5.5" fill="#B83A0C" opacity=".28"/><circle cx="194" cy="86" r="5.5" fill="#B83A0C" opacity=".28"/><circle cx="140" cy="64" r="5.5" fill="#B83A0C" opacity=".28"/><circle cx="86" cy="86" r="5.5" fill="#B83A0C" opacity=".28"/><circle cx="64" cy="140" r="5.5" fill="#B83A0C" opacity=".28"/><circle cx="86" cy="194" r="5.5" fill="#B83A0C" opacity=".28"/><circle cx="140" cy="216" r="5.5" fill="#B83A0C" opacity=".28"/><circle cx="194" cy="194" r="5.5" fill="#B83A0C" opacity=".28"/><circle cx="140" cy="140" r="11" fill="#B83A0C" opacity=".22"/><circle cx="140" cy="140" r="4" fill="#B83A0C" opacity=".4"/></svg>`,

  pashmina: `<svg viewBox="0 0 280 280" xmlns="http://www.w3.org/2000/svg"><rect x="16" y="16" width="27" height="27" fill="none" stroke="#1C4870" stroke-width=".55" opacity=".14" rx="2"/><rect x="52" y="16" width="27" height="27" fill="none" stroke="#1C4870" stroke-width=".55" opacity=".21" rx="2"/><rect x="88" y="16" width="27" height="27" fill="none" stroke="#1C4870" stroke-width=".55" opacity=".14" rx="2"/><rect x="124" y="16" width="27" height="27" fill="none" stroke="#1C4870" stroke-width=".55" opacity=".21" rx="2"/><rect x="160" y="16" width="27" height="27" fill="none" stroke="#1C4870" stroke-width=".55" opacity=".14" rx="2"/><rect x="196" y="16" width="27" height="27" fill="none" stroke="#1C4870" stroke-width=".55" opacity=".21" rx="2"/><rect x="232" y="16" width="27" height="27" fill="none" stroke="#1C4870" stroke-width=".55" opacity=".14" rx="2"/><rect x="16" y="52" width="27" height="27" fill="none" stroke="#1C4870" stroke-width=".55" opacity=".21" rx="2"/><rect x="52" y="52" width="27" height="27" fill="none" stroke="#1C4870" stroke-width=".55" opacity=".14" rx="2"/><rect x="88" y="52" width="27" height="27" fill="none" stroke="#1C4870" stroke-width=".55" opacity=".21" rx="2"/><rect x="124" y="52" width="27" height="27" fill="none" stroke="#1C4870" stroke-width=".55" opacity=".14" rx="2"/><rect x="160" y="52" width="27" height="27" fill="none" stroke="#1C4870" stroke-width=".55" opacity=".21" rx="2"/><rect x="196" y="52" width="27" height="27" fill="none" stroke="#1C4870" stroke-width=".55" opacity=".14" rx="2"/><rect x="232" y="52" width="27" height="27" fill="none" stroke="#1C4870" stroke-width=".55" opacity=".21" rx="2"/><path d="M140 48 Q178 95 140 140 Q102 185 140 232" fill="none" stroke="#1C4870" stroke-width="2.2" opacity=".42"/><path d="M96 75 Q124 120 96 168" fill="none" stroke="#1C4870" stroke-width="1.4" opacity=".28"/><path d="M184 75 Q156 120 184 168" fill="none" stroke="#1C4870" stroke-width="1.4" opacity=".28"/></svg>`,

  dhokra: `<svg viewBox="0 0 280 280" xmlns="http://www.w3.org/2000/svg"><polygon points="140,26 258,88 258,194 140,256 22,194 22,88" fill="none" stroke="#8A600A" stroke-width="1.8" opacity=".38"/><polygon points="140,64 220,106 220,176 140,218 60,176 60,106" fill="none" stroke="#8A600A" stroke-width="1.1" opacity=".28"/><circle cx="177" cy="103" r="7" fill="#8A600A" opacity=".2"/><circle cx="214" cy="140" r="7" fill="#8A600A" opacity=".2"/><circle cx="177" cy="177" r="7" fill="#8A600A" opacity=".2"/><circle cx="140" cy="214" r="7" fill="#8A600A" opacity=".2"/><circle cx="103" cy="177" r="7" fill="#8A600A" opacity=".2"/><circle cx="66" cy="140" r="7" fill="#8A600A" opacity=".2"/><circle cx="140" cy="140" r="19" fill="#8A600A" opacity=".14"/><circle cx="140" cy="140" r="7" fill="#8A600A" opacity=".32"/></svg>`,

  warli: `<svg viewBox="0 0 280 280" xmlns="http://www.w3.org/2000/svg"><circle cx="23" cy="23" r="2.8" fill="#5A2E0C" opacity=".13"/><circle cx="70" cy="23" r="2.8" fill="#5A2E0C" opacity=".13"/><circle cx="117" cy="23" r="2.8" fill="#5A2E0C" opacity=".13"/><circle cx="164" cy="23" r="2.8" fill="#5A2E0C" opacity=".2"/><circle cx="211" cy="23" r="2.8" fill="#5A2E0C" opacity=".13"/><circle cx="258" cy="23" r="2.8" fill="#5A2E0C" opacity=".2"/><circle cx="23" cy="70" r="2.8" fill="#5A2E0C" opacity=".13"/><circle cx="70" cy="70" r="2.8" fill="#5A2E0C" opacity=".2"/><circle cx="117" cy="70" r="2.8" fill="#5A2E0C" opacity=".13"/><circle cx="164" cy="70" r="2.8" fill="#5A2E0C" opacity=".2"/><circle cx="211" cy="70" r="2.8" fill="#5A2E0C" opacity=".13"/><circle cx="258" cy="70" r="2.8" fill="#5A2E0C" opacity=".2"/><circle cx="23" cy="117" r="2.8" fill="#5A2E0C" opacity=".13"/><circle cx="70" cy="117" r="2.8" fill="#5A2E0C" opacity=".13"/><circle cx="117" cy="117" r="2.8" fill="#5A2E0C" opacity=".2"/><circle cx="164" cy="117" r="2.8" fill="#5A2E0C" opacity=".13"/><circle cx="211" cy="117" r="2.8" fill="#5A2E0C" opacity=".2"/><circle cx="258" cy="117" r="2.8" fill="#5A2E0C" opacity=".13"/><circle cx="140" cy="140" r="58" fill="none" stroke="#5A2E0C" stroke-width="1.4" opacity=".38"/><polygon points="140,96 176,154 104,154" fill="#5A2E0C" opacity=".11"/><circle cx="198" cy="140" r="2.2" fill="#5A2E0C" opacity=".38"/><circle cx="190" cy="91" r="2.2" fill="#5A2E0C" opacity=".38"/><circle cx="140" cy="82" r="2.2" fill="#5A2E0C" opacity=".38"/><circle cx="90" cy="91" r="2.2" fill="#5A2E0C" opacity=".38"/><circle cx="82" cy="140" r="2.2" fill="#5A2E0C" opacity=".38"/><circle cx="90" cy="189" r="2.2" fill="#5A2E0C" opacity=".38"/><circle cx="140" cy="198" r="2.2" fill="#5A2E0C" opacity=".38"/><circle cx="190" cy="189" r="2.2" fill="#5A2E0C" opacity=".38"/></svg>`,

  pattachitra: `<svg viewBox="0 0 280 280" xmlns="http://www.w3.org/2000/svg"><rect x="18" y="18" width="244" height="244" fill="none" stroke="#185A1A" stroke-width="1.8" opacity=".28"/><rect x="36" y="36" width="208" height="208" fill="none" stroke="#185A1A" stroke-width=".9" opacity=".18"/><circle cx="56" cy="76" r="9" fill="none" stroke="#185A1A" stroke-width=".9" opacity=".32"/><circle cx="98" cy="76" r="9" fill="none" stroke="#185A1A" stroke-width=".9" opacity=".32"/><circle cx="140" cy="76" r="9" fill="none" stroke="#185A1A" stroke-width=".9" opacity=".32"/><circle cx="182" cy="76" r="9" fill="none" stroke="#185A1A" stroke-width=".9" opacity=".32"/><circle cx="224" cy="76" r="9" fill="none" stroke="#185A1A" stroke-width=".9" opacity=".32"/><circle cx="56" cy="206" r="9" fill="none" stroke="#185A1A" stroke-width=".9" opacity=".32"/><circle cx="98" cy="206" r="9" fill="none" stroke="#185A1A" stroke-width=".9" opacity=".32"/><circle cx="140" cy="206" r="9" fill="none" stroke="#185A1A" stroke-width=".9" opacity=".32"/><circle cx="182" cy="206" r="9" fill="none" stroke="#185A1A" stroke-width=".9" opacity=".32"/><circle cx="224" cy="206" r="9" fill="none" stroke="#185A1A" stroke-width=".9" opacity=".32"/><ellipse cx="140" cy="140" rx="38" ry="52" fill="none" stroke="#185A1A" stroke-width="1.4" opacity=".38"/></svg>`,

  bluepottery: `<svg viewBox="0 0 280 280" xmlns="http://www.w3.org/2000/svg"><circle cx="140" cy="140" r="98" fill="none" stroke="#0F4EAA" stroke-width="1.4" opacity=".33"/><ellipse cx="203" cy="140" rx="15" ry="7.5" fill="none" stroke="#0F4EAA" stroke-width=".9" opacity=".38"/><ellipse cx="191" cy="85" rx="15" ry="7.5" fill="none" stroke="#0F4EAA" stroke-width=".9" opacity=".38" transform="rotate(45 191 85)"/><ellipse cx="140" cy="77" rx="15" ry="7.5" fill="none" stroke="#0F4EAA" stroke-width=".9" opacity=".38" transform="rotate(90 140 77)"/><ellipse cx="89" cy="85" rx="15" ry="7.5" fill="none" stroke="#0F4EAA" stroke-width=".9" opacity=".38" transform="rotate(135 89 85)"/><ellipse cx="77" cy="140" rx="15" ry="7.5" fill="none" stroke="#0F4EAA" stroke-width=".9" opacity=".38"/><ellipse cx="89" cy="195" rx="15" ry="7.5" fill="none" stroke="#0F4EAA" stroke-width=".9" opacity=".38" transform="rotate(45 89 195)"/><ellipse cx="140" cy="203" rx="15" ry="7.5" fill="none" stroke="#0F4EAA" stroke-width=".9" opacity=".38" transform="rotate(90 140 203)"/><ellipse cx="191" cy="195" rx="15" ry="7.5" fill="none" stroke="#0F4EAA" stroke-width=".9" opacity=".38" transform="rotate(135 191 195)"/><circle cx="140" cy="140" r="17" fill="#0F4EAA" opacity=".11"/><circle cx="140" cy="140" r="6" fill="#0F4EAA" opacity=".28"/></svg>`,

  kalamkari: `<svg viewBox="0 0 280 280" xmlns="http://www.w3.org/2000/svg"><path d="M46 46 Q74 100 46 152 Q18 200 46 254" fill="none" stroke="#8A1818" stroke-width=".9" opacity=".18"/><path d="M98 46 Q126 100 98 152 Q70 200 98 254" fill="none" stroke="#8A1818" stroke-width="1.15" opacity=".25"/><path d="M150 46 Q178 100 150 152 Q122 200 150 254" fill="none" stroke="#8A1818" stroke-width="1.4" opacity=".32"/><path d="M202 46 Q230 100 202 152 Q174 200 202 254" fill="none" stroke="#8A1818" stroke-width="1.65" opacity=".39"/><path d="M140 36 Q188 96 140 148 Q92 200 140 260" fill="none" stroke="#8A1818" stroke-width="2" opacity=".42"/><circle cx="66" cy="148" r="3.5" fill="none" stroke="#8A1818" stroke-width=".9" opacity=".28"/><circle cx="104" cy="148" r="4.7" fill="none" stroke="#8A1818" stroke-width=".9" opacity=".28"/><circle cx="142" cy="148" r="5.9" fill="none" stroke="#8A1818" stroke-width=".9" opacity=".28"/><circle cx="180" cy="148" r="7.1" fill="none" stroke="#8A1818" stroke-width=".9" opacity=".28"/><circle cx="218" cy="148" r="8.3" fill="none" stroke="#8A1818" stroke-width=".9" opacity=".28"/></svg>`,

  channapatna: `<svg viewBox="0 0 280 280" xmlns="http://www.w3.org/2000/svg"><circle cx="140" cy="140" r="38" fill="none" stroke="#2A7020" stroke-width="1.2" opacity=".36"/><circle cx="140" cy="140" r="60" fill="none" stroke="#2A7020" stroke-width="1.1" opacity=".31"/><circle cx="140" cy="140" r="82" fill="none" stroke="#2A7020" stroke-width="1" opacity=".26"/><circle cx="140" cy="140" r="104" fill="none" stroke="#2A7020" stroke-width=".9" opacity=".21"/><circle cx="140" cy="140" r="126" fill="none" stroke="#2A7020" stroke-width=".8" opacity=".16"/><rect x="106" y="106" width="68" height="68" fill="none" stroke="#2A7020" stroke-width=".9" opacity=".22" rx="4"/><line x1="140" y1="140" x2="200" y2="140" stroke="#2A7020" stroke-width=".7" opacity=".18"/><line x1="140" y1="140" x2="170" y2="88" stroke="#2A7020" stroke-width=".7" opacity=".18"/><line x1="140" y1="140" x2="110" y2="88" stroke="#2A7020" stroke-width=".7" opacity=".18"/><line x1="140" y1="140" x2="80" y2="140" stroke="#2A7020" stroke-width=".7" opacity=".18"/><line x1="140" y1="140" x2="110" y2="192" stroke="#2A7020" stroke-width=".7" opacity=".18"/><line x1="140" y1="140" x2="170" y2="192" stroke="#2A7020" stroke-width=".7" opacity=".18"/><circle cx="140" cy="140" r="12" fill="#2A7020" opacity=".16"/></svg>`,

  bidriware: `<svg viewBox="0 0 280 280" xmlns="http://www.w3.org/2000/svg"><rect x="36" y="36" width="208" height="208" fill="none" stroke="#283440" stroke-width="1.8" opacity=".32"/><line x1="36" y1="36" x2="36" y2="244" stroke="#283440" stroke-width=".55" opacity=".14"/><line x1="88" y1="36" x2="88" y2="244" stroke="#283440" stroke-width=".55" opacity=".14"/><line x1="140" y1="36" x2="140" y2="244" stroke="#283440" stroke-width=".55" opacity=".14"/><line x1="192" y1="36" x2="192" y2="244" stroke="#283440" stroke-width=".55" opacity=".14"/><line x1="244" y1="36" x2="244" y2="244" stroke="#283440" stroke-width=".55" opacity=".14"/><line x1="36" y1="36" x2="244" y2="36" stroke="#283440" stroke-width=".55" opacity=".14"/><line x1="36" y1="88" x2="244" y2="88" stroke="#283440" stroke-width=".55" opacity=".14"/><line x1="36" y1="140" x2="244" y2="140" stroke="#283440" stroke-width=".55" opacity=".14"/><line x1="36" y1="192" x2="244" y2="192" stroke="#283440" stroke-width=".55" opacity=".14"/><line x1="36" y1="244" x2="244" y2="244" stroke="#283440" stroke-width=".55" opacity=".14"/><circle cx="140" cy="140" r="52" fill="none" stroke="#283440" stroke-width="1.4" opacity=".38"/><circle cx="192" cy="140" r="4.5" fill="#283440" opacity=".22"/><circle cx="179" cy="103" r="4.5" fill="#283440" opacity=".22"/><circle cx="140" cy="88" r="4.5" fill="#283440" opacity=".22"/><circle cx="101" cy="103" r="4.5" fill="#283440" opacity=".22"/><circle cx="88" cy="140" r="4.5" fill="#283440" opacity=".22"/><circle cx="101" cy="177" r="4.5" fill="#283440" opacity=".22"/><circle cx="140" cy="192" r="4.5" fill="#283440" opacity=".22"/><circle cx="179" cy="177" r="4.5" fill="#283440" opacity=".22"/><circle cx="140" cy="140" r="9" fill="#283440" opacity=".28"/></svg>`,

  phulkari: `<svg viewBox="0 0 280 280" xmlns="http://www.w3.org/2000/svg"><rect x="14" y="14" width="23" height="23" fill="none" stroke="#78104A" stroke-width=".75" opacity=".13"/><rect x="45" y="14" width="23" height="23" fill="none" stroke="#78104A" stroke-width=".38" opacity=".175"/><rect x="76" y="14" width="23" height="23" fill="none" stroke="#78104A" stroke-width=".75" opacity=".13"/><rect x="107" y="14" width="23" height="23" fill="none" stroke="#78104A" stroke-width=".38" opacity=".175"/><rect x="138" y="14" width="23" height="23" fill="none" stroke="#78104A" stroke-width=".75" opacity=".13"/><rect x="169" y="14" width="23" height="23" fill="none" stroke="#78104A" stroke-width=".38" opacity=".175"/><rect x="200" y="14" width="23" height="23" fill="none" stroke="#78104A" stroke-width=".75" opacity=".13"/><rect x="231" y="14" width="23" height="23" fill="none" stroke="#78104A" stroke-width=".38" opacity=".175"/><rect x="14" y="45" width="23" height="23" fill="none" stroke="#78104A" stroke-width=".38" opacity=".175"/><rect x="45" y="45" width="23" height="23" fill="none" stroke="#78104A" stroke-width=".75" opacity=".13"/><rect x="76" y="45" width="23" height="23" fill="none" stroke="#78104A" stroke-width=".38" opacity=".175"/><rect x="107" y="45" width="23" height="23" fill="none" stroke="#78104A" stroke-width=".75" opacity=".13"/><rect x="138" y="45" width="23" height="23" fill="none" stroke="#78104A" stroke-width=".38" opacity=".175"/><rect x="169" y="45" width="23" height="23" fill="none" stroke="#78104A" stroke-width=".75" opacity=".13"/><rect x="200" y="45" width="23" height="23" fill="none" stroke="#78104A" stroke-width=".38" opacity=".175"/><rect x="231" y="45" width="23" height="23" fill="none" stroke="#78104A" stroke-width=".75" opacity=".13"/><circle cx="140" cy="140" r="56" fill="none" stroke="#78104A" stroke-width="1.4" opacity=".32"/><line x1="140" y1="112" x2="140" y2="84" stroke="#78104A" stroke-width="1.8" opacity=".32"/><line x1="160" y1="120" x2="180" y2="100" stroke="#78104A" stroke-width="1.8" opacity=".32"/><line x1="168" y1="140" x2="196" y2="140" stroke="#78104A" stroke-width="1.8" opacity=".32"/><line x1="160" y1="160" x2="180" y2="180" stroke="#78104A" stroke-width="1.8" opacity=".32"/><line x1="140" y1="168" x2="140" y2="196" stroke="#78104A" stroke-width="1.8" opacity=".32"/><line x1="120" y1="160" x2="100" y2="180" stroke="#78104A" stroke-width="1.8" opacity=".32"/><line x1="112" y1="140" x2="84" y2="140" stroke="#78104A" stroke-width="1.8" opacity=".32"/><line x1="120" y1="120" x2="100" y2="100" stroke="#78104A" stroke-width="1.8" opacity=".32"/></svg>`,

  gond: `<svg viewBox="0 0 280 280" xmlns="http://www.w3.org/2000/svg"><circle cx="10" cy="10" r=".8" fill="#48661C" opacity=".12"/><circle cx="24" cy="10" r="1.6" fill="#48661C" opacity=".12"/><circle cx="38" cy="10" r=".8" fill="#48661C" opacity=".17"/><circle cx="52" cy="10" r="1.6" fill="#48661C" opacity=".12"/><circle cx="66" cy="10" r=".8" fill="#48661C" opacity=".17"/><circle cx="80" cy="10" r="1.6" fill="#48661C" opacity=".12"/><circle cx="94" cy="10" r=".8" fill="#48661C" opacity=".17"/><circle cx="108" cy="10" r="1.6" fill="#48661C" opacity=".12"/><circle cx="122" cy="10" r=".8" fill="#48661C" opacity=".17"/><circle cx="136" cy="10" r="1.6" fill="#48661C" opacity=".12"/><circle cx="150" cy="10" r=".8" fill="#48661C" opacity=".17"/><circle cx="164" cy="10" r="1.6" fill="#48661C" opacity=".12"/><circle cx="178" cy="10" r=".8" fill="#48661C" opacity=".17"/><circle cx="192" cy="10" r="1.6" fill="#48661C" opacity=".12"/><circle cx="206" cy="10" r=".8" fill="#48661C" opacity=".17"/><circle cx="220" cy="10" r="1.6" fill="#48661C" opacity=".12"/><circle cx="234" cy="10" r=".8" fill="#48661C" opacity=".17"/><circle cx="248" cy="10" r="1.6" fill="#48661C" opacity=".12"/><circle cx="10" cy="26" r="1.6" fill="#48661C" opacity=".12"/><circle cx="24" cy="26" r=".8" fill="#48661C" opacity=".17"/><circle cx="10" cy="42" r=".8" fill="#48661C" opacity=".17"/><circle cx="24" cy="42" r="1.6" fill="#48661C" opacity=".12"/><circle cx="10" cy="58" r="1.6" fill="#48661C" opacity=".12"/><circle cx="24" cy="58" r=".8" fill="#48661C" opacity=".17"/><path d="M76 140 Q98 76 140 68 Q182 76 204 140 Q182 204 140 212 Q98 204 76 140Z" fill="none" stroke="#48661C" stroke-width="1.4" opacity=".42"/><circle cx="140" cy="140" r="18" fill="none" stroke="#48661C" stroke-width="1" opacity=".28"/><circle cx="140" cy="140" r="6" fill="#48661C" opacity=".35"/></svg>`,

  sanjhi: `<svg viewBox="0 0 280 280" xmlns="http://www.w3.org/2000/svg"><circle cx="140" cy="140" r="16" fill="none" stroke="#622A7C" stroke-width="1.1" opacity=".38"/><circle cx="140" cy="140" r="36" fill="none" stroke="#622A7C" stroke-width=".55" stroke-dasharray="2 2" opacity=".35"/><circle cx="140" cy="140" r="56" fill="none" stroke="#622A7C" stroke-width="1.1" opacity=".32"/><circle cx="140" cy="140" r="76" fill="none" stroke="#622A7C" stroke-width=".55" stroke-dasharray="4 2.5" opacity=".29"/><circle cx="140" cy="140" r="96" fill="none" stroke="#622A7C" stroke-width="1.1" opacity=".26"/><circle cx="140" cy="140" r="116" fill="none" stroke="#622A7C" stroke-width=".55" stroke-dasharray="2 2" opacity=".23"/><circle cx="140" cy="140" r="136" fill="none" stroke="#622A7C" stroke-width="1.1" opacity=".20"/><line x1="176" y1="140" x2="248" y2="140" stroke="#622A7C" stroke-width=".7" stroke-dasharray="2.5 2" opacity=".28"/><line x1="165" y1="103" x2="221" y2="76" stroke="#622A7C" stroke-width=".7" stroke-dasharray="2.5 2" opacity=".28"/><line x1="140" y1="104" x2="140" y2="32" stroke="#622A7C" stroke-width=".7" stroke-dasharray="2.5 2" opacity=".28"/><line x1="115" y1="103" x2="59" y2="76" stroke="#622A7C" stroke-width=".7" stroke-dasharray="2.5 2" opacity=".28"/><line x1="104" y1="140" x2="32" y2="140" stroke="#622A7C" stroke-width=".7" stroke-dasharray="2.5 2" opacity=".28"/><line x1="115" y1="177" x2="59" y2="204" stroke="#622A7C" stroke-width=".7" stroke-dasharray="2.5 2" opacity=".28"/><line x1="140" y1="176" x2="140" y2="248" stroke="#622A7C" stroke-width=".7" stroke-dasharray="2.5 2" opacity=".28"/><line x1="165" y1="177" x2="221" y2="204" stroke="#622A7C" stroke-width=".7" stroke-dasharray="2.5 2" opacity=".28"/><polygon points="140,118 156,140 140,162 124,140" fill="none" stroke="#622A7C" stroke-width=".9" opacity=".38"/></svg>`,
};

const CRAFTS = [
  { id:1, name:"Madhubani", subtitle:"Prayers painted at dawn", region:"Mithila, Bihar", state:"Bihar", type:"Painting", material:"Natural pigments · Handmade paper", language:"Maithili", price:"₹12,000", usd:"$145", year:"circa 2500 BCE", color:"#B83A0C", bg:"#FDF0E6", survival:72, export:true, gi:true, endangered:false, artisan:"Sita Devi", title:"National Award · Padma Shri", village:"Jitwarpur, Madhubani", artisan_bio:"Three generations of Madhubani painters. Sita Devi's grandmother painted her home walls every morning — not for decoration, but as prayer. When the 1934 Bihar floods washed those walls away, Pupul Jayakar brought paper. Sita Devi has painted for 51 years and taught over 200 women in her village.", dimensions:"24 × 36 inches", weight:"0.4 kg", edition:"Original · No reproduction", care:"Frame behind UV-protective glass. Store flat in acid-free tissue. Avoid humidity.", story_short:"Born on walls. Elevated to paper. Never forgotten by the women who made it.", story:"For centuries, the women of Mithila painted their mud walls at dawn — not for beauty alone, but as sacred invocation. Fish for fertility. Lotus for purity. The sun and moon as witnesses to marriage. Every household wall was a living temple. When the Bihar floods of 1934 washed those walls away, Pupul Jayakar asked the women to paint on paper instead. The world discovered what Mithila had always known: this was not folk art. It was theology.", making:[{step:"Preparation",desc:"Handmade paper is sized with natural starch and dried flat."},{step:"Outline",desc:"Black borders drawn freehand in a single line — no pencil guide, no corrections."},{step:"Colour fill",desc:"Pigments from turmeric, indigo, vermillion and lamp black ground fresh each day."},{step:"Pattern work",desc:"Every interior space is filled — emptiness is inauspicious in Mithila."},{step:"Final border",desc:"A border of stylised fish — the most auspicious motif — completes the work."}], motifKey:"madhubani" },
  { id:2, name:"Pashmina", subtitle:"Six months woven into silence", region:"Kashmir Valley", state:"J&K", type:"Textile", material:"Changthangi wool · Silk warp", language:"Kashmiri", price:"₹45,000", usd:"$540", year:"15th century", color:"#1C4870", bg:"#E6EEF8", survival:48, export:true, gi:true, endangered:false, artisan:"Mohammad Yusuf Mir", title:"Master Kani Weaver · 30 years", village:"Kanihama, Kashmir", artisan_bio:"Mohammad learned Kani weaving at age 9, watching coded bamboo sticks — tojis — guide each thread. No two tojis are the same. He produces three shawls per year, each taking two to four months on a loom unchanged for 200 years.", dimensions:"28 × 80 inches", weight:"0.15 kg", edition:"Handwoven original", care:"Dry clean only. Fold with acid-free tissue. Store in breathable cotton bag. Air once a year.", story_short:"One ring. One test. A genuine Pashmina passes through a finger ring.", story:"At 14,000 feet, the Changthangi goat grows an undercoat so fine it can only be combed — never shorn. Each animal yields 80–100 grams per year. A single shawl requires the wool of three goats. A Kani Pashmina takes one weaver six months. You are not buying a shawl. You are buying a season of someone's life.", making:[{step:"Combing",desc:"Fleece collected in spring by combing, not shearing."},{step:"Spinning",desc:"Women spin on a wooden yander wheel, thread finer than 15 microns."},{step:"Warping",desc:"Silk warp set — up to 2,000 threads across a two-metre frame."},{step:"Kani weaving",desc:"Each colour change guided by a bamboo toji. Complex patterns use 300+ tojis."},{step:"Finishing",desc:"Washed in cold river water, dried in mountain air, passed through a ring as quality test."}], motifKey:"pashmina" },
  { id:3, name:"Dhokra", subtitle:"The oldest metal song", region:"Bastar, Chhattisgarh", state:"Chhattisgarh", type:"Sculpture", material:"Brass · Lost-wax casting", language:"Gondi", price:"₹28,000", usd:"$336", year:"circa 4500 BCE", color:"#8A600A", bg:"#F8F0DC", survival:61, export:true, gi:false, endangered:false, artisan:"Jaidev Baghel", title:"Dhokra Master · Kondagaon", village:"Kondagaon, Bastar", artisan_bio:"Seven generations of brass casting in the forests of Bastar. Jaidev collects fresh beeswax each morning from forest honeycombs. The wax remembers the warmth of the hand that worked it.", dimensions:"12 × 8 × 4 inches", weight:"2.1 kg", edition:"Cast original · mould destroyed", care:"Dust with soft cloth. Never polish — the patina is integral.", story_short:"Same technique as Mohenjo-daro. Every mould destroyed. No two ever alike.", story:"The Dancing Girl of Mohenjo-daro — 4,500 years old, now in the National Museum — was made with the exact technique used today in Bastar. Beeswax sculpted. Coated in clay. Fired until the wax flows out. Brass poured in. Clay broken away. What remains has never existed before and never will again.", making:[{step:"Beeswax modelling",desc:"Fresh beeswax kneaded warm and modelled by hand."},{step:"Clay coating",desc:"Three layers of fine clay, dried fully between each layer."},{step:"Firing",desc:"Fired in a kiln. The wax liquefies and drains out."},{step:"Casting",desc:"Molten brass poured into the hollow clay mould."},{step:"Breaking",desc:"Clay broken away. The mould is destroyed. Unique."}], motifKey:"dhokra" },
  { id:4, name:"Warli", subtitle:"Three shapes. All of existence.", region:"Palghar, Maharashtra", state:"Maharashtra", type:"Painting", material:"Rice paste · Red ochre ground", language:"Warli", price:"₹8,500", usd:"$102", year:"circa 2500 BCE", color:"#5A2E0C", bg:"#F5ECE0", survival:79, export:true, gi:false, endangered:false, artisan:"Balu Mase", title:"Warli Painter · Palghar", village:"Ganjad, Palghar", artisan_bio:"Balu paints on his house walls every morning before eating. Painting is conversation with the forest. His work has been exhibited in Paris and Tokyo, but he has never left his village.", dimensions:"18 × 24 inches", weight:"0.3 kg", edition:"Original", care:"Frame under glass. Avoid humidity above 60%.", story_short:"Circle. Triangle. Square. The universe fits inside three shapes.", story:"The Warli have three shapes: the circle for sun and cyclical time; the triangle for mountains and the human body; the square for the sacred enclosure. With only these three, they paint the dance, the wedding, the harvest, the hunt, the gods. It is the most economical visual language on earth.", making:[{step:"Ground",desc:"Surface coated with red ochre and cow dung, dried in sun."},{step:"Bamboo brush",desc:"Bamboo stick chewed until fibres form a fine brush."},{step:"Rice paste",desc:"Rice soaked overnight, ground with water. The starch is the binder."},{step:"Composition",desc:"The Tarpa dance circle placed first. All elements radiate outward."},{step:"Filling",desc:"Animals, birds, trees fill the space. No area left bare."}], motifKey:"warli" },
  { id:5, name:"Pattachitra", subtitle:"Cloth becomes scripture", region:"Raghurajpur, Odisha", state:"Odisha", type:"Painting", material:"Treated cloth canvas · Natural colours", language:"Odia", price:"₹22,000", usd:"$265", year:"12th century", color:"#185A1A", bg:"#E6F4E6", survival:65, export:true, gi:true, endangered:false, artisan:"Apindra Swain", title:"National Award · Raghurajpur", village:"Raghurajpur Heritage Village", artisan_bio:"12th generation Pattachitra painter. Apindra grinds his own pigments from river stones. Shortcuts are not possible when you paint for Jagannath.", dimensions:"20 × 30 inches", weight:"0.5 kg", edition:"Handpainted original", care:"Do not roll. Store flat. Frame under UV glass.", story_short:"12 generations. Same brushes. Same prayers. Same stones for pigment.", story:"The Pattachitra painter prepares everything by hand. Canvas from cloth and tamarind paste. Pigments from coloured stones and lamp black. Not because modern materials are unavailable, but because the old way is sacred. Raghurajpur is a heritage village of 120 households, every one of them painters.", making:[{step:"Canvas",desc:"Cotton cloth layered with tamarind paste and chalk, polished to a gesso surface."},{step:"Border",desc:"Decorative border drawn first — creepers and flowers define sacred space."},{step:"Outline",desc:"Figures drawn from memory using squirrel hair brush set in bamboo."},{step:"Filling",desc:"White first, then yellow, then red, then black last."},{step:"Lacquer",desc:"Final coat of lacquer resin for the distinctive sheen."}], motifKey:"pattachitra" },
  { id:6, name:"Blue Pottery", subtitle:"Two empires. One glaze.", region:"Jaipur, Rajasthan", state:"Rajasthan", type:"Pottery", material:"Quartz · Glass · Multani mitti", language:"Rajasthani", price:"₹4,500", usd:"$54", year:"16th century", color:"#0F4EAA", bg:"#DCE8FA", survival:55, export:true, gi:true, endangered:false, artisan:"Kripal Singh Shekhawat", title:"Padma Shri · National Award", village:"Jaipur, Rajasthan", artisan_bio:"Kripal Singh almost single-handedly revived Jaipur Blue Pottery when it was nearly extinct in the 1950s. He is 82 and still paints the finest borders each morning. His students number in the hundreds.", dimensions:"Varies", weight:"0.3–1.2 kg", edition:"Handmade", care:"Handwash gently. Avoid thermal shock. Not dishwasher safe.", story_short:"No clay. Persian origin. Rajasthani soul. Unique in all ceramic history.", story:"Jaipur Blue Pottery contains no clay — a rare anomaly in global ceramic history. Made from powdered quartz, glass, and Multani mitti. Brought via Persia through Mughal trade routes, reinvented in Jaipur with Indian motifs. Two civilisations dissolved into one glaze.", making:[{step:"Body",desc:"Quartz powder, glass, Multani mitti and gum mixed to a dough — no clay."},{step:"Forming",desc:"Body shaped over plaster moulds. Extremely fragile unfired."},{step:"Drying",desc:"Dried in shade for 2–3 days. Sunlight causes cracking."},{step:"Painting",desc:"Cobalt oxide painted directly onto the dry unfired body."},{step:"Firing",desc:"Lead glaze applied, fired at 800°C — single firing fuses all layers."}], motifKey:"bluepottery" },
  { id:7, name:"Kalamkari", subtitle:"The pen writes in colour", region:"Srikalahasti, Andhra Pradesh", state:"Andhra Pradesh", type:"Textile", material:"Natural dyes · Bamboo pen · Cotton", language:"Telugu", price:"₹18,000", usd:"$216", year:"3rd century BCE", color:"#8A1818", bg:"#F8E4E0", survival:58, export:true, gi:true, endangered:false, artisan:"C. Venkataramaiah", title:"Kalamkari Master · Srikalahasti", village:"Srikalahasti, AP", artisan_bio:"45 years of Kalamkari. Venkataramaiah makes every component himself — pen, resist, dyes. He extracts colours from pomegranate skin, myrobalan, indigo plants, iron water.", dimensions:"18 × 36 inches", weight:"0.35 kg", edition:"Hand-drawn original", care:"Dry clean or gentle cold hand wash. Iron on reverse.", story_short:"Kalam means pen. Kari means craft. Two thousand years of the same line.", story:"Kalamkari is drawn entirely by hand with a bamboo pen dipped in fermented jaggery and iron water. The pen traces scenes from Ramayana and Mahabharata in a fluid line unchanged for two thousand years. Colours from plants only: pomegranate for yellow, indigo for blue, iron rust for black.", making:[{step:"Washing",desc:"Cotton cloth washed repeatedly in river water, dried on grass."},{step:"Mordanting",desc:"Treated with myrobalan to fix natural dyes."},{step:"Outlining",desc:"The kalam pen traces the composition freehand."},{step:"Resist",desc:"Beeswax applied to protect areas while adjacent colours dry."},{step:"Wash out",desc:"Wax boiled out. Final colours emerge in full depth."}], motifKey:"kalamkari" },
  { id:8, name:"Channapatna", subtitle:"The toy town of India", region:"Channapatna, Karnataka", state:"Karnataka", type:"Wood Craft", material:"Ivory wood · Natural lac colours", language:"Kannada", price:"₹2,400", usd:"$29", year:"18th century", color:"#2A7020", bg:"#E4F2DC", survival:83, export:true, gi:true, endangered:false, artisan:"Ramaiah M.", title:"3rd generation · Channapatna", village:"Channapatna, Karnataka", artisan_bio:"Ramaiah's grandfather learned from Tipu Sultan's Persian craftsmen. Every toy on a foot-powered lathe — the same mechanism for 230 years. All colours natural lac. Certified safe for infants in 42 countries.", dimensions:"3–12 inches", weight:"0.1–0.5 kg", edition:"Handmade", care:"Wipe with damp cloth. Natural lac is food-safe.", story_short:"Tipu Sultan. Persian masters. Karnataka made it eternal.", story:"When Tipu Sultan brought Persian craftsmen in the 1780s, the artisans of Channapatna were watching. They took the lathe technique and married it to Indian sensibility — spinning ivory wood and coating it in natural lac in bold colours. 230 years later, the same process.", making:[{step:"Wood",desc:"Ivory wood seasoned for 6 months."},{step:"Lathe turning",desc:"Foot-powered lathe spins wood. Pure skill, no templates."},{step:"Lac application",desc:"Natural lac pressed against spinning wood — friction melts it on."},{step:"Colour layers",desc:"Multiple colours applied in layers, each setting before the next."},{step:"Polishing",desc:"Dry cloth burnishes the piece to a glossy finish."}], motifKey:"channapatna" },
  { id:9, name:"Bidriware", subtitle:"Silver drawn from darkness", region:"Bidar, Karnataka", state:"Karnataka", type:"Metal Craft", material:"Zinc-copper alloy · Pure silver inlay", language:"Urdu", price:"₹12,000", usd:"$144", year:"14th century", color:"#283440", bg:"#E0E6EC", survival:42, export:true, gi:true, endangered:true, artisan:"Abdul Razzak", title:"National Award 2018 · Bidar", village:"Bidar Old City, Karnataka", artisan_bio:"Abdul Razzak uses soil found only around the walls of Bidar fort — the same soil used since the 14th century Bahmani Sultanate. He has tried soil from other sites. It is not the same black.", dimensions:"6–18 inches", weight:"0.5–2 kg", edition:"Handcrafted", care:"Wipe with dry soft cloth only. Never use metal polish — the patina is irreplaceable.", story_short:"Black metal. Pure silver. A soil found only near one 700-year-old fort.", story:"Bidriware is cast in zinc and copper, then inlaid with pure silver hammered into carved channels. The piece is packed in soil found only around the walls of Bidar fort — a soil whose minerals react with the zinc to produce a deep, permanent black. The contrast has been arresting for 700 years.", making:[{step:"Casting",desc:"Zinc-copper alloy melted and cast into form."},{step:"Filing",desc:"Raw casting filed and polished smooth."},{step:"Engraving",desc:"Intricate patterns carved with steel chisels."},{step:"Silver inlay",desc:"Pure silver wire hammered into channels and filed flush."},{step:"Blackening",desc:"Rubbed with Bidar fort soil paste. Zinc oxidises to permanent black."}], motifKey:"bidriware" },
  { id:10, name:"Phulkari", subtitle:"A year of love, stitched", region:"Patiala, Punjab", state:"Punjab", type:"Embroidery", material:"Silk thread · Coarse khaddar cotton", language:"Punjabi", price:"₹15,000", usd:"$180", year:"15th century", color:"#78104A", bg:"#F8E4F0", survival:67, export:false, gi:false, endangered:false, artisan:"Gurpreet Kaur", title:"Phulkari Artisan · Patiala", village:"Patiala, Punjab", artisan_bio:"Gurpreet learned Phulkari at age 11. The pattern is never drawn — it is counted stitch by stitch by feel and memory. A full shawl takes one year of evening hours.", dimensions:"50 × 100 inches", weight:"0.5 kg", edition:"Hand-embroidered", care:"Dry clean only. Protect from snagging. Never iron directly on embroidery.", story_short:"One year to make. Each stitch counted by memory. No pattern ever drawn.", story:"Phulkari means flower work. Embroidered over one to two years for a daughter's wedding trousseau. The patterns are never drawn — counted stitch by stitch across rough khaddar ground. The reverse side is as clean as the front.", making:[{step:"Cloth",desc:"Coarse hand-spun khaddar washed and dried on grass."},{step:"Thread",desc:"Silk thread split to single-strand fineness, twisted with fingers."},{step:"Counting",desc:"Embroiderer counts warp and weft threads by touch — no marking."},{step:"Darning stitch",desc:"Stitch runs parallel to warp, covering back as fully as front."},{step:"Border",desc:"The border — most complex section — completed last."}], motifKey:"phulkari" },
  { id:11, name:"Gond Art", subtitle:"The forest speaks in dots", region:"Mandla, Madhya Pradesh", state:"Madhya Pradesh", type:"Painting", material:"Natural pigments · Acrylic · Paper", language:"Gondi", price:"₹9,500", usd:"$114", year:"Ancient", color:"#48661C", bg:"#EAF2DA", survival:70, export:true, gi:false, endangered:false, artisan:"Jangarh Singh Shyam Jr.", title:"Gond Painter · Mandla", village:"Patangarh, Mandla", artisan_bio:"Son of Jangarh Singh Shyam, who brought Gond art to international galleries. Every animal has a 'jiv' — a life force. The painter's job is to make it visible. You paint from the inside out.", dimensions:"16 × 20 inches", weight:"0.3 kg", edition:"Original", care:"Frame under UV glass. Lightfast but protect from direct sunlight.", story_short:"Every animal painted from the inside out. Each dot, a breath of life.", story:"Gond artists believe every living thing has an inner energy — 'jiv' — that can be made visible. They paint animals as living structures, filling the body with dots, dashes and lines that map the creature's inner life. A Gond tiger is not a picture of a tiger. It is the tiger's soul made visible.", making:[{step:"Contemplation",desc:"The subject arrives through meditation — the animal must come to the painter."},{step:"Outline",desc:"Outer form drawn in a single continuous line if possible."},{step:"Dot work",desc:"Interior filled with dots and geometric patterns — each placed individually."},{step:"Colour",desc:"Colours applied as flat areas within the pattern."},{step:"Eye",desc:"The eye painted last — the moment the animal becomes alive."}], motifKey:"gond" },
  { id:12, name:"Sanjhi", subtitle:"Paper cuts as prayer", region:"Vrindavan, Uttar Pradesh", state:"Uttar Pradesh", type:"Paper Craft", material:"Handmade paper · Scissor cuts", language:"Braj Bhasha", price:"₹6,500", usd:"$78", year:"16th century", color:"#622A7C", bg:"#F0E4F8", survival:35, export:false, gi:false, endangered:true, artisan:"Sanjay Kumar Sharma", title:"Sanjhi Artist · Vrindavan", village:"Vrindavan, UP", artisan_bio:"One of fewer than 12 living practitioners. Learned from temple priests of Vrindavan. A single A3 sheet can take six weeks. He has not found a student with sufficient patience.", dimensions:"12 × 16 inches", weight:"0.1 kg", edition:"One-of-a-kind", care:"Frame immediately under glass. Never fold. Avoid humidity above 50%.", story_short:"Fewer than 12 practitioners alive. Each cut a prayer to Krishna.", story:"Sanjhi originated as offerings to Lord Krishna — patterns in coloured powders on temple floors, swept away each evening and remade each dawn. When the powder tradition faded, priests transferred the art to paper. Today fewer than twelve living artists practice Sanjhi.", making:[{step:"Paper",desc:"Only handmade paper of specific thickness — machine paper tears."},{step:"Draft",desc:"Composition lightly sketched — a rare concession to planning."},{step:"Cutting",desc:"Small curved scissors cut intricate interior patterns. Each cut irreversible."},{step:"Backing",desc:"Coloured sheet placed behind the cut paper."},{step:"Framing",desc:"Mounted under glass immediately — cannot be stored loose."}], motifKey:"sanjhi" },
];

const MAP_PINS = [
  {id:1,x:235,y:175},{id:2,x:148,y:98},{id:3,x:248,y:300},
  {id:4,x:175,y:310},{id:5,x:298,y:258},{id:6,x:138,y:218},
  {id:7,x:228,y:348},{id:8,x:188,y:368},{id:9,x:195,y:355},
  {id:10,x:152,y:148},{id:11,x:218,y:238},{id:12,x:205,y:188},
];

const PERSONAS = [
  {id:"collector",label:"Collector",icon:"✦",desc:"Building a personal collection of rare Indian crafts.",accent:"#8A1818",bg:"#F8F0EC",filterFn:(c)=>c.survival<70},
  {id:"exporter", label:"Exporter", icon:"🌐",desc:"Sourcing GI-tagged, export-certified crafts at scale.",accent:"#185A1A",bg:"#E8F4E4",filterFn:(c)=>c.export&&c.gi},
  {id:"corporate",label:"Corporate",icon:"◈",desc:"Curating authentic gifts for clients and events.",accent:"#1C4870",bg:"#E4EEF8",filterFn:(c)=>parseInt(c.price.replace(/[^0-9]/g,""))<20000},
  {id:"gallery",  label:"Gallery",  icon:"◻",desc:"Acquiring significant works for exhibition.",accent:"#622A7C",bg:"#F0E8F8",filterFn:(c)=>c.title.includes("Award")||c.title.includes("Padma")},
];

// ── Small helpers ──────────────────────────────────────────
function Btn({ onClick, children, style = {}, onMouseEnter, onMouseLeave, disabled }) {
  return (
    <button onClick={onClick} onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave} disabled={disabled}
      style={{ fontFamily:"inherit", cursor: disabled ? "not-allowed" : "pointer", transition:"all .15s", ...style }}>
      {children}
    </button>
  );
}

function Motif({ craft, style = {} }) {
  return (
    <div style={{ width:"100%", height:"100%", display:"flex", alignItems:"center", justifyContent:"center", ...style }}
      dangerouslySetInnerHTML={{ __html: MOTIFS[craft.motifKey] || "" }} />
  );
}

function SurvivalBar({ score, showLabel = true }) {
  const c = score > 70 ? "#2A7A2A" : score > 50 ? "#8A600A" : "#8A1818";
  const label = score > 70 ? "Thriving" : score > 50 ? "Stable" : "At Risk";
  return (
    <div style={{ display:"flex", alignItems:"center", gap:7 }}>
      <div style={{ width:64, height:3, background:"#E8E4DC", borderRadius:2, overflow:"hidden" }}>
        <div style={{ width:`${score}%`, height:"100%", background:c, borderRadius:2 }} />
      </div>
      {showLabel && <span style={{ fontSize:9, color:c, fontWeight:700, letterSpacing:".08em" }}>{label}</span>}
    </div>
  );
}

// ── Room Visualiser ────────────────────────────────────────
function RoomViz({ craft }) {
  const [room, setRoom] = useState(ROOMS[0]);
  const [frame, setFrame] = useState(FRAMES[2]);
  const [sz, setSz] = useState("medium");
  const [light, setLight] = useState("day");
  const widths = { small:"24%", medium:"38%", large:"54%" };
  const eve = light === "evening";
  const isDark = room.id === "loft" || room.id === "studio";
  return (
    <div style={{ background:T.void, overflow:"hidden" }}>
      <div style={{ position:"relative", height:340, overflow:"hidden", userSelect:"none" }}>
        <div style={{ position:"absolute", inset:0, background:room.wall, transition:"background .7s" }}>
          {!isDark && <div style={{ position:"absolute", inset:0, backgroundImage:`repeating-linear-gradient(90deg,transparent 0,transparent 59px,${room.board}22 60px)`, opacity:.4 }} />}
          <div style={{ position:"absolute", inset:0, background: eve ? `radial-gradient(ellipse at 35% 15%,rgba(255,190,70,.28) 0%,transparent 55%)` : `radial-gradient(ellipse at 25% 0%,rgba(255,248,220,.38) 0%,transparent 50%)`, transition:"all .9s", pointerEvents:"none" }} />
          {eve && <div style={{ position:"absolute", inset:0, background:"rgba(8,4,0,.36)", transition:"background .8s" }} />}
          {eve && <>
            <div style={{ position:"absolute", top:"34%", left:"14%", width:7, height:15, background:"#FFC860", borderRadius:"3px 3px 0 0", boxShadow:"0 0 45px 16px rgba(255,190,60,.18)" }} />
            <div style={{ position:"absolute", top:"34%", right:"14%", width:7, height:15, background:"#FFC860", borderRadius:"3px 3px 0 0", boxShadow:"0 0 45px 16px rgba(255,190,60,.18)" }} />
          </>}
          <div style={{ position:"absolute", top:"21%", left:0, right:0, height:4, background:room.board, opacity:.5, transition:"background .7s" }} />
          <div style={{ position:"absolute", bottom:0, left:0, right:0, height:"31%", background:room.floor, transition:"background .7s" }}>
            {[0,1,2,3].map(i => <div key={i} style={{ position:"absolute", top:i*18, left:0, right:0, height:1, background:room.board, opacity:.3 }} />)}
          </div>
          <div style={{ position:"absolute", bottom:"31%", left:0, right:0, height:6, background:room.board, transition:"background .7s" }} />
          <div style={{ position:"absolute", bottom:"31%", left:"6%", width:"18%", height:22, background:room.board, opacity:.25, borderRadius:"2px 2px 0 0" }} />
          <div style={{ position:"absolute", top:"50%", left:"50%", transform:"translate(-50%,-56%)", width:widths[sz], transition:"width .5s cubic-bezier(.25,.46,.45,.94)" }}>
            <div style={{ width:"100%", aspectRatio:"3/4", border:frame.b, boxShadow:frame.s, outline:frame.o||"none", transition:"all .4s", background:craft.bg, overflow:"hidden" }}>
              <Motif craft={craft} />
              <div style={{ position:"absolute", inset:0, background:"linear-gradient(135deg,rgba(255,255,255,.06) 0%,transparent 42%)", pointerEvents:"none" }} />
            </div>
          </div>
        </div>
      </div>
      <div style={{ padding:"11px 14px", background:"#0E0D0B", display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:9, borderTop:"1px solid #1A1918" }}>
        {[["Room", ROOMS, room.id, setRoom], ["Frame", FRAMES, frame.id, setFrame]].map(([lbl, opts, val, set]) => (
          <div key={lbl}>
            <div style={{ fontSize:8, letterSpacing:".18em", textTransform:"uppercase", color:T.stone, marginBottom:5, fontWeight:600 }}>{lbl}</div>
            <div style={{ display:"flex", gap:3, flexWrap:"wrap" }}>
              {opts.map(o => (
                <Btn key={o.id} onClick={() => set(o)} style={{ padding:"3px 7px", fontSize:9, border:`1px solid ${val===o.id?T.ember:"#252420"}`, background:val===o.id?"#280E04":"transparent", color:val===o.id?T.ember:T.stone, borderRadius:1 }}>{o.label}</Btn>
              ))}
            </div>
          </div>
        ))}
        <div>
          <div style={{ fontSize:8, letterSpacing:".18em", textTransform:"uppercase", color:T.stone, marginBottom:5, fontWeight:600 }}>Size · Light</div>
          <div style={{ display:"flex", gap:3, flexWrap:"wrap" }}>
            {["small","medium","large"].map(s => (
              <Btn key={s} onClick={() => setSz(s)} style={{ padding:"3px 7px", fontSize:9, border:`1px solid ${sz===s?"#4A7A9A":"#252420"}`, background:sz===s?"#0A1E28":"transparent", color:sz===s?"#78B4D4":T.stone, borderRadius:1 }}>{s}</Btn>
            ))}
            {["day","evening"].map(l => (
              <Btn key={l} onClick={() => setLight(l)} style={{ padding:"3px 7px", fontSize:9, border:`1px solid ${light===l?"#4A7A3A":"#252420"}`, background:light===l?"#0A1E0A":"transparent", color:light===l?"#78C458":T.stone, borderRadius:1 }}>{l}</Btn>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── AI Concierge ────────────────────────────────────────────
function Concierge({ craft }) {
  const LANGS = ["English","Hindi","French","Japanese","Arabic","German","Spanish","Mandarin"];
  const QUICK = ["How long did this take?","What do the motifs mean?","Is this a good gift?","How should I care for it?","Can I commission a custom piece?"];
  const [msgs, setMsgs] = useState([{ r:"ai", t:`Welcome. I'm your guide to ${craft.name}. Ask me anything about the craft, artisan, care, or commissioning a custom piece.` }]);
  const [inp, setInp] = useState(""); const [loading, setLoading] = useState(false);
  const [lang, setLang] = useState("English"); const endRef = useRef();
  useEffect(() => { endRef.current?.scrollIntoView({ behavior:"smooth" }); }, [msgs]);

  const send = useCallback((text) => {
    const q = text || inp; if (!q.trim() || loading) return; setInp(""); setLoading(true);
    setMsgs(m => [...m, { r:"user", t:q }]);
    const sys = `You are a refined cultural concierge for Haath representing "${craft.name}" from ${craft.region}. Artisan: ${craft.artisan}. Story: ${craft.story}. Material: ${craft.material}. Price: ${craft.price}. Care: ${craft.care}. Respond in ${lang}. Warm, culturally intelligent. Under 90 words.`;
    callAI(sys, q).then(resp => { setMsgs(m => [...m, { r:"ai", t:resp }]); setLoading(false); });
  }, [inp, loading, craft, lang]);

  return (
    <div style={{ display:"flex", flexDirection:"column", height:360, background:T.void, border:"1px solid #1A1918" }}>
      <div style={{ padding:"9px 13px", borderBottom:"1px solid #181614", display:"flex", justifyContent:"space-between", alignItems:"center", flexShrink:0 }}>
        <div><div style={{ fontSize:8, letterSpacing:".18em", textTransform:"uppercase", color:T.ember, fontWeight:600 }}>Craft Concierge · AI</div><div style={{ fontSize:10, color:T.stone, marginTop:1 }}>Responding in {lang}</div></div>
        <select value={lang} onChange={e => setLang(e.target.value)} style={{ background:"#141210", border:"1px solid #282420", color:T.smoke, fontSize:10, padding:"3px 7px", outline:"none", fontFamily:"inherit" }}>
          {LANGS.map(l => <option key={l}>{l}</option>)}
        </select>
      </div>
      <div style={{ padding:"6px 13px", borderBottom:"1px solid #141210", display:"flex", gap:4, flexWrap:"wrap", flexShrink:0 }}>
        {QUICK.map(q => <Btn key={q} onClick={() => send(q)} style={{ background:"#111", border:"1px solid #222", color:T.stone, padding:"3px 8px", fontSize:9, borderRadius:1, whiteSpace:"nowrap" }}>{q}</Btn>)}
      </div>
      <div style={{ flex:1, overflowY:"auto", padding:"10px 13px", display:"flex", flexDirection:"column", gap:7 }}>
        {msgs.map((m, i) => (
          <div key={i} style={{ display:"flex", justifyContent:m.r==="user"?"flex-end":"flex-start" }}>
            <div style={{ maxWidth:"80%", padding:"8px 11px", background:m.r==="user"?T.ember:"#181614", color:m.r==="user"?"#fff":T.ash, fontSize:12, lineHeight:1.65, borderRadius:1 }}>{m.t}</div>
          </div>
        ))}
        {loading && <div style={{ fontSize:11, color:T.stone, fontStyle:"italic" }}>thinking quietly...</div>}
        <div ref={endRef} />
      </div>
      <div style={{ padding:"8px 13px", borderTop:"1px solid #181614", display:"flex", gap:5, flexShrink:0 }}>
        <input value={inp} onChange={e => setInp(e.target.value)} onKeyDown={e => e.key==="Enter" && send()} placeholder="Ask about meaning, care, gifting, commission…" style={{ flex:1, background:"#0E0D0B", border:"1px solid #282420", color:"#C8C4BC", padding:"7px 10px", fontSize:11, outline:"none", fontFamily:"inherit" }} />
        <Btn onClick={() => send()} style={{ background:T.ember, border:"none", color:"#fff", padding:"7px 13px", fontSize:11, fontWeight:700 }}>→</Btn>
      </div>
    </div>
  );
}

// ── Exhibition Mode ─────────────────────────────────────────
function ExhibitionMode({ craft, onClose }) {
  const LANGS = ["English","Hindi","Odia","Telugu","Kannada","Maithili","Kashmiri","Punjabi","French","Japanese","Arabic"];
  const [lang, setLang] = useState("English"); const [tab, setTab] = useState("story");
  const [inp, setInp] = useState(""); const [resp, setResp] = useState(""); const [loading, setLoading] = useState(false);

  const handleQ = () => {
    if (!inp.trim()) return; setLoading(true);
    callAI(`Exhibition for "${craft.name}" by ${craft.artisan} from ${craft.region}. Story: ${craft.story}. Price: ${craft.price}. Answer buyer question in ${lang} — warm, under 90 words.`, inp)
      .then(r => { setResp(r); setLoading(false); });
  };

  const gen = (type) => {
    setLoading(true); setTab(type);
    const prompts = {
      pitch:`60-second sales pitch for "${craft.name}" by ${craft.artisan}. Story:${craft.story}. Price:${craft.price}. In ${lang}. Emotional, under 120 words.`,
      intro:`45-second intro in ${lang} for "${craft.name}" from ${craft.region}. Artisan:${craft.artisan}. Story:${craft.story}. Artisan reads aloud. Under 100 words.`,
      care:`Care for "${craft.name}" in ${lang}. Material:${craft.material}. Care:${craft.care}. Under 70 words, 3 spoken points.`,
    };
    callAI(prompts[type], `Generate ${type}`).then(r => { setResp(r); setLoading(false); });
  };

  return (
    <div style={{ position:"fixed", inset:0, zIndex:600, background:"#070706", display:"flex", flexDirection:"column", fontFamily:"inherit" }}>
      <div style={{ background:craft.color, padding:"11px 18px", display:"flex", alignItems:"center", justifyContent:"space-between", flexShrink:0 }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <div style={{ width:6, height:6, background:"rgba(255,255,255,.5)", borderRadius:"50%" }} />
          <div>
            <div style={{ fontSize:8, letterSpacing:".18em", textTransform:"uppercase", color:"rgba(255,255,255,.6)" }}>Exhibition Mode · Live</div>
            <div style={{ fontFamily:"Georgia,serif", fontSize:"1.1rem", fontWeight:700, color:"#fff" }}>{craft.name} <span style={{ fontWeight:400, opacity:.65 }}>by {craft.artisan}</span></div>
          </div>
        </div>
        <div style={{ display:"flex", gap:7, alignItems:"center" }}>
          <select value={lang} onChange={e => setLang(e.target.value)} style={{ background:"rgba(0,0,0,.25)", border:"none", color:"#fff", fontSize:10, padding:"4px 9px", outline:"none", fontFamily:"inherit" }}>
            {LANGS.map(l => <option key={l} style={{ color:"#000" }}>{l}</option>)}
          </select>
          <Btn onClick={onClose} style={{ background:"rgba(0,0,0,.3)", border:"none", color:"#fff", width:28, height:28, fontSize:14 }}>✕</Btn>
        </div>
      </div>
      <div style={{ flex:1, overflow:"hidden", display:"grid", gridTemplateColumns:"240px 1fr" }}>
        <div style={{ borderRight:"1px solid #1A1918", padding:13, overflowY:"auto", display:"flex", flexDirection:"column", gap:8 }}>
          <div style={{ aspectRatio:"1", background:`${craft.color}14`, display:"flex", alignItems:"center", justifyContent:"center" }}><Motif craft={craft} /></div>
          {[["Material",craft.material],["Price",`${craft.price} · ${craft.usd}`],["Origin",craft.region],["Year",craft.year]].map(([k,v]) => (
            <div key={k} style={{ background:"#0E0D0B", border:"1px solid #1E1C18", padding:"7px 10px" }}><div style={{ fontSize:8, letterSpacing:".12em", textTransform:"uppercase", color:T.stone, marginBottom:2 }}>{k}</div><div style={{ fontSize:11, color:T.ash }}>{v}</div></div>
          ))}
        </div>
        <div style={{ display:"flex", flexDirection:"column", padding:15, gap:9 }}>
          <div style={{ display:"flex", gap:2, flexShrink:0 }}>
            {[["story","📖 Story"],["qa","💬 Q&A"],["pitch","🎯 Pitch"],["intro","🎤 Intro"],["care","🧼 Care"]].map(([id, label]) => (
              <Btn key={id} onClick={() => { setTab(id); setResp(""); if (id!=="story"&&id!=="qa") gen(id); }} style={{ flex:1, padding:"7px 3px", background:tab===id?craft.color:"#0E0D0B", color:tab===id?"#fff":T.stone, border:`1px solid ${tab===id?craft.color:"#1E1C18"}`, fontSize:9, fontWeight:tab===id?600:400 }}>{label}</Btn>
            ))}
          </div>
          <div style={{ flex:1, background:"#0A0908", border:"1px solid #1A1918", padding:13, overflowY:"auto" }}>
            {loading ? <div style={{ display:"flex", alignItems:"center", gap:8, color:T.stone }}><div style={{ width:11, height:11, border:`2px solid ${craft.color}`, borderTopColor:"transparent", borderRadius:"50%", animation:"spin .8s linear infinite" }} /><span style={{ fontSize:11 }}>Generating in {lang}…</span></div>
              : resp ? <div style={{ fontSize:13, color:T.ash, lineHeight:1.78, whiteSpace:"pre-wrap" }}>{resp}</div>
              : tab==="story" ? <div style={{ fontSize:13, color:T.ash, lineHeight:1.78, fontFamily:"Georgia,serif" }}>{craft.story}</div>
              : <div style={{ fontSize:11, color:T.stone, fontStyle:"italic" }}>{tab==="qa" ? "Type a buyer's question below…" : "Generating…"}</div>}
          </div>
          {tab==="qa" && (
            <div style={{ display:"flex", gap:5, flexShrink:0 }}>
              <input value={inp} onChange={e => setInp(e.target.value)} onKeyDown={e => e.key==="Enter" && handleQ()} placeholder="Type buyer's question in any language…" style={{ flex:1, background:"#0E0D0B", border:"1px solid #282420", color:"#C8C4BC", padding:"8px 11px", fontSize:11, outline:"none", fontFamily:"inherit" }} />
              <Btn onClick={handleQ} style={{ background:craft.color, border:"none", color:"#fff", padding:"8px 14px", fontSize:11, fontWeight:700 }}>Answer →</Btn>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Passport ────────────────────────────────────────────────
function Passport({ craft, onClose }) {
  const date = new Date().toLocaleDateString("en-GB", { day:"numeric", month:"long", year:"numeric" });
  return (
    <div style={{ position:"fixed", inset:0, zIndex:500, background:"rgba(0,0,0,.75)", backdropFilter:"blur(6px)", display:"flex", alignItems:"center", justifyContent:"center", padding:20 }} onClick={onClose}>
      <div style={{ background:T.white, maxWidth:480, width:"100%", boxShadow:"0 40px 100px rgba(0,0,0,.35)", maxHeight:"88vh", overflowY:"auto" }} onClick={e => e.stopPropagation()}>
        <div style={{ background:craft.color, padding:"20px 26px" }}>
          <div style={{ fontSize:7, letterSpacing:".22em", textTransform:"uppercase", color:"rgba(255,255,255,.4)", marginBottom:4 }}>Certificate of Provenance · Haath India</div>
          <div style={{ fontFamily:"Georgia,serif", fontSize:"1.45rem", fontWeight:700, color:"#fff" }}>{craft.name}</div>
          <div style={{ fontSize:10, color:"rgba(255,255,255,.55)", marginTop:3 }}>{craft.region} · {craft.year}</div>
        </div>
        <div style={{ padding:"18px 26px", display:"flex", flexDirection:"column", gap:11 }}>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
            {[["Artisan",craft.artisan],["Village",craft.village],["Material",craft.material],["Technique",craft.type],["Dimensions",craft.dimensions],["Edition",craft.edition]].map(([k,v]) => (
              <div key={k} style={{ borderBottom:`1px solid ${T.fog}`, paddingBottom:7 }}><div style={{ fontSize:7, letterSpacing:".14em", textTransform:"uppercase", color:T.ash, marginBottom:2 }}>{k}</div><div style={{ fontSize:11, color:T.ink, fontWeight:500 }}>{v}</div></div>
            ))}
          </div>
          <div style={{ background:T.fog, padding:"11px 13px", borderLeft:`3px solid ${craft.color}` }}><div style={{ fontSize:7, letterSpacing:".14em", textTransform:"uppercase", color:T.ash, marginBottom:4 }}>Artisan Biography</div><div style={{ fontSize:11, color:T.stone, lineHeight:1.7 }}>{craft.artisan_bio}</div></div>
          <div style={{ background:T.fog, padding:"11px 13px" }}><div style={{ fontSize:7, letterSpacing:".14em", textTransform:"uppercase", color:T.ash, marginBottom:4 }}>Care Instructions</div><div style={{ fontSize:11, color:T.stone, lineHeight:1.7, fontStyle:"italic" }}>{craft.care}</div></div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
            {[["Issue Date",date],["Issued By","Haath · India"],["Title",craft.title],["Survival Index",`${craft.survival}/100`]].map(([k,v]) => (
              <div key={k} style={{ borderBottom:`1px solid ${T.fog}`, paddingBottom:7 }}><div style={{ fontSize:7, letterSpacing:".14em", textTransform:"uppercase", color:T.ash, marginBottom:2 }}>{k}</div><div style={{ fontSize:11, color:T.ink }}>{v}</div></div>
            ))}
          </div>
          <Btn onClick={onClose} style={{ background:T.ink, color:"#fff", border:"none", padding:"10px", fontSize:10, letterSpacing:".12em", textTransform:"uppercase", fontWeight:700 }}>Close</Btn>
        </div>
      </div>
    </div>
  );
}

// ── Commission ──────────────────────────────────────────────
function Commission({ craft, onClose }) {
  const [form, setForm] = useState({ name:"", email:"", occasion:"", size:"", brief:"", budget:"" });
  const [sent, setSent] = useState(false); const [reply, setReply] = useState(""); const [loading, setLoading] = useState(false);
  const submit = () => {
    setLoading(true);
    callAI(`You are ${craft.artisan}, master ${craft.type} from ${craft.village}. A collector sent a commission request. Reply warmly as yourself. Acknowledge their vision, ask one clarifying question, mention lead time. Sign as ${craft.artisan}. Under 90 words.`,
      `Commission from ${form.name}: Occasion:${form.occasion}. Size:${form.size}. Budget:${form.budget}. Vision:${form.brief}`)
      .then(r => { setReply(r); setLoading(false); setSent(true); });
  };
  return (
    <div style={{ position:"fixed", inset:0, zIndex:500, background:"rgba(0,0,0,.72)", backdropFilter:"blur(5px)", display:"flex", alignItems:"center", justifyContent:"center", padding:20 }} onClick={onClose}>
      <div style={{ background:T.white, maxWidth:440, width:"100%", boxShadow:"0 40px 100px rgba(0,0,0,.3)", maxHeight:"90vh", overflowY:"auto" }} onClick={e => e.stopPropagation()}>
        <div style={{ height:4, background:craft.color }} />
        <div style={{ padding:"18px 24px" }}>
          <div style={{ fontSize:8, letterSpacing:".18em", textTransform:"uppercase", color:craft.color, fontWeight:600, marginBottom:3 }}>Commission Request</div>
          <h3 style={{ fontFamily:"Georgia,serif", fontSize:"1.3rem", fontWeight:700, color:T.ink, marginBottom:3 }}>Work with {craft.artisan}</h3>
          <div style={{ fontSize:11, color:T.stone, marginBottom:14 }}>{craft.title} · {craft.village}</div>
          {!sent ? (
            <div style={{ display:"flex", flexDirection:"column", gap:9 }}>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:7 }}>
                {[["Your Name","name",""],["Email","email",""],["Occasion","occasion","Wedding, gift…"],["Size","size","e.g. 24 × 36 in"]].map(([l,k,ph]) => (
                  <div key={k}><div style={{ fontSize:8, letterSpacing:".13em", textTransform:"uppercase", color:T.ash, marginBottom:3 }}>{l}</div><input placeholder={ph} value={form[k]} onChange={e => setForm(f => ({ ...f, [k]:e.target.value }))} style={{ width:"100%", border:`1px solid ${T.silk}`, padding:"7px 9px", fontSize:11, outline:"none", fontFamily:"inherit", color:T.ink, background:T.paper }} /></div>
                ))}
              </div>
              <div><div style={{ fontSize:8, letterSpacing:".13em", textTransform:"uppercase", color:T.ash, marginBottom:4 }}>Budget</div><div style={{ display:"flex", gap:4, flexWrap:"wrap" }}>{["Under ₹15k","₹15k–₹50k","₹50k–₹1.5L","₹1.5L+"].map(b => <Btn key={b} onClick={() => setForm(f => ({ ...f, budget:b }))} style={{ padding:"3px 9px", fontSize:10, border:`1px solid ${form.budget===b?craft.color:T.silk}`, background:form.budget===b?`${craft.color}12`:"transparent", color:form.budget===b?craft.color:T.stone }}>{b}</Btn>)}</div></div>
              <div><div style={{ fontSize:8, letterSpacing:".13em", textTransform:"uppercase", color:T.ash, marginBottom:3 }}>Your Vision</div><textarea value={form.brief} onChange={e => setForm(f => ({ ...f, brief:e.target.value }))} rows={3} placeholder="Colours, themes, the story you want to tell…" style={{ width:"100%", border:`1px solid ${T.silk}`, padding:"7px 9px", fontSize:11, outline:"none", fontFamily:"inherit", color:T.ink, background:T.paper, resize:"none" }} /></div>
              <Btn onClick={submit} disabled={!form.name||!form.email||loading} style={{ background:form.name&&form.email&&!loading?T.ink:"#CCC", color:"#fff", border:"none", padding:"10px", fontSize:10, letterSpacing:".12em", textTransform:"uppercase", fontWeight:700 }}>{loading ? "Sending…" : "Send Request →"}</Btn>
            </div>
          ) : (
            <div>
              <div style={{ background:T.fog, borderLeft:`3px solid ${craft.color}`, padding:"12px 14px", marginBottom:11 }}><div style={{ fontSize:8, letterSpacing:".13em", textTransform:"uppercase", color:T.ash, marginBottom:5 }}>Response from {craft.artisan}</div><div style={{ fontSize:12, color:T.ink, lineHeight:1.75, fontFamily:"Georgia,serif", fontStyle:"italic" }}>{reply}</div></div>
              <Btn onClick={onClose} style={{ width:"100%", background:T.ink, color:"#fff", border:"none", padding:"10px", fontSize:10, letterSpacing:".12em", textTransform:"uppercase", fontWeight:700 }}>Close</Btn>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Craft Quiz ──────────────────────────────────────────────
function CraftQuiz({ onClose, onSelect }) {
  const Qs = [
    { q:"What's your budget?", opts:["Under ₹5,000","₹5,000–₹20,000","₹20,000–₹50,000","₹50,000+"] },
    { q:"Who is this for?", opts:["Myself","As a gift","Corporate gifting","A collection"] },
    { q:"What mood draws you?", opts:["Earthy and ancient","Vivid and geometric","Delicate and spiritual","Bold and sculptural"] },
    { q:"Where will it live?", opts:["Living room wall","Study or office","As wearable art","Display cabinet"] },
    { q:"What matters most?", opts:["Rarity and survival","Artisan story","Export certified","Visual impact"] },
  ];
  const [step, setStep] = useState(0); const [answers, setAnswers] = useState([]);
  const [result, setResult] = useState(null); const [loading, setLoading] = useState(false);

  const pick = (opt) => {
    const newA = [...answers, opt];
    if (step < Qs.length - 1) { setAnswers(newA); setStep(s => s + 1); return; }
    setLoading(true);
    const sys = `You are a craft curator for Haath. Based on buyer answers, recommend the BEST matching craft from: ${CRAFTS.map(c => `${c.name}(${c.state},${c.type},${c.price},survival:${c.survival})`).join("; ")}. Return ONLY valid JSON (no markdown): {"name":"craft name","reason":"one warm sentence why","secondary":"another craft name"}`;
    callAI(sys, `Answers: ${Qs.map((q, i) => `${q.q}: ${newA[i]||"—"}`).join("; ")}`).then(raw => {
      try {
        const j = JSON.parse(raw.replace(/```json|```/g, "").trim());
        const primary = CRAFTS.find(c => c.name.toLowerCase() === j.name?.toLowerCase()) || CRAFTS[0];
        const secondary = CRAFTS.find(c => c.name.toLowerCase() === j.secondary?.toLowerCase());
        setResult({ primary, secondary, reason: j.reason });
      } catch { setResult({ primary:CRAFTS[0], secondary:CRAFTS[1], reason:"Based on your answers, this is our top recommendation." }); }
      setLoading(false);
    });
  };

  return (
    <div style={{ position:"fixed", inset:0, zIndex:500, background:"rgba(0,0,0,.72)", backdropFilter:"blur(6px)", display:"flex", alignItems:"center", justifyContent:"center", padding:20 }} onClick={onClose}>
      <div style={{ background:T.white, maxWidth:480, width:"100%", boxShadow:"0 40px 100px rgba(0,0,0,.32)" }} onClick={e => e.stopPropagation()}>
        <div style={{ background:T.ink, padding:"16px 22px", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <div><div style={{ fontSize:8, letterSpacing:".18em", textTransform:"uppercase", color:T.ember, fontWeight:600, marginBottom:3 }}>Craft Discovery</div><div style={{ fontFamily:"Georgia,serif", fontSize:"1.05rem", color:T.white, fontWeight:700 }}>Find your perfect craft</div></div>
          <Btn onClick={onClose} style={{ background:"rgba(255,255,255,.1)", border:"none", color:"#fff", width:26, height:26, fontSize:13 }}>✕</Btn>
        </div>
        {loading ? (
          <div style={{ padding:"44px 22px", textAlign:"center" }}><div style={{ width:22, height:22, border:`2px solid ${T.silk}`, borderTopColor:T.ember, borderRadius:"50%", animation:"spin .8s linear infinite", margin:"0 auto 12px" }} /><div style={{ fontSize:12, color:T.stone, fontStyle:"italic" }}>Matching you with your craft…</div></div>
        ) : result ? (
          <div style={{ padding:"20px 22px" }}>
            <div style={{ background:result.primary.bg, padding:"14px", marginBottom:11, border:`1px solid ${result.primary.color}22`, display:"flex", gap:12, alignItems:"center" }}>
              <div style={{ width:56, height:56, flexShrink:0 }}><Motif craft={result.primary} /></div>
              <div><div style={{ fontFamily:"Georgia,serif", fontSize:"1.2rem", fontWeight:700, color:T.ink, marginBottom:2 }}>{result.primary.name}</div><div style={{ fontSize:11, color:T.stone, fontStyle:"italic", marginBottom:4 }}>{result.primary.region}</div><div style={{ fontSize:11, color:T.stone, lineHeight:1.6 }}>{result.reason}</div></div>
            </div>
            {result.secondary && <div style={{ fontSize:10, color:T.stone, marginBottom:9 }}>Also consider: <span style={{ fontFamily:"Georgia,serif", fontWeight:600, color:T.ink }}>{result.secondary.name}</span></div>}
            <div style={{ display:"flex", gap:6 }}>
              <Btn onClick={() => { onSelect(result.primary); onClose(); }} style={{ flex:1, background:result.primary.color, color:"#fff", border:"none", padding:"10px", fontSize:10, letterSpacing:".1em", textTransform:"uppercase", fontWeight:700 }}>Explore {result.primary.name} →</Btn>
              <Btn onClick={() => { setResult(null); setStep(0); setAnswers([]); }} style={{ padding:"10px 13px", background:"transparent", color:T.stone, border:`1px solid ${T.silk}`, fontSize:10 }}>Retake</Btn>
            </div>
          </div>
        ) : (
          <div style={{ padding:"20px 22px" }}>
            <div style={{ display:"flex", gap:2, marginBottom:16 }}>
              {Qs.map((_, i) => <div key={i} style={{ flex:1, height:2, background:i<=step?T.ember:T.silk, transition:"background .3s" }} />)}
            </div>
            <div style={{ fontSize:12, color:T.stone, marginBottom:2 }}>Question {step+1} of {Qs.length}</div>
            <div style={{ fontFamily:"Georgia,serif", fontSize:"1.15rem", fontWeight:700, color:T.ink, marginBottom:16, lineHeight:1.3 }}>{Qs[step].q}</div>
            <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
              {Qs[step].opts.map(opt => (
                <Btn key={opt} onClick={() => pick(opt)} style={{ padding:"11px 13px", textAlign:"left", background:T.fog, border:`1px solid ${T.silk}`, color:T.ink, fontSize:12, fontFamily:"Georgia,serif", fontStyle:"italic" }}
                  onMouseEnter={e => { e.currentTarget.style.background = T.white; e.currentTarget.style.borderColor = T.ember; }}
                  onMouseLeave={e => { e.currentTarget.style.background = T.fog; e.currentTarget.style.borderColor = T.silk; }}>{opt}</Btn>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Artisan Portal ──────────────────────────────────────────
function ArtisanPortal() {
  const STEPS = ["Your Details", "Your Craft", "Your Story", "Exhibition Card"];
  const LANGS = ["English","Hindi","Maithili","Kashmiri","Odia","Telugu","Kannada","Punjabi","Gondi","Rajasthani","Marathi","Tamil","Bengali","Urdu"];
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ name:"", village:"", state:"", craft:"", years:"", language:"English", material:"", special:"", price:"" });
  const [story, setStory] = useState(""); const [loading, setLoading] = useState(false);
  const canGen = form.name && form.village && form.craft && form.years && form.special;

  const generateStory = () => {
    setLoading(true); setStep(2);
    callAI(`Generate a beautiful, dignified craft story in ${form.language} for artisan ${form.name} from ${form.village}, ${form.state}. They practice ${form.craft} for ${form.years} years using ${form.material}. Special: ${form.special}. Write in first person. Warm, proud, specific. Under 120 words. Include one ancestral detail and one material detail.`, `Generate story for ${form.name}`)
      .then(s => { setStory(s); setLoading(false); });
  };

  return (
    <div style={{ minHeight:"100vh", background:T.paper, paddingTop:54 }}>
      <div style={{ background:"#0F1812", padding:"28px 48px", borderBottom:"1px solid #1A2818" }}>
        <div style={{ maxWidth:680, margin:"0 auto" }}>
          <div style={{ fontSize:8, letterSpacing:".22em", textTransform:"uppercase", color:"#4A8A3A", fontWeight:600, marginBottom:6 }}>Haath · For Artisans</div>
          <h1 style={{ fontFamily:"Georgia,serif", fontSize:"2rem", fontWeight:700, color:T.white, lineHeight:1.1, marginBottom:7 }}>Tell your story.<br /><span style={{ color:"#6AC45A" }}>In your own words.</span></h1>
          <p style={{ fontSize:12, color:"#7A8A72", lineHeight:1.78, maxWidth:400 }}>Generate your craft story in your language and create a printable Exhibition Card for any fair or mela.</p>
        </div>
      </div>
      <div style={{ maxWidth:680, margin:"0 auto", padding:"36px 48px" }}>
        <div style={{ display:"flex", marginBottom:32, background:T.white, border:`1px solid ${T.silk}` }}>
          {STEPS.map((s, i) => (
            <div key={s} style={{ flex:1, padding:"9px 11px", borderRight:i<STEPS.length-1?`1px solid ${T.silk}`:"none", background:step===i?"#0F1812":step>i?"#1A2818":"transparent" }}>
              <div style={{ fontSize:8, letterSpacing:".1em", textTransform:"uppercase", color:step===i?"#6AC45A":step>i?"#4A7A3A":T.ash, marginBottom:1, fontWeight:600 }}>{i+1}/{STEPS.length}</div>
              <div style={{ fontSize:11, color:step===i?T.white:step>i?"#7AAA6A":T.stone, fontWeight:step===i?600:400 }}>{s}</div>
            </div>
          ))}
        </div>
        {step === 0 && (
          <div>
            <h2 style={{ fontFamily:"Georgia,serif", fontSize:"1.5rem", fontWeight:700, color:T.ink, marginBottom:4 }}>Tell us about yourself</h2>
            <p style={{ fontSize:12, color:T.stone, marginBottom:20, lineHeight:1.7 }}>This appears on your artisan profile and Collector's Passport.</p>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:13, marginBottom:16 }}>
              {[["Your Full Name","name","Sita Devi"],["Your Village","village","Jitwarpur"],["District / State","state","Madhubani, Bihar"],["Years of Practice","years","51"]].map(([l,k,ph]) => (
                <div key={k}><div style={{ fontSize:8, letterSpacing:".13em", textTransform:"uppercase", color:T.ash, marginBottom:3, fontWeight:600 }}>{l}</div><input placeholder={ph} value={form[k]} onChange={e => setForm(f => ({ ...f, [k]:e.target.value }))} style={{ width:"100%", border:`1px solid ${T.silk}`, padding:"8px 10px", fontSize:12, outline:"none", fontFamily:"inherit", color:T.ink, background:T.white }} /></div>
              ))}
            </div>
            <div style={{ marginBottom:16 }}>
              <div style={{ fontSize:8, letterSpacing:".13em", textTransform:"uppercase", color:T.ash, marginBottom:5, fontWeight:600 }}>Language you speak</div>
              <div style={{ display:"flex", flexWrap:"wrap", gap:5 }}>
                {LANGS.map(l => <Btn key={l} onClick={() => setForm(f => ({ ...f, language:l }))} style={{ padding:"4px 9px", fontSize:10, border:`1px solid ${form.language===l?"#4A8A3A":T.silk}`, background:form.language===l?"#0F1812":T.white, color:form.language===l?"#6AC45A":T.stone }}>{l}</Btn>)}
              </div>
            </div>
            <Btn onClick={() => setStep(1)} disabled={!form.name||!form.village||!form.state} style={{ background:form.name&&form.village&&form.state?"#0F1812":"#CCC", color:"#fff", border:"none", padding:"10px 22px", fontSize:10, letterSpacing:".12em", textTransform:"uppercase", fontWeight:700 }}>Next →</Btn>
          </div>
        )}
        {step === 1 && (
          <div>
            <h2 style={{ fontFamily:"Georgia,serif", fontSize:"1.5rem", fontWeight:700, color:T.ink, marginBottom:4 }}>About your craft</h2>
            <p style={{ fontSize:12, color:T.stone, marginBottom:20, lineHeight:1.7 }}>The more you share, the richer your story will be.</p>
            <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
              {[["Name of your craft","craft","Madhubani painting"],["Main materials used","material","Natural pigments, handmade paper"],["Price of a typical piece","price","₹12,000"]].map(([l,k,ph]) => (
                <div key={k}><div style={{ fontSize:8, letterSpacing:".13em", textTransform:"uppercase", color:T.ash, marginBottom:3, fontWeight:600 }}>{l}</div><input placeholder={ph} value={form[k]} onChange={e => setForm(f => ({ ...f, [k]:e.target.value }))} style={{ width:"100%", border:`1px solid ${T.silk}`, padding:"8px 10px", fontSize:12, outline:"none", fontFamily:"inherit", color:T.ink, background:T.white }} /></div>
              ))}
              <div><div style={{ fontSize:8, letterSpacing:".13em", textTransform:"uppercase", color:T.ash, marginBottom:3, fontWeight:600 }}>One special thing about your craft</div><textarea value={form.special} onChange={e => setForm(f => ({ ...f, special:e.target.value }))} rows={3} placeholder="e.g. My grandmother began this. Every colour is ground fresh each morning…" style={{ width:"100%", border:`1px solid ${T.silk}`, padding:"8px 10px", fontSize:12, outline:"none", fontFamily:"inherit", color:T.ink, background:T.white, resize:"none" }} /></div>
            </div>
            <div style={{ display:"flex", gap:7, marginTop:16 }}>
              <Btn onClick={() => setStep(0)} style={{ background:"transparent", color:T.stone, border:`1px solid ${T.silk}`, padding:"9px 16px", fontSize:10 }}>← Back</Btn>
              <Btn onClick={generateStory} disabled={!canGen} style={{ background:canGen?"#0F1812":"#CCC", color:"#fff", border:"none", padding:"9px 20px", fontSize:10, letterSpacing:".12em", textTransform:"uppercase", fontWeight:700 }}>Generate My Story →</Btn>
            </div>
          </div>
        )}
        {step === 2 && (
          <div>
            <h2 style={{ fontFamily:"Georgia,serif", fontSize:"1.5rem", fontWeight:700, color:T.ink, marginBottom:4 }}>Your craft story</h2>
            {loading ? (
              <div style={{ padding:"40px", textAlign:"center", background:T.fog, border:`1px solid ${T.silk}`, marginTop:14 }}>
                <div style={{ width:20, height:20, border:`2px solid ${T.silk}`, borderTopColor:"#4A8A3A", borderRadius:"50%", animation:"spin .8s linear infinite", margin:"0 auto 11px" }} />
                <div style={{ fontSize:12, color:T.stone, fontStyle:"italic" }}>Writing your story in {form.language}…</div>
              </div>
            ) : (
              <>
                <div style={{ padding:"18px", background:"#0F1812", border:"1px solid #1A2818", marginTop:14, marginBottom:13 }}>
                  <div style={{ fontSize:8, letterSpacing:".13em", textTransform:"uppercase", color:"#4A8A3A", marginBottom:9, fontWeight:600 }}>{form.name} · {form.craft} · {form.village}</div>
                  <div style={{ fontFamily:"Georgia,serif", fontSize:"1rem", color:"#B8CCB0", lineHeight:1.88, fontStyle:"italic", whiteSpace:"pre-wrap" }}>{story}</div>
                </div>
                <div style={{ display:"flex", gap:6 }}>
                  <Btn onClick={generateStory} style={{ background:"transparent", color:T.stone, border:`1px solid ${T.silk}`, padding:"9px 14px", fontSize:10 }}>Regenerate</Btn>
                  <Btn onClick={() => setStep(3)} style={{ background:"#0F1812", color:"#fff", border:"none", padding:"9px 20px", fontSize:10, letterSpacing:".12em", textTransform:"uppercase", fontWeight:700 }}>Create Exhibition Card →</Btn>
                </div>
              </>
            )}
          </div>
        )}
        {step === 3 && (
          <div>
            <h2 style={{ fontFamily:"Georgia,serif", fontSize:"1.5rem", fontWeight:700, color:T.ink, marginBottom:4 }}>Your Exhibition Card</h2>
            <p style={{ fontSize:12, color:T.stone, marginBottom:18, lineHeight:1.7 }}>Print and display at any craft fair, mela, or exhibition.</p>
            <div style={{ maxWidth:380, border:"1px solid #CCC", boxShadow:"0 8px 28px rgba(0,0,0,.1)", marginBottom:16 }}>
              <div style={{ background:T.ink, padding:"15px 18px" }}>
                <div style={{ fontSize:7, letterSpacing:".2em", textTransform:"uppercase", color:"rgba(255,255,255,.4)", marginBottom:4 }}>Haath · India's Living Craft Heritage</div>
                <div style={{ fontFamily:"Georgia,serif", fontSize:"1.35rem", fontWeight:700, color:T.white, lineHeight:1.1 }}>{form.craft || "Your Craft"}</div>
                <div style={{ fontSize:10, color:"rgba(255,255,255,.55)", marginTop:3 }}>{form.village}, {form.state}</div>
              </div>
              <div style={{ padding:"15px 18px", background:T.white }}>
                <div style={{ marginBottom:11 }}><div style={{ fontSize:7, letterSpacing:".15em", textTransform:"uppercase", color:T.ash, marginBottom:2 }}>Artisan</div><div style={{ fontFamily:"Georgia,serif", fontSize:"1rem", fontWeight:700, color:T.ink }}>{form.name || "Your Name"}</div><div style={{ fontSize:10, color:T.stone }}>{form.years} years of practice</div></div>
                <div style={{ marginBottom:11 }}><div style={{ fontSize:7, letterSpacing:".15em", textTransform:"uppercase", color:T.ash, marginBottom:2 }}>Material</div><div style={{ fontSize:11, color:T.ink }}>{form.material || "Your materials"}</div></div>
                {story && <div style={{ marginBottom:11, padding:"8px 10px", background:T.fog, borderLeft:`3px solid ${T.ember}` }}><div style={{ fontSize:10, color:T.stone, lineHeight:1.65, fontStyle:"italic" }}>"{story.slice(0,100)}…"</div></div>}
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", paddingTop:9, borderTop:`1px solid ${T.silk}` }}>
                  <div><div style={{ fontSize:7, letterSpacing:".09em", textTransform:"uppercase", color:T.ash, marginBottom:1 }}>Price from</div><div style={{ fontFamily:"Georgia,serif", fontSize:"1.1rem", fontWeight:700, color:T.ink }}>{form.price || "₹ —"}</div></div>
                  <div style={{ fontSize:8, letterSpacing:".06em", textTransform:"uppercase", color:T.stone, textAlign:"right", lineHeight:1.4 }}>haath<br />india</div>
                </div>
              </div>
            </div>
            <div style={{ display:"flex", gap:6 }}>
              <Btn onClick={() => { setStep(0); setForm({ name:"",village:"",state:"",craft:"",years:"",language:"English",material:"",special:"",price:"" }); setStory(""); }} style={{ background:"transparent", color:T.stone, border:`1px solid ${T.silk}`, padding:"9px 14px", fontSize:10 }}>Start Over</Btn>
            </div>
            <div style={{ marginTop:18, padding:"13px 15px", background:"#EAF2E4", border:"1px solid #C4D8BC", borderLeft:"3px solid #4A8A3A" }}>
              <div style={{ fontSize:11, color:"#2A6020", lineHeight:1.7 }}><strong>Next steps:</strong> Share your card photo at <span style={{ fontWeight:600 }}>hello@haath.india</span> to publish your full profile for international buyers.</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Buyer Portal ────────────────────────────────────────────
function BuyerPortal({ onCraftSelect }) {
  const [persona, setPersona] = useState(null); const [hov, setHov] = useState(null);
  const [aiResp, setAiResp] = useState(""); const [loading, setLoading] = useState(false);
  const activeP = PERSONAS.find(p => p.id === persona);
  const filtered = persona ? CRAFTS.filter(activeP.filterFn) : [];

  const ask = (q) => {
    if (!q.trim()) return; setLoading(true);
    callAI(`You are Haath's buyer assistant. A ${activeP?.label||"buyer"} asks about Indian handicrafts. Catalogue: ${CRAFTS.map(c=>`${c.name}(${c.state},${c.price},export:${c.export},GI:${c.gi},survival:${c.survival})`).join("; ")}. Answer helpfully. Under 90 words. Name specific crafts.`, q)
      .then(r => { setAiResp(r); setLoading(false); });
  };

  if (!persona) return (
    <div style={{ minHeight:"100vh", background:T.paper, paddingTop:54 }}>
      <div style={{ background:T.void, padding:"32px 48px", borderBottom:"1px solid #1A1918" }}>
        <div style={{ maxWidth:680, margin:"0 auto" }}>
          <div style={{ fontSize:8, letterSpacing:".22em", textTransform:"uppercase", color:T.ember, fontWeight:600, marginBottom:6 }}>Haath · For Buyers</div>
          <h1 style={{ fontFamily:"Georgia,serif", fontSize:"2rem", fontWeight:700, color:T.white, lineHeight:1.1 }}>Who are you<br />buying for?</h1>
        </div>
      </div>
      <div style={{ maxWidth:680, margin:"0 auto", padding:"32px 48px" }}>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:1, background:T.silk }}>
          {PERSONAS.map(p => (
            <div key={p.id} onMouseEnter={() => setHov(p.id)} onMouseLeave={() => setHov(null)} onClick={() => setPersona(p.id)}
              style={{ padding:"22px", background:hov===p.id?p.bg:T.white, cursor:"pointer", transition:"all .2s" }}>
              <div style={{ fontSize:20, marginBottom:9, color:p.accent }}>{p.icon}</div>
              <div style={{ fontFamily:"Georgia,serif", fontSize:"1.1rem", fontWeight:700, color:T.ink, marginBottom:5 }}>{p.label}</div>
              <div style={{ fontSize:12, color:T.stone, lineHeight:1.7, marginBottom:11 }}>{p.desc}</div>
              <div style={{ fontSize:10, color:p.accent, letterSpacing:".09em", textTransform:"uppercase", fontWeight:700, opacity:hov===p.id?1:0, transition:"opacity .18s" }}>Enter →</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight:"100vh", background:T.paper, paddingTop:54 }}>
      <div style={{ background:activeP.bg, borderBottom:`1px solid ${activeP.accent}20`, padding:"20px 48px" }}>
        <div style={{ maxWidth:880, margin:"0 auto", display:"flex", justifyContent:"space-between", alignItems:"center", gap:10, flexWrap:"wrap" }}>
          <div><div style={{ fontSize:9, letterSpacing:".18em", textTransform:"uppercase", color:activeP.accent, fontWeight:600, marginBottom:4 }}>{activeP.icon} {activeP.label} Portal</div><h2 style={{ fontFamily:"Georgia,serif", fontSize:"1.6rem", fontWeight:700, color:T.ink }}>{activeP.desc}</h2><p style={{ fontSize:11, color:T.stone, marginTop:3 }}>{filtered.length} crafts curated for your brief</p></div>
          <Btn onClick={() => setPersona(null)} style={{ background:"transparent", color:T.stone, border:`1px solid ${T.silk}`, padding:"7px 13px", fontSize:10 }}>← Change</Btn>
        </div>
      </div>
      <div style={{ maxWidth:880, margin:"0 auto", padding:"24px 48px" }}>
        <div style={{ marginBottom:22, padding:"13px 15px", background:T.white, border:`1px solid ${T.silk}` }}>
          <div style={{ fontSize:8, letterSpacing:".14em", textTransform:"uppercase", color:activeP.accent, fontWeight:600, marginBottom:6 }}>AI Buyer Assistant</div>
          <div style={{ display:"flex", gap:6, marginBottom:aiResp?8:0 }}>
            <input id="buyerInp" onKeyDown={e => { if(e.key==="Enter"&&e.target.value){ask(e.target.value);e.target.value="";} }} placeholder={persona==="exporter"?"Ask about GI certification, export docs…":persona==="corporate"?"Ask about bulk gifting, packaging…":"Ask about rarity, provenance, authentication…"} style={{ flex:1, border:`1px solid ${T.silk}`, padding:"8px 10px", fontSize:12, outline:"none", fontFamily:"inherit", color:T.ink, background:T.fog }} />
            <Btn onClick={() => { const el=document.getElementById("buyerInp"); if(el&&el.value){ask(el.value);el.value="";} }} style={{ background:activeP.accent, color:"#fff", border:"none", padding:"8px 13px", fontSize:11, fontWeight:700 }}>Ask →</Btn>
          </div>
          {loading && <div style={{ fontSize:11, color:T.stone, fontStyle:"italic" }}>Consulting catalogue…</div>}
          {aiResp && <div style={{ fontSize:12, color:T.ink, lineHeight:1.7, padding:"8px 10px", background:activeP.bg, borderLeft:`3px solid ${activeP.accent}` }}>{aiResp}</div>}
        </div>
        <div style={{ fontSize:8, letterSpacing:".15em", textTransform:"uppercase", color:T.ash, marginBottom:11, fontWeight:600 }}>Curated for you · {filtered.length} pieces</div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(195px,1fr))", gap:1, background:T.silk }}>
          {filtered.map(c => <CraftCard key={c.id} craft={c} onClick={onCraftSelect} accent={activeP.accent} />)}
        </div>
      </div>
    </div>
  );
}

// ── India Map ───────────────────────────────────────────────
function IndiaMap({ onSelect }) {
  const [hov, setHov] = useState(null);
  const hovCraft = hov ? CRAFTS.find(c => c.id === hov) : null;
  const indiaPath = "M148,48 L162,44 L178,50 L188,48 L198,55 L208,52 L218,60 L224,72 L220,85 L226,92 L230,108 L228,120 L235,132 L240,145 L238,160 L244,172 L248,186 L252,200 L248,215 L244,228 L240,242 L234,255 L226,265 L218,275 L210,285 L202,295 L195,310 L188,325 L180,340 L172,355 L164,368 L155,378 L145,385 L135,378 L126,368 L118,355 L112,340 L106,325 L100,310 L92,298 L85,288 L78,278 L72,265 L68,250 L66,235 L68,220 L72,206 L70,192 L72,178 L76,165 L80,152 L82,138 L78,126 L76,114 L80,102 L86,92 L92,82 L98,72 L106,62 L114,55 L124,50 L136,46 Z";
  return (
    <div style={{ background:T.fog, padding:"52px 48px", borderTop:`1px solid ${T.silk}` }}>
      <div style={{ maxWidth:880, margin:"0 auto", display:"grid", gridTemplateColumns:"1fr 1fr", gap:48, alignItems:"center" }}>
        <div>
          <div style={{ fontSize:8, letterSpacing:".2em", textTransform:"uppercase", color:T.ember, fontWeight:600, marginBottom:7 }}>Origin Map</div>
          <h2 style={{ fontFamily:"Georgia,serif", fontSize:"1.8rem", fontWeight:700, color:T.ink, lineHeight:1.1, marginBottom:11 }}>Every craft rooted<br />in a specific soil.</h2>
          <p style={{ fontSize:12, color:T.stone, lineHeight:1.78, marginBottom:18 }}>Each tradition belongs to a geography — the river, the forest, the altitude, the mineral in the mud. You cannot move Bidriware away from Bidar's fort soil.</p>
          {hovCraft ? (
            <div style={{ padding:"13px 15px", background:T.white, border:`1px solid ${T.silk}`, borderLeft:`3px solid ${hovCraft.color}` }}>
              <div style={{ fontSize:8, letterSpacing:".09em", textTransform:"uppercase", color:hovCraft.color, fontWeight:600, marginBottom:2 }}>{hovCraft.state}</div>
              <div style={{ fontFamily:"Georgia,serif", fontSize:"1.05rem", fontWeight:700, color:T.ink, marginBottom:2 }}>{hovCraft.name}</div>
              <div style={{ fontSize:11, color:T.stone, fontStyle:"italic", marginBottom:6 }}>{hovCraft.subtitle}</div>
              <SurvivalBar score={hovCraft.survival} />
              <Btn onClick={() => onSelect(hovCraft)} style={{ marginTop:8, background:hovCraft.color, color:"#fff", border:"none", padding:"5px 11px", fontSize:9, letterSpacing:".09em", textTransform:"uppercase", fontWeight:700 }}>View Craft →</Btn>
            </div>
          ) : <div style={{ fontSize:11, color:T.ash, fontStyle:"italic" }}>Hover a pin to explore its craft.</div>}
        </div>
        <div style={{ display:"flex", justifyContent:"center" }}>
          <svg width="300" height="380" viewBox="40 30 280 380" style={{ overflow:"visible" }}>
            <defs><filter id="ms"><feDropShadow dx="0" dy="3" stdDeviation="6" floodOpacity=".1" /></filter></defs>
            <path d={indiaPath} fill={T.silk} stroke={T.ash} strokeWidth="1.5" filter="url(#ms)" opacity=".9" />
            {MAP_PINS.map(pin => {
              const craft = CRAFTS.find(c => c.id === pin.id); const isH = hov === pin.id;
              return craft ? (
                <g key={pin.id} style={{ cursor:"pointer" }} onMouseEnter={() => setHov(pin.id)} onMouseLeave={() => setHov(null)} onClick={() => onSelect(craft)}>
                  <circle cx={pin.x} cy={pin.y} r={isH?14:10} fill={craft.color} opacity={isH?.2:.1} />
                  <circle cx={pin.x} cy={pin.y} r={isH?5.5:4} fill={craft.color} />
                  <circle cx={pin.x} cy={pin.y} r={isH?5.5:4} fill="none" stroke="#fff" strokeWidth="1.2" />
                  {isH && <text x={pin.x} y={pin.y-12} textAnchor="middle" fontSize="9" fill={craft.color} fontWeight="700" fontFamily="sans-serif">{craft.name}</text>}
                </g>
              ) : null;
            })}
          </svg>
        </div>
      </div>
    </div>
  );
}

// ── Craft Card ──────────────────────────────────────────────
function CraftCard({ craft, onClick, accent }) {
  const [hov, setHov] = useState(false);
  return (
    <div onClick={() => onClick(craft)} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ cursor:"pointer", background:T.white, display:"flex", flexDirection:"column", transition:"all .25s", transform:hov?"translateY(-2px)":"none", boxShadow:hov?"0 8px 28px rgba(0,0,0,.07)":"none" }}>
      <div style={{ aspectRatio:"4/3", background:hov?craft.bg:T.fog, display:"flex", alignItems:"center", justifyContent:"center", overflow:"hidden", position:"relative", transition:"background .32s" }}>
        <div style={{ width:"68%", height:"68%", transition:"transform .32s", transform:`scale(${hov?1.05:1})` }}><Motif craft={craft} /></div>
        {craft.endangered && <div style={{ position:"absolute", top:7, left:7, fontSize:8, padding:"2px 7px", background:"#8A1818", color:"#fff", letterSpacing:".09em", textTransform:"uppercase", fontWeight:700 }}>Endangered</div>}
        {craft.gi && <div style={{ position:"absolute", top:7, right:7, fontSize:8, padding:"2px 7px", background:`${craft.color}CC`, color:"#fff", letterSpacing:".06em", fontWeight:600 }}>GI</div>}
      </div>
      <div style={{ height:3, background:accent||craft.color }} />
      <div style={{ padding:"11px 13px 14px", flex:1, display:"flex", flexDirection:"column" }}>
        <div style={{ fontSize:8, letterSpacing:".14em", textTransform:"uppercase", color:accent||craft.color, fontWeight:600, marginBottom:2 }}>{craft.state} · {craft.type}</div>
        <div style={{ fontFamily:"Georgia,serif", fontSize:"1rem", fontWeight:700, color:T.ink, marginBottom:2, lineHeight:1.15 }}>{craft.name}</div>
        <div style={{ fontSize:10, color:T.stone, fontStyle:"italic", marginBottom:7, lineHeight:1.45, flex:1 }}>{craft.subtitle}</div>
        <SurvivalBar score={craft.survival} />
        <div style={{ marginTop:8, paddingTop:7, borderTop:`1px solid ${T.fog}`, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <div style={{ fontSize:12, color:T.ink, fontWeight:600 }}>{craft.price}</div>
          <div style={{ fontSize:9, color:accent||craft.color, letterSpacing:".09em", textTransform:"uppercase", fontWeight:700, opacity:hov?1:0, transition:"opacity .18s" }}>Explore →</div>
        </div>
      </div>
    </div>
  );
}

// ── Craft Page ──────────────────────────────────────────────
function CraftPage({ craft, onBack }) {
  const [tab, setTab] = useState("story");
  const [showPass, setShowPass] = useState(false);
  const [showComm, setShowComm] = useState(false);
  const [showExhib, setShowExhib] = useState(false);
  return (
    <div style={{ background:T.paper, minHeight:"100vh", paddingTop:54 }}>
      {showPass && <Passport craft={craft} onClose={() => setShowPass(false)} />}
      {showComm && <Commission craft={craft} onClose={() => setShowComm(false)} />}
      {showExhib && <ExhibitionMode craft={craft} onClose={() => setShowExhib(false)} />}
      <div style={{ padding:"11px 40px", borderBottom:`1px solid ${T.silk}`, background:T.white, display:"flex", alignItems:"center", gap:8 }}>
        <Btn onClick={onBack} style={{ background:"none", border:`1px solid ${T.silk}`, color:T.stone, padding:"4px 11px", fontSize:10, letterSpacing:".08em" }}>← Collection</Btn>
        <span style={{ fontSize:10, color:T.ash }}>/ {craft.state} / {craft.name}</span>
        <div style={{ marginLeft:"auto", display:"flex", gap:4 }}>
          {craft.endangered && <span style={{ fontSize:8, background:"#8A1818", color:"#fff", padding:"2px 7px", letterSpacing:".08em", textTransform:"uppercase", fontWeight:700 }}>Endangered</span>}
          {craft.gi && <span style={{ fontSize:8, background:`${craft.color}18`, color:craft.color, border:`1px solid ${craft.color}28`, padding:"2px 7px", letterSpacing:".07em", textTransform:"uppercase", fontWeight:600 }}>GI Tagged</span>}
          {craft.export && <span style={{ fontSize:8, background:"#E4F2DC", color:"#2A7020", border:"1px solid #C4E4C4", padding:"2px 7px", letterSpacing:".07em", fontWeight:600 }}>Export Ready</span>}
        </div>
      </div>
      <div style={{ maxWidth:960, margin:"0 auto", padding:"40px 40px" }}>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:52, marginBottom:56 }}>
          <div>
            <div style={{ aspectRatio:"3/4", background:craft.bg, display:"flex", alignItems:"center", justifyContent:"center", marginBottom:7 }}><Motif craft={craft} /></div>
            <div style={{ display:"flex", gap:4 }}>
              {[0,1,2].map(i => <div key={i} style={{ flex:1, aspectRatio:"1", background:i===0?craft.bg:T.fog, border:i===0?`2px solid ${craft.color}`:`1px solid ${T.silk}`, opacity:i===0?1:.35, display:"flex", alignItems:"center", justifyContent:"center" }}>{i===0&&<Motif craft={craft} />}</div>)}
            </div>
          </div>
          <div>
            <div style={{ fontSize:8, letterSpacing:".18em", textTransform:"uppercase", color:craft.color, fontWeight:600, marginBottom:6 }}>{craft.state} · {craft.year}</div>
            <h1 style={{ fontFamily:"Georgia,serif", fontSize:"2.5rem", fontWeight:700, color:T.ink, lineHeight:1.02, letterSpacing:"-.02em", marginBottom:5 }}>{craft.name}</h1>
            <div style={{ fontFamily:"Georgia,serif", fontSize:"1rem", color:T.stone, fontStyle:"italic", marginBottom:20 }}>"{craft.subtitle}"</div>
            <div style={{ marginBottom:16, padding:"10px 12px", background:T.fog, border:`1px solid ${T.silk}` }}>
              <div style={{ fontSize:8, letterSpacing:".15em", textTransform:"uppercase", color:T.ash, marginBottom:4 }}>100-Year Survival Index</div>
              <SurvivalBar score={craft.survival} />
              <div style={{ fontSize:11, color:T.stone, marginTop:4, lineHeight:1.6 }}>{craft.survival>70?"Growing — more artisans learning than leaving.":craft.survival>50?"Stable, but needs active engagement.":"⚠ Critically endangered."}</div>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:1, background:T.silk, marginBottom:16 }}>
              {[["Material",craft.material],["Technique",craft.type],["Language",craft.language],["Dimensions",craft.dimensions]].map(([k,v]) => (
                <div key={k} style={{ background:T.paper, padding:"8px 10px" }}><div style={{ fontSize:7, letterSpacing:".14em", textTransform:"uppercase", color:T.ash, marginBottom:1, fontWeight:600 }}>{k}</div><div style={{ fontSize:11, color:T.ink, fontWeight:500, lineHeight:1.35 }}>{v}</div></div>
              ))}
            </div>
            <div style={{ padding:"11px 13px", background:T.white, border:`1px solid ${T.silk}`, marginBottom:16 }}>
              <div style={{ fontSize:7, letterSpacing:".15em", textTransform:"uppercase", color:T.ash, marginBottom:3 }}>Lead Artisan</div>
              <div style={{ fontFamily:"Georgia,serif", fontSize:"1rem", color:T.ink, fontWeight:700 }}>{craft.artisan}</div>
              <div style={{ fontSize:11, color:T.stone, marginTop:2 }}>{craft.title}</div>
              <div style={{ fontSize:10, color:T.ash, marginTop:1 }}>{craft.village}</div>
            </div>
            <div style={{ display:"flex", alignItems:"baseline", gap:9, marginBottom:16, paddingBottom:14, borderBottom:`1px solid ${T.silk}` }}>
              <div style={{ fontFamily:"Georgia,serif", fontSize:"1.65rem", fontWeight:700, color:T.ink }}>{craft.price}</div>
              <div style={{ fontSize:11, color:T.stone }}>{craft.usd} · {craft.edition}</div>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:5, marginBottom:5 }}>
              <Btn onClick={() => setShowComm(true)} style={{ background:T.ink, color:"#fff", border:"none", padding:"10px", fontSize:10, letterSpacing:".11em", textTransform:"uppercase", fontWeight:700 }}>Commission a Piece</Btn>
              <Btn onClick={() => setShowPass(true)} style={{ background:"transparent", color:T.stone, border:`1px solid ${T.silk}`, padding:"10px", fontSize:10, letterSpacing:".09em", textTransform:"uppercase" }}>View Passport</Btn>
            </div>
            <Btn onClick={() => setShowExhib(true)} style={{ width:"100%", background:`${craft.color}12`, color:craft.color, border:`1px solid ${craft.color}28`, padding:"9px", fontSize:10, letterSpacing:".09em", textTransform:"uppercase", fontWeight:600 }}>🎪 Exhibition Mode</Btn>
          </div>
        </div>
        <div style={{ borderBottom:`1px solid ${T.silk}`, marginBottom:32, display:"flex" }}>
          {[["story","The Story"],["making","How It's Made"],["room","In Your Space"],["artisan","The Artisan"],["concierge","Concierge"]].map(([id,label]) => (
            <Btn key={id} onClick={() => setTab(id)} style={{ padding:"10px 18px", fontSize:10, letterSpacing:".1em", textTransform:"uppercase", background:"none", border:"none", borderBottom:tab===id?`2px solid ${T.ink}`:"2px solid transparent", color:tab===id?T.ink:T.smoke, fontWeight:tab===id?700:400, transition:"all .12s" }}>{label}</Btn>
          ))}
        </div>
        <div>
          {tab==="story" && (
            <div style={{ display:"grid", gridTemplateColumns:"5fr 3fr", gap:40 }}>
              <div>
                <blockquote style={{ fontFamily:"Georgia,serif", fontSize:"1.05rem", color:T.stone, fontStyle:"italic", lineHeight:1.8, marginBottom:18, borderLeft:`3px solid ${craft.color}`, paddingLeft:13, marginLeft:0 }}>"{craft.story_short}"</blockquote>
                <p style={{ fontSize:"1rem", color:T.ink, lineHeight:1.88, fontFamily:"Georgia,serif" }}>{craft.story}</p>
              </div>
              <div style={{ display:"flex", flexDirection:"column", gap:1, background:T.silk, height:"fit-content" }}>
                {[["Origin",craft.year],["Region",craft.region],["Language",craft.language],["Weight",craft.weight],["Edition",craft.edition],["Care",craft.care]].map(([k,v]) => (
                  <div key={k} style={{ background:T.fog, padding:"9px 11px" }}><div style={{ fontSize:7, letterSpacing:".13em", textTransform:"uppercase", color:T.ash, marginBottom:2, fontWeight:600 }}>{k}</div><div style={{ fontSize:11, color:T.ink, lineHeight:1.5 }}>{v}</div></div>
                ))}
              </div>
            </div>
          )}
          {tab==="making" && (
            <div style={{ maxWidth:580 }}>
              <div style={{ fontFamily:"Georgia,serif", fontSize:"1.15rem", color:T.ink, marginBottom:4 }}>From raw material to finished piece.</div>
              <div style={{ fontSize:12, color:T.stone, marginBottom:22, lineHeight:1.65 }}>The making of {craft.name} is inseparable from its meaning.</div>
              {craft.making.map((s, i) => (
                <div key={s.step} style={{ display:"flex", gap:16, paddingBottom:20 }}>
                  <div style={{ display:"flex", flexDirection:"column", alignItems:"center", flexShrink:0 }}>
                    <div style={{ width:22, height:22, background:craft.color, display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontSize:10, fontWeight:700 }}>{i+1}</div>
                    {i < craft.making.length-1 && <div style={{ width:1, flex:1, background:T.silk, marginTop:3 }} />}
                  </div>
                  <div style={{ paddingTop:2, paddingBottom:16 }}>
                    <div style={{ fontSize:10, fontWeight:700, color:T.ink, letterSpacing:".07em", textTransform:"uppercase", marginBottom:3 }}>{s.step}</div>
                    <div style={{ fontSize:13, color:T.stone, lineHeight:1.7 }}>{s.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
          {tab==="room" && (
            <div><div style={{ fontFamily:"Georgia,serif", fontSize:"1.15rem", color:T.ink, marginBottom:3 }}>See it in your space.</div><div style={{ fontSize:12, color:T.stone, marginBottom:14 }}>Choose room, frame, size and light to visualise {craft.name} exactly where it will live.</div><RoomViz craft={craft} /></div>
          )}
          {tab==="artisan" && (
            <div style={{ display:"grid", gridTemplateColumns:"1fr 2fr", gap:40 }}>
              <div>
                <div style={{ aspectRatio:"1", background:craft.bg, display:"flex", alignItems:"center", justifyContent:"center", marginBottom:10 }}><Motif craft={craft} /></div>
                <div style={{ fontFamily:"Georgia,serif", fontSize:"1rem", fontWeight:700, color:T.ink }}>{craft.artisan}</div>
                <div style={{ fontSize:11, color:T.stone, marginTop:2 }}>{craft.title}</div>
                <div style={{ fontSize:10, color:T.ash, marginTop:1, marginBottom:10 }}>{craft.village}</div>
                {craft.export && <div style={{ fontSize:9, padding:"2px 8px", background:"#E4F2DC", color:"#2A7020", border:"1px solid #B8D8A8", letterSpacing:".08em", fontWeight:600, marginBottom:4, display:"inline-block" }}>✓ Export Ready</div>}
                {craft.gi && <div style={{ fontSize:9, padding:"2px 8px", background:`${craft.color}10`, color:craft.color, border:`1px solid ${craft.color}20`, letterSpacing:".08em", fontWeight:600, display:"inline-block" }}>✓ GI Tagged</div>}
              </div>
              <div>
                <p style={{ fontFamily:"Georgia,serif", fontSize:"1rem", color:T.ink, lineHeight:1.88, marginBottom:18 }}>{craft.artisan_bio}</p>
                <div style={{ padding:"13px 15px", background:T.fog, border:`1px solid ${T.silk}`, borderLeft:`3px solid ${craft.color}`, marginBottom:14 }}><p style={{ fontSize:12, color:T.stone, lineHeight:1.75 }}>{craft.story}</p></div>
                <Btn onClick={() => setShowComm(true)} style={{ background:T.ink, color:"#fff", border:"none", padding:"9px 16px", fontSize:10, letterSpacing:".11em", textTransform:"uppercase", fontWeight:700 }}>Commission {craft.artisan} →</Btn>
              </div>
            </div>
          )}
          {tab==="concierge" && (
            <div><div style={{ fontFamily:"Georgia,serif", fontSize:"1.15rem", color:T.ink, marginBottom:3 }}>Your personal craft guide.</div><div style={{ fontSize:12, color:T.stone, marginBottom:13 }}>Ask in any language — care, symbolism, gifting, commission, placement.</div><Concierge craft={craft} /></div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Hero ────────────────────────────────────────────────────
function Hero({ onExplore, onQuiz }) {
  const [idx, setIdx] = useState(0); const [vis, setVis] = useState(true);
  useEffect(() => {
    const t = setInterval(() => { setVis(false); setTimeout(() => { setIdx(i => (i+1)%CRAFTS.length); setVis(true); }, 280); }, 4000);
    return () => clearInterval(t);
  }, []);
  const craft = CRAFTS[idx];
  return (
    <div style={{ minHeight:"100vh", background:T.void, display:"flex", flexDirection:"column", justifyContent:"center", position:"relative", overflow:"hidden" }}>
      <div style={{ position:"absolute", right:"-3%", top:"50%", transform:"translateY(-50%)", width:"50vw", height:"88vh", opacity:vis?.055:0, transition:"opacity .55s", pointerEvents:"none", display:"flex", alignItems:"center", justifyContent:"center" }}>
        <Motif craft={craft} />
      </div>
      <div style={{ position:"relative", zIndex:1, padding:"0 64px", maxWidth:620 }}>
        <div style={{ fontSize:8, letterSpacing:".3em", textTransform:"uppercase", color:T.ember, fontWeight:700, marginBottom:22 }}>India's living craft heritage</div>
        <h1 style={{ fontFamily:"Georgia,serif", fontSize:"clamp(2.5rem,5vw,4.5rem)", fontWeight:700, color:T.white, lineHeight:1.0, letterSpacing:"-.03em", marginBottom:16 }}>The art of<br />making things<br /><span style={{ color:T.ember }}>by hand.</span></h1>
        <p style={{ fontSize:"1rem", color:T.smoke, lineHeight:1.88, maxWidth:360, marginBottom:32 }}>Seven million artisans. Three thousand traditions.<br />One platform that gives them a voice.</p>
        <div style={{ marginBottom:32, padding:"12px 0", borderTop:"1px solid #1E1C18", borderBottom:"1px solid #1E1C18" }}>
          <div style={{ fontSize:8, letterSpacing:".18em", textTransform:"uppercase", color:T.stone, marginBottom:5 }}>Now featuring</div>
          <div style={{ opacity:vis?1:0, transform:vis?"translateY(0)":"translateY(5px)", transition:"all .26s" }}>
            <div style={{ fontFamily:"Georgia,serif", fontSize:"1rem", color:T.ash }}>{craft.name} &nbsp;·&nbsp; <span style={{ fontStyle:"italic", color:T.stone }}>{craft.region}</span></div>
            <div style={{ fontSize:11, color:T.stone, marginTop:2, fontStyle:"italic" }}>{craft.story_short}</div>
          </div>
        </div>
        <div style={{ display:"flex", gap:8 }}>
          <Btn onClick={onExplore} style={{ background:T.ember, color:"#fff", border:"none", padding:"12px 26px", fontSize:11, letterSpacing:".12em", textTransform:"uppercase", fontWeight:700 }}
            onMouseEnter={e => e.target.style.background=T.glow} onMouseLeave={e => e.target.style.background=T.ember}>Explore Collection</Btn>
          <Btn onClick={onQuiz} style={{ background:"transparent", color:T.smoke, border:"1px solid #282420", padding:"12px 18px", fontSize:11, letterSpacing:".1em", textTransform:"uppercase" }}>Find My Craft ✦</Btn>
        </div>
      </div>
    </div>
  );
}

// ── Root App ────────────────────────────────────────────────
export default function Haath() {
  const [page, setPage] = useState("home");
  const [craft, setCraft] = useState(null);
  const [search, setSearch] = useState("");
  const [filterState, setFilterState] = useState("All");
  const [filterType, setFilterType] = useState("All");
  const [showQuiz, setShowQuiz] = useState(false);
  const colRef = useRef();

  const states = ["All", ...Array.from(new Set(CRAFTS.map(c => c.state))).sort()];
  const types = ["All", ...Array.from(new Set(CRAFTS.map(c => c.type))).sort()];
  const filtered = CRAFTS.filter(c => {
    const q = search.toLowerCase();
    return (!q || c.name.toLowerCase().includes(q) || c.region.toLowerCase().includes(q) || c.state.toLowerCase().includes(q))
      && (filterState === "All" || c.state === filterState)
      && (filterType === "All" || c.type === filterType);
  });

  const open = (c) => { setCraft(c); setPage("craft"); window.scrollTo(0, 0); };
  const home = () => { setPage("home"); setCraft(null); };
  const isHome = page === "home";

  return (
    <div style={{ fontFamily:"'DM Sans',system-ui,sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400;1,600&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&display=swap');
        @keyframes fadeUp { from { opacity:0; transform:translateY(10px) } to { opacity:1; transform:translateY(0) } }
        @keyframes spin   { to   { transform:rotate(360deg) } }
        * { box-sizing:border-box; margin:0; padding:0; }
        ::-webkit-scrollbar { width:3px; }
        ::-webkit-scrollbar-track { background:#F3F0EB; }
        ::-webkit-scrollbar-thumb { background:#C2BDB4; }
        button, select, input, textarea { font-family:'DM Sans',system-ui,sans-serif; }
        h1, h2, h3 { font-family:'Cormorant Garamond',Georgia,serif; }
      `}</style>

      {showQuiz && <CraftQuiz onClose={() => setShowQuiz(false)} onSelect={(c) => { open(c); setShowQuiz(false); }} />}

      {/* NAV */}
      <nav style={{ position:"fixed", top:0, left:0, right:0, zIndex:900, background:isHome?"transparent":"rgba(250,250,247,.97)", backdropFilter:!isHome?"blur(14px)":"none", borderBottom:!isHome?`1px solid ${T.silk}`:"none", padding:"0 36px", height:54, display:"flex", alignItems:"center", justifyContent:"space-between", transition:"all .35s" }}>
        <Btn onClick={home} style={{ background:"none", border:"none", display:"flex", alignItems:"center", gap:7 }}>
          <div style={{ width:20, height:20, background:T.ember, display:"flex", alignItems:"center", justifyContent:"center" }}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M18 11V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v0M14 10V4a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v2M10 10.5V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v8M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" /></svg>
          </div>
          <span style={{ fontFamily:"Georgia,serif", fontSize:".95rem", fontWeight:700, color:isHome?T.white:T.ink, transition:"color .35s" }}>Haath</span>
        </Btn>
        <div style={{ display:"flex", gap:1, alignItems:"center" }}>
          {[["home","Collection"],["artisan","For Artisans"],["buyers","For Buyers"],["about","About"]].map(([p, l]) => (
            <Btn key={p} onClick={() => p==="home" ? home() : setPage(p)} style={{ background:"none", border:"none", color:isHome?"rgba(255,255,255,.5)":page===p?T.ink:T.stone, padding:"6px 10px", fontSize:11, letterSpacing:".05em", fontWeight:page===p?600:400, transition:"color .15s" }}
              onMouseEnter={e => e.target.style.color=isHome?"#fff":T.ink}
              onMouseLeave={e => e.target.style.color=isHome?"rgba(255,255,255,.5)":page===p?T.ink:T.stone}>{l}</Btn>
          ))}
          <div style={{ width:1, height:13, background:isHome?"rgba(255,255,255,.12)":T.silk, margin:"0 4px" }} />
          <Btn onClick={() => setShowQuiz(true)} style={{ background:"transparent", color:isHome?"rgba(255,255,255,.5)":T.stone, border:`1px solid ${isHome?"rgba(255,255,255,.18)":T.silk}`, padding:"5px 11px", fontSize:10, letterSpacing:".09em", textTransform:"uppercase" }}>Find My Craft</Btn>
          <Btn onClick={() => setPage("buyers")} style={{ background:T.ember, color:"#fff", border:"none", padding:"5px 12px", fontSize:9, letterSpacing:".13em", textTransform:"uppercase", fontWeight:700, marginLeft:3 }}
            onMouseEnter={e => e.target.style.background=T.glow} onMouseLeave={e => e.target.style.background=T.ember}>For Buyers</Btn>
        </div>
      </nav>

      {/* PAGES */}
      {page==="craft" && craft && <CraftPage craft={craft} onBack={home} />}
      {page==="artisan" && <ArtisanPortal />}
      {page==="buyers" && <BuyerPortal onCraftSelect={open} />}
      {page==="about" && (
        <div style={{ paddingTop:54, background:T.paper, minHeight:"100vh" }}>
          <div style={{ maxWidth:600, margin:"0 auto", padding:"52px 40px" }}>
            <div style={{ fontSize:8, letterSpacing:".2em", textTransform:"uppercase", color:T.ember, marginBottom:6 }}>Open Source · MIT</div>
            <h2 style={{ fontFamily:"Georgia,serif", fontSize:"2.2rem", fontWeight:700, color:T.ink, marginBottom:20, lineHeight:1.08 }}>About Haath</h2>
            {[["The problem","India has 7 million artisans across 3,000+ craft traditions. Most are skilled but not trained in selling. Language is the first barrier. Digital literacy is the second."],["What we built","A structured handicraft database, a discovery layer with Room Visualiser for buyers, and an AI system — Concierge for buyers, Exhibition Mode and Story Generator for artisans."],["Artisan Portal","Artisans onboard in 4 steps — enter details, describe their craft, receive an AI-generated story in their language, print an Exhibition Card for any fair."],["Buyer Portal","Four personas — Collector, Exporter, Corporate, Gallery — each with curated view and persona-specific AI buyer assistant."],["Design","Every pixel earns its place. Technology invisible. What remains is the craft, the story, the human who made it."],["Open source","MIT licensed. github.com/haath-india"]].map(([t, b]) => (
              <div key={t} style={{ marginBottom:24, paddingBottom:24, borderBottom:`1px solid ${T.silk}` }}>
                <h3 style={{ fontFamily:"Georgia,serif", fontSize:"1.05rem", color:T.ink, fontWeight:700, marginBottom:6 }}>{t}</h3>
                <p style={{ fontSize:12, color:T.stone, lineHeight:1.8 }}>{b}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* HOME */}
      {page==="home" && <>
        <Hero onExplore={() => colRef.current?.scrollIntoView({ behavior:"smooth" })} onQuiz={() => setShowQuiz(true)} />

        {/* Pull quote */}
        <div style={{ background:T.fog, padding:"52px 64px", borderBottom:`1px solid ${T.silk}` }}>
          <div style={{ maxWidth:560, margin:"0 auto", textAlign:"center" }}>
            <div style={{ width:26, height:1, background:T.ember, margin:"0 auto 16px" }} />
            <blockquote style={{ fontFamily:"Georgia,serif", fontSize:"clamp(.95rem,1.9vw,1.3rem)", color:T.ink, lineHeight:1.74, fontStyle:"italic" }}>"An artisan from Bastar should not have to learn English to sell their work to a collector in New York. Their hands speak a universal language. We are only the interpreter."</blockquote>
            <div style={{ marginTop:13, fontSize:8, letterSpacing:".2em", textTransform:"uppercase", color:T.ash }}>The Haath Principle</div>
          </div>
        </div>

        {/* Stats */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", borderBottom:`1px solid ${T.silk}`, background:T.white }}>
          {[["7M+","Artisans in India"],["3,000+","Craft traditions"],["100+","Languages spoken"],["60+","Export markets"]].map(([n, l], i) => (
            <div key={i} style={{ padding:"20px", borderRight:i<3?`1px solid ${T.silk}`:"none", textAlign:"center" }}>
              <div style={{ fontFamily:"Georgia,serif", fontSize:"1.85rem", fontWeight:700, color:T.ember, lineHeight:1 }}>{n}</div>
              <div style={{ fontSize:9, color:T.stone, marginTop:3, letterSpacing:".03em" }}>{l}</div>
            </div>
          ))}
        </div>

        {/* Featured editorial */}
        <div style={{ background:CRAFTS[8].bg, borderBottom:`1px solid ${CRAFTS[8].color}22` }}>
          <div style={{ maxWidth:880, margin:"0 auto", display:"grid", gridTemplateColumns:"1fr 1fr", minHeight:380 }}>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"center", padding:"40px 48px", borderRight:`1px solid ${CRAFTS[8].color}22` }}>
              <div style={{ width:"76%", aspectRatio:"3/4", background:T.white, display:"flex", alignItems:"center", justifyContent:"center", boxShadow:"0 18px 60px rgba(0,0,0,.1)" }}><Motif craft={CRAFTS[8]} /></div>
            </div>
            <div style={{ padding:"48px 40px", display:"flex", flexDirection:"column", justifyContent:"center" }}>
              <div style={{ fontSize:8, letterSpacing:".24em", textTransform:"uppercase", color:CRAFTS[8].color, fontWeight:700, marginBottom:8 }}>✦ Craft of the Month</div>
              <h2 style={{ fontFamily:"Georgia,serif", fontSize:"2.2rem", fontWeight:700, color:T.ink, lineHeight:1.05, marginBottom:6 }}>{CRAFTS[8].name}</h2>
              <div style={{ fontFamily:"Georgia,serif", fontSize:"1rem", color:T.stone, fontStyle:"italic", marginBottom:14 }}>"{CRAFTS[8].subtitle}"</div>
              <p style={{ fontSize:12, color:T.stone, lineHeight:1.8, marginBottom:18 }}>{CRAFTS[8].story.slice(0, 200)}…</p>
              <div style={{ display:"flex", gap:7, marginBottom:18 }}>
                {[["Artisan",CRAFTS[8].artisan],["Price",CRAFTS[8].price]].map(([k, v]) => (
                  <div key={k} style={{ padding:"8px 11px", background:T.white, border:`1px solid ${T.silk}` }}><div style={{ fontSize:7, letterSpacing:".12em", textTransform:"uppercase", color:T.ash, marginBottom:1 }}>{k}</div><div style={{ fontFamily:"Georgia,serif", fontSize:".95rem", color:T.ink, fontWeight:700 }}>{v}</div></div>
                ))}
                <div style={{ padding:"8px 11px", background:T.white, border:`1px solid ${T.silk}` }}><div style={{ fontSize:7, letterSpacing:".12em", textTransform:"uppercase", color:T.ash, marginBottom:3 }}>Survival</div><SurvivalBar score={CRAFTS[8].survival} showLabel={false} /></div>
              </div>
              <Btn onClick={() => open(CRAFTS[8])} style={{ background:CRAFTS[8].color, color:"#fff", border:"none", padding:"11px 20px", fontSize:10, letterSpacing:".11em", textTransform:"uppercase", fontWeight:700, alignSelf:"flex-start" }}
                onMouseEnter={e => e.currentTarget.style.opacity=".85"} onMouseLeave={e => e.currentTarget.style.opacity="1"}>Read the Full Story →</Btn>
            </div>
          </div>
        </div>

        {/* Collection */}
        <div ref={colRef} style={{ background:T.paper, padding:"56px 44px" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-end", marginBottom:24, flexWrap:"wrap", gap:9 }}>
            <div>
              <div style={{ fontSize:8, letterSpacing:".2em", textTransform:"uppercase", color:T.ember, fontWeight:600, marginBottom:4 }}>Documented · {CRAFTS.length} traditions</div>
              <h2 style={{ fontFamily:"Georgia,serif", fontSize:"1.8rem", fontWeight:700, color:T.ink, lineHeight:1.06 }}>The Collection</h2>
            </div>
            <div style={{ display:"flex", gap:5, flexWrap:"wrap", alignItems:"center" }}>
              <div style={{ position:"relative" }}>
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search…" style={{ border:`1px solid ${T.silk}`, background:T.white, padding:"6px 9px 6px 24px", fontSize:11, outline:"none", color:T.ink, width:138 }} />
                <span style={{ position:"absolute", left:7, top:"50%", transform:"translateY(-50%)", color:T.ash, fontSize:12, pointerEvents:"none" }}>⌕</span>
              </div>
              <select value={filterState} onChange={e => setFilterState(e.target.value)} style={{ border:`1px solid ${T.silk}`, background:T.white, padding:"6px 8px", fontSize:11, outline:"none", color:T.stone, minWidth:96 }}>{states.map(s => <option key={s}>{s}</option>)}</select>
              <select value={filterType} onChange={e => setFilterType(e.target.value)} style={{ border:`1px solid ${T.silk}`, background:T.white, padding:"6px 8px", fontSize:11, outline:"none", color:T.stone, minWidth:96 }}>{types.map(t => <option key={t}>{t}</option>)}</select>
              <Btn onClick={() => setShowQuiz(true)} style={{ background:T.ink, color:"#fff", border:"none", padding:"6px 11px", fontSize:9, letterSpacing:".09em", textTransform:"uppercase", fontWeight:600 }}>✦ Find My Craft</Btn>
            </div>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))", gap:1, background:T.silk }}>
            {filtered.map(c => <CraftCard key={c.id} craft={c} onClick={open} />)}
          </div>
          {filtered.length === 0 && <div style={{ textAlign:"center", padding:"44px", color:T.ash, fontSize:12 }}>No crafts found.</div>}
        </div>

        <IndiaMap onSelect={open} />

        {/* Feature strip */}
        <div style={{ background:T.ink, display:"grid", gridTemplateColumns:"repeat(3,1fr)" }}>
          {[{ icon:"🏠", title:"See it in your room", body:"Room Visualiser with 6 environments, 6 frames, 3 sizes, day and evening light." },{ icon:"🌐", title:"Speaks your language", body:"Concierge in 10 languages. Exhibition Mode gives artisans a voice at any fair." },{ icon:"✦", title:"Collector's Passport", body:"Every piece ships with artisan biography, technique, care, certificate of origin." }].map((f, i) => (
            <div key={i} style={{ padding:"34px 28px", borderRight:i<2?`1px solid #1E1C18`:"none" }}>
              <div style={{ fontSize:19, marginBottom:10 }}>{f.icon}</div>
              <div style={{ fontFamily:"Georgia,serif", fontSize:"1rem", color:T.white, marginBottom:6, fontWeight:600 }}>{f.title}</div>
              <div style={{ fontSize:12, color:T.smoke, lineHeight:1.72 }}>{f.body}</div>
            </div>
          ))}
        </div>

        {/* Portals CTA */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", background:T.fog, borderTop:`1px solid ${T.silk}` }}>
          <div style={{ padding:"36px 44px", borderRight:`1px solid ${T.silk}` }}>
            <div style={{ fontSize:8, letterSpacing:".18em", textTransform:"uppercase", color:"#4A8A3A", fontWeight:600, marginBottom:6 }}>For Artisans</div>
            <h3 style={{ fontFamily:"Georgia,serif", fontSize:"1.4rem", color:T.ink, fontWeight:700, lineHeight:1.2, marginBottom:8 }}>Document your craft.<br />Generate your story.</h3>
            <p style={{ fontSize:12, color:T.stone, lineHeight:1.72, marginBottom:14 }}>In 4 steps, create your artisan profile, generate your craft story in your own language, and print an Exhibition Card for any fair.</p>
            <Btn onClick={() => setPage("artisan")} style={{ background:"#0F1812", color:"#fff", border:"none", padding:"9px 16px", fontSize:10, letterSpacing:".11em", textTransform:"uppercase", fontWeight:700 }}>Open Artisan Portal →</Btn>
          </div>
          <div style={{ padding:"36px 44px" }}>
            <div style={{ fontSize:8, letterSpacing:".18em", textTransform:"uppercase", color:"#1C4870", fontWeight:600, marginBottom:6 }}>For Buyers</div>
            <h3 style={{ fontFamily:"Georgia,serif", fontSize:"1.4rem", color:T.ink, fontWeight:700, lineHeight:1.2, marginBottom:8 }}>Collector, exporter,<br />corporate, gallery.</h3>
            <p style={{ fontSize:12, color:T.stone, lineHeight:1.72, marginBottom:14 }}>Each buyer type gets a curated view and AI assistant. Tell us who you are.</p>
            <Btn onClick={() => setPage("buyers")} style={{ background:T.ink, color:"#fff", border:"none", padding:"9px 16px", fontSize:10, letterSpacing:".11em", textTransform:"uppercase", fontWeight:700 }}>Open Buyer Portal →</Btn>
          </div>
        </div>

        {/* Endangered */}
        <div style={{ background:"#180A08", padding:"34px 44px", borderTop:"1px solid #280E0A", display:"flex", alignItems:"center", gap:32, flexWrap:"wrap" }}>
          <div style={{ flex:1, minWidth:230 }}>
            <div style={{ fontSize:8, letterSpacing:".18em", textTransform:"uppercase", color:"#C04040", fontWeight:700, marginBottom:6 }}>Endangered Crafts</div>
            <h3 style={{ fontFamily:"Georgia,serif", fontSize:"1.35rem", color:T.white, fontWeight:700, lineHeight:1.2, marginBottom:6 }}>Some of these traditions have fewer than 20 practitioners alive today.</h3>
            <p style={{ fontSize:12, color:T.smoke, lineHeight:1.72 }}>Buying these crafts is not consumption. It is preservation.</p>
          </div>
          <div style={{ display:"flex", gap:5, flexDirection:"column" }}>
            {CRAFTS.filter(c => c.survival < 50).map(c => (
              <Btn key={c.id} onClick={() => open(c)} style={{ background:"transparent", border:"1px solid #301A18", color:T.ash, padding:"7px 13px", fontSize:11, textAlign:"left", display:"flex", alignItems:"center", gap:10 }}
                onMouseEnter={e => e.currentTarget.style.borderColor="#C04040"}
                onMouseLeave={e => e.currentTarget.style.borderColor="#301A18"}>
                <SurvivalBar score={c.survival} showLabel={false} />
                <span style={{ fontFamily:"Georgia,serif", fontWeight:600 }}>{c.name}</span>
                <span style={{ fontSize:9, color:T.stone, letterSpacing:".07em" }}>{c.survival}/100 →</span>
              </Btn>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div style={{ background:T.fog, padding:"40px 64px", display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:18, borderTop:`1px solid ${T.silk}` }}>
          <div><div style={{ fontSize:8, letterSpacing:".18em", textTransform:"uppercase", color:T.ash, marginBottom:5 }}>Open Source · MIT License</div><h3 style={{ fontFamily:"Georgia,serif", fontSize:"1.4rem", color:T.ink, fontWeight:700, lineHeight:1.2 }}>Help us document<br />every craft in India.</h3></div>
          <div style={{ display:"flex", gap:6 }}>
            <Btn style={{ background:T.ink, color:"#fff", border:"none", padding:"9px 16px", fontSize:10, letterSpacing:".11em", textTransform:"uppercase", fontWeight:700 }}>github.com/haath-india</Btn>
            <Btn style={{ background:"transparent", color:T.stone, border:`1px solid ${T.silk}`, padding:"9px 14px", fontSize:10 }}>Contribute data →</Btn>
          </div>
        </div>
        <footer style={{ background:T.void, padding:"20px 44px", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <div style={{ display:"flex", alignItems:"center", gap:6 }}><div style={{ width:13, height:13, background:T.ember }} /><span style={{ fontFamily:"Georgia,serif", color:T.stone, fontSize:".75rem" }}>Haath</span></div>
          <div style={{ fontSize:9, color:"#1E1C18", letterSpacing:".06em" }}>Open Source · Built for India's Artisans · v2.0</div>
        </footer>
      </>}
    </div>
  );
}
