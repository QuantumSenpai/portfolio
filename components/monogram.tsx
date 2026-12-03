const firstStroke = "M5 35C13 31 18 15 24 6C27 1 31 3 29 8C24 19 13 23 13 27C13 31 19 35 24 29C28 24 31 20 33 20C35 19 34 23 34 25C37 22 40 20 42 21C39 27 38 31 41 31C45 31 49 23 51 22C48 28 46 32 50 32C55 31 56 27 60 22C57 28 59 31 63 30C70 29 70 22 65 21C63 21 61 23 61 25C61 28 67 28 71 25C75 20 79 12 84 9C87 7 88 10 85 15C81 22 75 23 73 29C73 32 77 31 81 26C85 21 90 21 89 26C88 31 90 33 96 28";
const secondStroke = "M96 28C100 25 104 20 105 21C105 23 102 27 102 30C104 28 110 21 113 22C116 23 110 29 112 32C115 36 124 27 125 25C127 21 123 20 120 23C116 26 117 32 122 32C129 31 134 25 137 21C136 24 133 27 132 31C135 29 140 22 143 22C147 22 140 31 143 32C147 34 153 28 157 24C155 21 150 22 148 26C144 33 151 35 155 28C159 23 165 9 169 7C173 4 175 7 170 14C165 19 160 27 159 31C161 35 166 31 169 27C172 23 174 22 175 22C173 26 170 31 172 33C175 35 182 28 185 23C182 29 181 34 185 34C189 34 194 30 199 26M53 15l.4-.5M139 41c21 0 45-2 67-6";

function Lettering({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 211 46" width="151" height="33" fill="none" stroke="currentColor" strokeWidth="2.15" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path pathLength="100" d={firstStroke} />
      <path pathLength="100" d={secondStroke} />
    </svg>
  );
}

export function Monogram() {
  return <Lettering className="handwritten-name" />;
}

export function Signature() {
  return <span className="signature" role="img" aria-label="Krishnendu, handwritten"><Lettering className="personal-signature" /></span>;
}
