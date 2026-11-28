// Corte do bebedouro: tubo vedado em cima e boca a 45° com a borda acima do nível de equilíbrio.

export function drawWaterDiagram(s) {
  s.setAttribute('viewBox', '0 0 360 320');
  s.insertAdjacentHTML('beforeend', `
      <defs><pattern id="air" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="0.9" fill="currentColor" opacity=".45"/></pattern></defs>
      <rect x="82" y="30" width="36" height="40" fill="url(#air)"/>
      <path class="s-water" d="M82 70 H118 V220 A12 12 0 0 0 130 232 H169 V233 H221 L192 262 H108 A26 26 0 0 1 82 236 Z"/>
      <rect x="76" y="20" width="48" height="10" rx="2" class="s-pvc"/>
      <path class="s-line" d="M82 30 V236 A26 26 0 0 0 108 262 H192 L226 228"/>
      <path class="s-line" d="M118 30 V220 A12 12 0 0 0 130 232 H170 L200 202"/>
      <line class="s-dash" x1="150" x2="330" y1="232" y2="232"/>
      <circle cx="176" cy="226" r="3.2" class="s-bubble"/>
      <text class="s-t" x="136" y="29">tampão vedado</text>
      <text class="s-t" x="136" y="55">vácuo</text>
      <text class="s-t" x="136" y="140">água guardada</text>
      <text class="s-t" x="246" y="226">nível de equilíbrio</text>
      <path class="s-arrow" d="M244 182 L218 208"/>
      <text class="s-t" x="226" y="176">o animal bebe aqui</text>
      <text class="s-t" x="20" y="292">Quando o nível baixa, entra uma bolha de ar</text>
      <text class="s-t" x="20" y="310">e desce só a água que faltava.</text>`);
}
