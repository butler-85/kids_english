/* The same local scene is used for the preview and for the paid animal actions. */
const ZooArt = (() => {
  const snakeGlide = 'M344 181C324 167 305 158 285 175C264 193 244 191 228 174C220 167 216 163 207 161';
  // Place highlights and lids inside each joint so they follow tilts, peeks and flips.
  const eye = (x, y, size) => `<g transform="translate(${x} ${y}) scale(${size})">
    <g class="zoo-eye">
      <ellipse rx="7.5" ry="8.5" fill="#fffcf0"/>
      <ellipse cx="-.6" cy=".25" rx="6.1" ry="7.4" fill="#283142"/>
      <path d="M-5 3Q0 7 4 2Q2 10-4 6Z" fill="#98724b"/>
      <circle cx="-2.5" cy="-3" r="2.45" fill="#fff"/><circle cx="2" cy="2.5" r="1.25" fill="#ffebc0"/>
    </g>
    <path class="zoo-smile-eye" d="M-6 2Q0-6 6 2" stroke="#292e38" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  </g>`;
  const animals = {
    elephant: `
      <path d="M310 124q29 13 24 36" fill="none" stroke="#657285" stroke-width="5" stroke-linecap="round"/>
      <path d="M333 155q-8 5-1 14 8-5 1-14" fill="#657285"/>
      <g class="zoo-walk-leg leg-far" style="transform-origin:199px 145px"><path d="M199 145v51" fill="none" stroke="#a7b2bf" stroke-width="23" stroke-linecap="round"/></g>
      <g class="zoo-walk-leg" style="transform-origin:289px 145px"><path d="M289 145v51" fill="none" stroke="#a7b2bf" stroke-width="23" stroke-linecap="round"/></g>
      <g class="zoo-walk-leg" style="transform-origin:216px 151px"><path d="M203 148q13-6 25 0l1 47q0 12-15 12-15 0-14-12Z" fill="#91a3b4" stroke="#64798b" stroke-width="2.5"/><path d="M204 196q2-8 6 0m1 0q3-9 7 0m1 0q3-8 7 0" fill="none" stroke="#ced7d9" stroke-width="3" stroke-linecap="round"/></g>
      <g class="zoo-walk-leg leg-far" style="transform-origin:292px 152px"><path d="M279 150q12-6 25 0l2 45q0 12-15 12-15 0-14-12Z" fill="#91a3b4" stroke="#64798b" stroke-width="2.5"/><path d="M280 196q2-8 6 0m1 0q3-9 7 0m1 0q3-8 7 0" fill="none" stroke="#ced7d9" stroke-width="3" stroke-linecap="round"/></g>
      <ellipse cx="254" cy="130" rx="69" ry="49" fill="#98aaba" stroke="#64798b" stroke-width="3"/>
      <path d="M226 91q48-20 75 15-43-22-75-6" fill="#bfcad2" opacity=".75"/>
      <path d="M268 165q33-3 46-23-10 29-51 34Z" fill="#74899d" opacity=".42"/>
      <ellipse cx="189" cy="124" rx="43" ry="39" fill="#a5b5c6" stroke="#64798b" stroke-width="3"/>
      <path d="M174 88q-8-9 0-12l9 7q-4-11 4-10l7 10" fill="#a5b5c6" stroke="#64798b" stroke-width="2.5" stroke-linejoin="round"/>
      <g class="elephant-ear"><path d="M195 99q23-17 43 0 21 22 0 51-15 21-32 6-20-17-11-57Z" fill="#94a5b9" stroke="#64798b" stroke-width="2.8"/>
      <path d="M202 109q17-13 29 0 13 19-1 36-9 11-18 0-12-15-10-36Z" fill="#b9adb9"/>
      <path d="M207 113q9-5 17 0m4 23q6-10 3-18" fill="none" stroke="#d5c9d0" stroke-width="2.5" stroke-linecap="round"/></g>
      ${eye(168,119,1.08)}
      <ellipse cx="174" cy="132" rx="7" ry="3" fill="#f49898" opacity=".74"/>
      <path d="M174 137q6 3 11-1" fill="none" stroke="#657285" stroke-width="2.5" stroke-linecap="round"/>
      <ellipse class="zoo-feeding feed-elephant-mouth" cx="179" cy="137" rx="8" ry="4" fill="#536473"/>
      <g class="elephant-trunk" fill="none" stroke-linecap="round"><path d="M154 126C152 146 139 172 117 155" stroke="#65798d" stroke-width="20"/><path d="M154 126C152 146 139 172 117 155" stroke="#aab9ca" stroke-width="15"/></g>`,
    giraffe: `
      <g class="giraffe-tail"><path d="M290 137q22 8 17 31" stroke="#b18b55" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M307 163q-10 7-3 16 10-5 3-16Z" fill="#825d43"/></g>
      <g class="zoo-walk-leg leg-far" style="transform-origin:230px 140px"><path d="M230 140q-2 31 2 62" fill="none" stroke="#d5aa67" stroke-width="8" stroke-linecap="round"/><path d="M225 201h11v6h-12Z" fill="#866346"/></g>
      <g class="zoo-walk-leg" style="transform-origin:282px 143px"><path d="M282 143q6 29 6 59" fill="none" stroke="#d5aa67" stroke-width="8" stroke-linecap="round"/><path d="M281 201h11v6h-12Z" fill="#866346"/></g>
      <g class="zoo-walk-leg" style="transform-origin:213px 137px"><path d="M207 135h12l-2 34-5 36h-8l4-37Z" fill="#edc680" stroke="#ad8556" stroke-width="2" stroke-linejoin="round"/><path d="M204 201h9v7h-13q-1-5 4-7Z" fill="#805e43"/><path d="m208 164 7 1" stroke="#c79d65" stroke-width="2.2" stroke-linecap="round"/></g>
      <g class="zoo-walk-leg leg-far" style="transform-origin:270px 143px"><path d="M264 142h12l5 26-8 37h-8l6-36Z" fill="#edc680" stroke="#ad8556" stroke-width="2" stroke-linejoin="round"/><path d="M265 201h9v7h-13q0-5 4-7Z" fill="#805e43"/><path d="m270 166 8 1" stroke="#c79d65" stroke-width="2.2" stroke-linecap="round"/></g>
      <path d="M207 126q12-13 35-7l35 7q19 4 18 20-1 17-22 17l-37-6q-22-1-28-14Z" fill="#efca85" stroke="#ad8556" stroke-width="2.5"/>
      <path d="M226 147q28 13 61 6-9 11-29 6l-26-4Z" fill="#f8dfa8"/>
      <path d="M228 124q6-4 12 1l2 9-10 4-9-4Zm20 3 12-2 8 5-3 11-13 1-6-6Zm25 8 10-3 8 7-1 8-12 3-7-7Zm-29 9 8-1 7 6-4 7-13-3-3-5Z" fill="#b98656" stroke="#b98656" stroke-width="2" stroke-linejoin="round"/>
      <g class="giraffe-neck">
        <path d="M206 135C200 111 195 84 192 58l16-4c3 31 8 55 22 75q-1 11-15 14Z" fill="#efca85"/>
        <path d="M206 135C200 111 195 84 192 58m16-4c3 31 8 55 22 75" fill="none" stroke="#ad8556" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M209 62q3 33 14 58" fill="none" stroke="#9d704b" stroke-width="3" stroke-linecap="round"/>
        <path d="m197 76 8-3 4 7-2 8-8-1Zm4 23 9-4 4 8-1 8-9-2Zm7 23 8-4 5 7-2 10-8-3Z" fill="#b98656" stroke="#b98656" stroke-width="1.7" stroke-linejoin="round"/>
        <g class="giraffe-head">
          <path d="m187 39-2-15m15 14 1-16" fill="none" stroke="#b78d55" stroke-width="4.5" stroke-linecap="round"/><circle cx="185" cy="23" r="3.8" fill="#805e43"/><circle cx="201" cy="21" r="3.8" fill="#805e43"/>
          <path d="M182 40q-10-15-20-10-1 12 16 17m27-6q10-13 21-8-3 13-20 15" fill="#efca85" stroke="#ad8556" stroke-width="2" stroke-linejoin="round"/>
          <path d="m168 34 9 8m31 1 11-6" stroke="#d49f7a" stroke-width="3" stroke-linecap="round"/>
          <path d="M177 47q6-15 22-12 17 3 16 20-1 13-16 15l-24 6q-18 1-21-9-2-10 15-13Z" fill="#f1cc88" stroke="#ad8556" stroke-width="2.5"/>
          <path d="M159 58q18-6 25 5 3 9-12 10-17 2-18-7 0-5 5-8Z" fill="#f9dfaa"/>
          ${eye(191,48,0.92)}<ellipse cx="196" cy="59" rx="6" ry="3" fill="#f39873"/>
          <path d="m160 63 2 1m0 6q6 4 13 0" fill="none" stroke="#936d4c" stroke-width="1.8" stroke-linecap="round"/>
          <path class="zoo-feeding feed-giraffe-tongue" d="M163 70q-4 13-20 9" pathLength="1" fill="none" stroke="#78627d" stroke-width="4.5" stroke-linecap="round"/>
        </g>
      </g>`,
    seal: `
      <path d="M274 167q18-34 43-26 7 14-10 25 22-6 27 7-11 21-49 9Z" fill="#899fa7" stroke="#617d87" stroke-width="3"/>
      <path d="M278 169q-11-38-64-49-44-8-62 23-14 25 11 43 31 17 110 0 14-5 5-17Z" fill="#91a9b1" stroke="#617d87" stroke-width="3"/>
      <path d="M169 171q32 12 81 4-41 27-82 12Z" fill="#bdccd0"/>
      <path d="M173 146q19-18 42-12 16 2 28 10-52-9-70 10Z" fill="#b1c2c7" opacity=".78"/>
      <g fill="#71909a" opacity=".68"><ellipse cx="228" cy="152" rx="4" ry="2.5"/><ellipse cx="240" cy="158" rx="5" ry="2.5"/><ellipse cx="251" cy="153" rx="2.6" ry="1.8"/><ellipse cx="261" cy="164" rx="4" ry="2.5"/></g>
      <path d="M211 152q16 9 28 38-21 9-41-19" fill="#829fa8" stroke="#617d87" stroke-width="3" stroke-linejoin="round"/>
      <g class="seal-head">
        <ellipse cx="159" cy="125" rx="37" ry="31" fill="#a6b9bf" stroke="#617d87" stroke-width="3"/>
        <ellipse cx="137" cy="134" rx="21" ry="12" fill="#c6d4d5"/>
        <circle cx="151" cy="117" r="4.4" fill="#384d55"/><circle cx="152" cy="116" r="1.4" fill="#fff"/>
        <path d="M127 129q7-5 12 0l-6 5Z" fill="#4d646d"/>
        <path d="M134 136q6 7 12 0m-11-3-13-3m13 9-14 2m24-8 10-4m-8 10 10 1" fill="none" stroke="#6d858a" stroke-width="2" stroke-linecap="round"/>
        <g class="zoo-feeding feed-seal-mouth"><path d="M126 137q12 5 21 0-3 16-15 12-6-2-6-12Z" fill="#b9cdd0" stroke="#617d87" stroke-width="2"/><path d="M126 137q12 5 21 0-10 13-19 8Z" fill="#516670"/></g>
      </g>`,
    monkey: `
      <path class="monkey-tail" d="M245 166q29 22 48 2 14-15 6-29-5-9-13-4-9 6-3 14" fill="none" stroke="#8e6447" stroke-width="8" stroke-linecap="round"/>
      <g class="monkey-legs">
        <path d="M208 159q-25-1-30 19-2 11 15 14l23-15m20-18q25 0 31 17 7 14-12 15l-24-15" fill="#a87750" stroke="#805b43" stroke-width="2.5" stroke-linejoin="round"/>
        <ellipse cx="188" cy="188" rx="17" ry="8" fill="#d6ac7f" stroke="#8a6348" stroke-width="2.2"/><ellipse cx="257" cy="188" rx="17" ry="8" fill="#d6ac7f" stroke="#8a6348" stroke-width="2.2"/>
        <path d="m178 188 3 4m4-5 2 4m66-3 1 4m4-5 1 4m4-4v3" fill="none" stroke="#a17b57" stroke-width="1.5" stroke-linecap="round"/>
      </g>
      <path d="M198 127q8-13 24-12 21 1 30 21 14 34-9 46-23 12-44-3-17-14-1-52Z" fill="#b8875c" stroke="#805b43" stroke-width="2.6"/>
      <path d="M206 137q14-10 29 1 17 24-1 39-17 9-28-6-10-15 0-34Z" fill="#e5c398"/>
      <path d="M239 145q7 20-7 29-9 6-17 1" fill="none" stroke="#cfaa7b" stroke-width="3" stroke-linecap="round"/>
      <g class="monkey-head">
        <circle cx="176" cy="93" r="16" fill="#b8875c" stroke="#805b43" stroke-width="2.6"/><circle cx="261" cy="92" r="16" fill="#b8875c" stroke="#805b43" stroke-width="2.6"/>
        <circle cx="176" cy="93" r="9" fill="#e3b68f"/><circle cx="261" cy="92" r="9" fill="#e3b68f"/>
        <path d="M177 96q-1-29 20-36 9-7 24-5 37-4 43 30 7 37-23 48-28 10-49-6-15-10-15-31Z" fill="#b8875c" stroke="#805b43" stroke-width="2.6"/>
        <path d="M208 58q-10-7-7-16 9 10 16 7l-3-9q17 4 20 16" stroke-linejoin="round" fill="#b8875c" stroke="#805b43" stroke-width="2.6"/>
        <path d="M196 108h6m34 0h6" stroke="#f49d83" stroke-width="6" stroke-linecap="round"/>
        <path d="M195 70q8-8 20-9" fill="none" stroke="#d5a579" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M190 96q-4-20 11-23 12-3 18 11 8-15 22-10 17 7 9 24 7 19-15 29-25 8-40-6-10-10-5-25Z" fill="#f1d2ac"/>
        <ellipse cx="219" cy="117" rx="22" ry="13" fill="#f7dfbd"/>
        ${eye(205,96,1.14)}${eye(233,96,1.14)}
        <path d="m215 112 2 1m5-1 2-1m-15 10q10 9 20 0" fill="none" stroke="#956b4f" stroke-width="2" stroke-linecap="round"/>
        <ellipse class="zoo-feeding monkey-cheek" cx="219" cy="123" rx="6" ry="3.5" fill="#8d624b"/>
      </g>
      <g class="monkey-vine-arm">
        <path d="M246 131Q284 127 288 85" fill="none" stroke="#a6754e" stroke-width="12" stroke-linecap="round"/>
        <circle class="monkey-vine-hand" cx="288" cy="85" r="7.5" fill="#e5bd91" stroke="#8a6348" stroke-width="2"/>
        <path d="m284 83 7 2m-7 2 6 2" fill="none" stroke="#a17b57" stroke-width="1.4" stroke-linecap="round"/>
      </g>
      <g class="monkey-peel-arm">
        <path d="M246 131C269 143 265 168 244 164" fill="none" stroke="#a6754e" stroke-width="12" stroke-linecap="round"/>
        <ellipse class="monkey-peel-hand" cx="244" cy="164" rx="8" ry="6" fill="#e5bd91" stroke="#8a6348" stroke-width="2"/>
      </g>
      <g class="monkey-hold-arm">
        <path d="M199 132C179 139 180 165 201 158" fill="none" stroke="#a6754e" stroke-width="12" stroke-linecap="round"/>
        <ellipse cx="201" cy="158" rx="8" ry="6.5" fill="#e5bd91" stroke="#8a6348" stroke-width="2"/>
        <g class="zoo-feeding monkey-held-banana">
          <path class="monkey-banana-tip" d="M200 158q13-3 8-17l5-2q9 20-12 25Z" fill="#f4d17a" stroke="#b58c46" stroke-width="1.8"/>
          <path class="monkey-banana-flesh" d="M201 158q10-4 7-17l5-2q7 16-12 23Z" fill="#fff1c4" stroke="#c6a064" stroke-width="1.5"/>
          <path class="monkey-banana-peel" d="M202 155q-8 3-8 14l8-7q7 6 11 1-4-7-11-8Z" fill="#edc566" stroke="#bc944c" stroke-width="1.6"/>
        </g>
        <path d="m197 157 3 3m3-4 2 3" fill="none" stroke="#a17b57" stroke-width="1.5" stroke-linecap="round"/>
      </g>
      <g class="monkey-wave-arm">
        <path d="M199 132Q177 144 168 124l-4-15" fill="none" stroke="#a6754e" stroke-width="12" stroke-linecap="round"/>
        <ellipse cx="165" cy="108" rx="7.5" ry="8" fill="#e5bd91" stroke="#8a6348" stroke-width="2"/>
        <path d="m161 104 6 1m-7 3 7 1m-6 2 5 1" fill="none" stroke="#a17b57" stroke-width="1.4" stroke-linecap="round"/>
      </g>`,
    panda: `
      <path d="M181 135q12-24 41-23 37-1 49 32 17 45-17 56-30 12-60-1-31-14-13-64Z" fill="#303b40" stroke="#283439" stroke-width="3"/>
      <ellipse cx="224" cy="162" rx="39" ry="38" fill="#f7f6e9"/>
      <path d="M252 146q17 30-10 47-13 8-30 5 37-1 40-52Z" fill="#d9dfcf"/>
      <path d="M199 148q-8 13-5 25" fill="none" stroke="#fffdf3" stroke-width="5" stroke-linecap="round"/>
      <path d="M185 130q-20 4-18 25 1 20 17 20 14-3 12-18l4-20Z" fill="#354147" stroke="#283439" stroke-width="2.5"/>
      <path d="M175 144q-4 10-1 15" fill="none" stroke="#536067" stroke-width="3" stroke-linecap="round"/>
      <g class="panda-foot" transform="rotate(13 190 189)"><ellipse cx="190" cy="189" rx="24" ry="18" fill="#303c42" stroke="#283439" stroke-width="2.5"/><ellipse cx="187" cy="192" rx="10" ry="7" fill="#4d5b60"/><path d="m180 181 2 2m6-4 1 3m6-3v3" stroke="#7e8987" stroke-width="2" stroke-linecap="round"/></g>
      <g class="panda-foot" transform="rotate(-13 258 189)"><ellipse cx="258" cy="189" rx="24" ry="18" fill="#303c42" stroke="#283439" stroke-width="2.5"/><ellipse cx="261" cy="192" rx="10" ry="7" fill="#4d5b60"/><path d="m252 179v3m6-3 1 3m6-1-1 2" stroke="#7e8987" stroke-width="2" stroke-linecap="round"/></g>
      <g class="panda-head">
        <circle cx="182" cy="65" r="16" fill="#303b40" stroke="#283439" stroke-width="2.5"/><circle cx="254" cy="65" r="16" fill="#303b40" stroke="#283439" stroke-width="2.5"/>
        <circle cx="182" cy="65" r="8" fill="#4d5a60"/><circle cx="254" cy="65" r="8" fill="#4d5a60"/>
        <path d="M167 102q-1-40 51-42 50 1 52 41 4 30-28 39-22 7-47-2-31-9-28-36Z" fill="#fbfaf0" stroke="#46524e" stroke-width="2.8"/>
        <path d="M173 109q5 25 42 31-31-1-43-15-6-8-5-20Zm88-29q10 17 8 32-4 22-32 28 25-12 24-31 3-15 0-29Z" fill="#e0e5d8"/>
        <g class="panda-sprout" stroke="#518453" stroke-width="1.7" fill="#9ec956">
          <path d="M221 63q-11-1-15-11 12-3 15 11Zm0 0q3-17 20-15-4 13-20 15Z"/>
        </g>
        <path d="M188 76q28-17 53-1" fill="none" stroke="#fffef8" stroke-width="5" stroke-linecap="round"/>
        <ellipse cx="194" cy="105" rx="13" ry="18" transform="rotate(28 194 105)" fill="#303c42"/>
        <ellipse cx="243" cy="105" rx="13" ry="18" transform="rotate(-28 243 105)" fill="#303c42"/>
        ${eye(197,103,1.15)}${eye(240,103,1.15)}
        <ellipse cx="218.5" cy="125" rx="19" ry="11" fill="#fffdf2"/>
        <path d="M211 119q7-5 15 0 0 6-7 7-7-1-8-7Z" fill="#344147"/>
        <path d="M215 119h6" fill="none" stroke="#738080" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M219 126v3m0 0q-4 5-9 0m9 0q4 5 9 0" fill="none" stroke="#46524e" stroke-width="1.8" stroke-linecap="round"/>
        <ellipse class="zoo-feeding feed-panda-mouth" cx="219" cy="131" rx="5.5" ry="3.5" fill="#46524e"/>
        <ellipse cx="184" cy="124" rx="6" ry="2.5" fill="#e9bda7" opacity=".55"/><ellipse cx="253" cy="124" rx="6" ry="2.5" fill="#e9bda7" opacity=".55"/>
      </g>
      <g class="panda-paw"><path d="M250 129q14 0 16 15 1 17-22 22-18 2-22-10-2-9 12-11 8-2 8-9Z" fill="#354147" stroke="#283439" stroke-width="2.5"/><path d="M255 137q5 8-1 14" fill="none" stroke="#536067" stroke-width="3" stroke-linecap="round"/><path d="m229 153 6 1m-5 4 6 1" stroke="#7e8987" stroke-width="1.6" stroke-linecap="round"/>
        <g class="panda-stick"><path d="M232 159 302 91" stroke="#527842" stroke-width="9" stroke-linecap="round"/><path d="M232 159 302 91" stroke="#9ec55a" stroke-width="5" stroke-dasharray="14 3"/>
          <path d="M277 111q-11-14 0-30 8 12 0 30Zm11-9q22-3 25 13-19 0-25-13Z" fill="#90c245" stroke="#578f44" stroke-width="2"/></g>
        <path class="zoo-feeding feed-panda-grip" d="M236 149q-13-5-14 3-1 7 12 9" fill="#425056" stroke="#283439" stroke-width="2" stroke-linecap="round"/>
      </g>`,
    penguin: `
      <g class="penguin-foot foot-far" style="transform-origin:235px 189px"><path d="M226 185q9-4 15 1l15 13q-5 6-12 3-8 5-15 0-9 1-12-4Z" fill="#e7b36d" stroke="#b98556" stroke-width="2"/><path d="m238 191 6 8m-13-7-1 8" stroke="#c69456" stroke-width="1.5" stroke-linecap="round"/></g>
      <g class="penguin-foot" style="transform-origin:196px 189px"><path d="M187 185q10-4 16 2l11 12q-6 6-13 3-7 5-15 0-9 1-12-4Z" fill="#edbc78" stroke="#b98556" stroke-width="2"/><path d="m197 191 5 8m-12-7-3 7" stroke="#c69456" stroke-width="1.5" stroke-linecap="round"/></g>
      <path class="penguin-wing penguin-wing-far" d="M255 116q34 15 36 39-24 6-46-18Z" fill="#536e7a" stroke="#3a565f" stroke-width="3"/>
      <path d="M173 100q-2-39 29-48 34-9 51 17 17 25 19 61 8 59-47 61-56 2-62-45-2-25 10-46Z" fill="#325371" stroke="#243c5a" stroke-width="2.8"/>
      <path d="M203 55q-8-11 0-15l10 10q-1-13 10-12l-3 14" stroke="#243c5a" stroke-width="2.5" fill="#325371" stroke-linejoin="round"/>
      <path d="M186 72q19-25 46-8" fill="none" stroke="#819ba4" stroke-width="4" stroke-linecap="round" opacity=".8"/>
      <path d="M185 103q16-10 28-5 22-8 34 14 11 19 9 41-2 31-35 32-39 0-45-32-3-28 9-50Z" fill="#faf8ec"/>
      <path d="M247 122q13 35-7 51-10 9-28 9 36 10 43-23 3-20-8-37Z" fill="#dde5df"/>
      <path class="penguin-wing" d="M179 113q-34 22-34 45 13 17 42-25Z" fill="#496371" stroke="#36505f" stroke-width="3" stroke-linejoin="round"/>
      <g class="penguin-head"><path d="M178 88q4-18 19-17 11 0 14 10 7-12 20-5 17 10 8 28-10 13-27 8-23 8-34-5-7-9 0-19Z" fill="#faf8ec"/>
        ${eye(194,87,0.91)}${eye(220,87,0.91)}
        <path d="m193 98 15-7 15 5-13 12Z" fill="#e5a860" stroke="#af7d48" stroke-width="2"/><path d="m194 98 24-1" stroke="#c2884c" stroke-width="1.5"/>
        <g class="zoo-feeding feed-penguin-beak"><path d="m193 98 29-2-11 18Z" fill="#e5a860" stroke="#af7d48" stroke-width="2"/><path d="m194 98 27-2-13 12Z" fill="#714f47"/><path d="m193 98 15-7 15 5Z" fill="#edb773" stroke="#af7d48" stroke-width="1.4"/></g>
        <ellipse cx="186" cy="101" rx="5.5" ry="2.5" fill="#e8bda0" opacity=".6"/><ellipse cx="231" cy="101" rx="5.5" ry="2.5" fill="#e8bda0" opacity=".6"/>
      </g>`,
    parrot: `
      <g class="parrot-tail" stroke="#365e87" stroke-width="2.5" stroke-linejoin="round">
        <path d="M226 144q16 30 40 71-21-4-39-28l-16-34Z" fill="#329bc1"/>
        <path d="M218 147q10 35 29 78-23-10-38-47l-7-26Z" fill="#4278b8"/>
        <path d="M212 151q10 31 27 62" fill="none" stroke="#92d1e3" stroke-width="2"/>
      </g>
      <g class="parrot-flight-wing wing-far"><path d="M208 112q-20-27-61-52-9 6 9 29l-21-12q-4 16 22 31l-23-6q4 20 37 25l31 4Z" fill="#3d92b5" stroke="#356a91" stroke-width="2.4" stroke-linejoin="round"/><path d="M207 114q-24-27-51-39 17 26 44 45Z" fill="#ebc96b"/></g>
      <path d="M188 89q31-17 51 10 20 27 2 51-13 20-35 14-23-7-26-32-2-23 8-43Z" fill="#e75f4e" stroke="#a74c43" stroke-width="3"/>
      <path d="M189 112q-5 32 19 44 8 3 17-1-25-16-25-43Z" fill="#f99268"/>
      <g class="parrot-wing" stroke-width="2.4" stroke-linejoin="round">
        <path d="M221 105q27-1 31 25l15 39q-15 1-25-10-6 4-14-3-19-15-19-34Z" fill="#388bc5" stroke="#356a91"/>
        <path d="M213 113q22-11 35 6l7 21q-12 6-20-4-10 5-22-9Z" fill="#f5cd56" stroke="#ca9c43"/>
        <path d="M218 103q23-3 28 15-10 8-19 1-9 5-17 0 0-10 8-16Z" fill="#e96950" stroke="#b95742"/>
        <path d="m232 139 14 17m-3-19 14 21" fill="none" stroke="#9fd4e8" stroke-linecap="round"/>
      </g>
      <g class="parrot-flight-wing wing-near" stroke-linejoin="round"><path d="M219 112q25-30 72-51 12 8-7 30l23-12q9 16-18 34l25-8q5 17-23 31l14-1q0 19-31 23-37 2-55-31Z" fill="#3d92bf" stroke="#356a91" stroke-width="2.4"/><path d="M220 111q24-21 57-31-12 30-41 48Z" fill="#efcc67" stroke="#ca9c43" stroke-width="2"/><path d="M219 107q18-11 30-5 5 16-14 27-18 5-22-8Z" fill="#e96950" stroke="#b95742" stroke-width="2"/><path d="m250 129 37-26m-31 35 35-17m-31 24 29-7" fill="none" stroke="#a0d5df" stroke-width="2" stroke-linecap="round"/></g>
      <g class="parrot-head">
        <path d="M164 98q-11-13-4-29 8-18 28-17 27 0 34 24 5 17-7 30-8 10-23 7-17-2-28-15Z" fill="#ed6953" stroke="#a74c43" stroke-width="3"/>
        <path d="M171 63q16-10 30 0" fill="none" stroke="#ffac80" stroke-width="4" stroke-linecap="round"/>
        <path d="M161 82q4-13 17-13 17 0 23 15 4 13-7 20-17 9-31-5Z" fill="#fff5dc"/>
        ${eye(178,84,0.97)}<path d="M184 65q13-7 20 5" stroke-width="3.5" stroke="#ffcd85" fill="none" stroke-linecap="round"/>
        <path d="m187 94 6 1m-8 4 5 1" fill="none" stroke="#e1a38a" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M160 94q7 5 4 12-4 6-11 3l-5-8Z" fill="#495864" stroke="#34454d" stroke-width="2"/>
        <path d="M162 82q-18-7-25 7-7 17 9 29 7-9 5-17l13-2q4-8-2-17Z" fill="#f6dba1" stroke="#655747" stroke-width="2.5"/>
        <path d="M136 98q0 12 10 20 7-9 5-17Z" fill="#3c4e5c"/>
        <path d="M142 89q6-6 13-2" fill="none" stroke="#fff3d1" stroke-width="3" stroke-linecap="round"/>
        <path class="zoo-feeding feed-parrot-beak" d="M147 106q9 1 16-5 1 12-8 14Z" fill="#495864" stroke="#34454d" stroke-width="1.8"/>
      </g>
      <g fill="none" stroke="#6b6663" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">
        <path class="parrot-perch-foot" d="M224 158 222 172m-7 5q5-9 10-1m-3-4q7-3 10 3"/>
        <path class="parrot-free-foot" d="M204 155Q210 164 209 174M202 177Q207 169 213 175M209 174Q214 171 218 175"/>
      </g>`,
    kangaroo: `
      <g class="kangaroo-tail"><path d="M243 157q37 20 96 35-31 10-65-6l-48-3Z" fill="#b98e68" stroke="#90674f" stroke-width="2.8"/><path d="M253 171q36 13 68 18" fill="none" stroke="#d8b58a" stroke-width="3.5" stroke-linecap="round"/></g>
      <g class="kangaroo-leg leg-far"><path d="M221 165q27 10 25 31-17 7-27 1l-22-17Z" fill="#bd946d" stroke="#90674f" stroke-width="2.8"/></g>
      <ellipse cx="232" cy="138" rx="40" ry="47" fill="#c79a73" stroke="#90674f" stroke-width="3"/>
      <path d="M202 118q-12 45 20 57 25-16 17-46Z" fill="#e6c494"/>
      <g class="joey">
        <path d="M218 134q-11-17-5-19 7 1 10 15 4-17 11-14 4 6-5 17" fill="#efa966" stroke="#935936" stroke-width="2"/>
        <ellipse cx="223" cy="141" rx="14" ry="12" fill="#f6bb77" stroke="#935936" stroke-width="2"/>
        <ellipse cx="222" cy="146" rx="8" ry="6" fill="#ffe3ac"/>
        <path d="M216 138v2m12-2v2m-7 4h2" stroke="#463436" stroke-width="3" stroke-linecap="round"/>
      </g>
      <path d="M205 144q15 12 33 0-2 23-15 25-14-5-18-25Z" fill="#d8ad7d"/><path d="M205 144q15 8 33 0" fill="none" stroke="#ac805d" stroke-width="2.2" stroke-linecap="round"/>
      <g class="kangaroo-leg"><path d="M223 151q25-7 35 15-6 27-40 32l-19 3q-19 2-11-9l25-8q-9-20 10-33Z" fill="#cc9f73" stroke="#946b53" stroke-width="2.8"/><path d="M226 158q12-4 19 6" fill="none" stroke="#e4bd8d" stroke-width="3" stroke-linecap="round"/><path d="m190 195 5 1m3-3 4 2" stroke="#946b53" stroke-width="1.6" stroke-linecap="round"/></g>
      <path d="M212 110q-6 17-20 23-8 3-8-4l14-15 2-13m24 15q-9 25-23 26-8 2-7-5l15-14" fill="#be906b" stroke="#946b53" stroke-width="3" stroke-linecap="round"/>
      <g class="kangaroo-head">
        <path d="M213 86q-12-15-6-40 13-6 16 34m2 6q5-29 18-31 11 12-8 38" fill="#c99b74" stroke="#946b53" stroke-width="3"/>
        <path d="M212 51q2 18 7 23m21-13q-2 10-9 18" fill="none" stroke="#e1b9a2" stroke-width="5" stroke-linecap="round"/>
        <path d="M205 76q32-11 39 14 8 23-26 25-28 5-41-13-3-8 12-13Z" fill="#cc9e76" stroke="#946b53" stroke-width="3"/>
        <path d="M182 101q11 11 32 7-7 12-25 6-11-3-7-13Z" fill="#e7c59b"/>
        <path d="M180 94q-13 7 2 13l7-11Z" fill="#6d5b4d"/>${eye(206,92,0.92)}<ellipse cx="216" cy="103" rx="6" ry="3" fill="#f39579"/>
        <path d="M191 105q7 4 12 1" stroke="#946b53" stroke-width="2" fill="none" stroke-linecap="round"/>
        <path class="zoo-feeding feed-kangaroo-mouth" d="M185 104q10 7 21 2-4 10-14 7-5-2-7-9Z" fill="#aa7d64" stroke="#8d674f" stroke-width="1.6"/>
      </g>`,
    dolphin: `
      <g class="dolphin-tail"><path d="M286 138q24-10 46 7 8 14-20 10 18 11 6 23-23-4-36-25Z" fill="#749bb6" stroke="#52758e" stroke-width="3"/></g>
      <path d="M236 96q9-29 33-29-7 23-13 30Z" fill="#80a6c0" stroke="#52758e" stroke-width="3"/>
      <path d="M144 119q-13-29 25-37 67-13 128 57-9 27-33 22-34-31-86-26-18-1-32-9l-19-3q-7-6 17-4Z" fill="#93b8cd" stroke="#52758e" stroke-width="3"/>
      <path d="M156 125q34-14 64-6 41 7 66 28-5 12-19 11-31-22-79-21-23 0-32-12Z" fill="#d5e6e5"/>
      <path d="M169 95q47-15 94 22-46-26-89-14" fill="#c5d9e4" opacity=".82"/>
      <path d="M227 124q3 28 30 41 8-2 2-13l-12-20Z" fill="#739bb5" stroke="#52758e" stroke-width="3"/>
      <circle cx="164" cy="114" r="4.7" fill="#3e5261"/><circle cx="165" cy="112" r="1.4" fill="#fff"/>
      <path d="M141 126q16 3 22-3" fill="none" stroke="#52758e" stroke-width="2.5" stroke-linecap="round"/>
      <g class="zoo-feeding feed-dolphin-jaw"><path d="M127 124q21 8 37-3-5 15-29 15-10-2-8-12Z" fill="#a9c9d4" stroke="#52758e" stroke-width="2"/><path d="M127 124q21 8 37-3-17 16-37 8Z" fill="#466774"/></g>
      <ellipse cx="170" cy="124" rx="6" ry="2.8" fill="#c194a1" opacity=".6"/>`,
    snake: `
      <g class="snake-glide" fill="none" stroke-linecap="round">
        <path d="${snakeGlide}" stroke="#536e58" stroke-width="24"/>
        <path d="${snakeGlide}" stroke="#73b989" stroke-width="19"/>
        <path d="${snakeGlide}" stroke="#648671" stroke-width="7" stroke-dasharray="3 18"/>
      </g>
      <g class="snake-coils" fill="none" stroke-linecap="round">
        <path d="M335 152q-8-28-41-20-20 4-20 14" stroke="#668570" stroke-width="10"/>
        <path d="M291 136C225 129 221 158 267 161C337 166 323 198 253 198C199 198 166 196 161 177C158 164 183 154 208 160" stroke="#536e58" stroke-width="26"/>
        <path d="M291 136C225 129 221 158 267 161C337 166 323 198 253 198C199 198 166 196 161 177C158 164 183 154 208 160" stroke="#73b989" stroke-width="21"/>
        <path d="M281 130q-40-4-40 13m46 29q28 6 15 13m-129-16q2-7 18-8" stroke="#b3c491" stroke-width="4"/>
        <path d="m262 136 8-7 9 8-7 7Zm-10 17 5-6 11 10-8 5Zm45 22 7-7 8 9-5 7Zm-29 19 8-8 11 5-6 8Zm-39 3 8-8 11 6-8 8Zm-38-9 7-5 9 8-7 5Zm-24-14 6-7 8 5-3 7Z" fill="#648671"/>
      </g>
      <g class="snake-upper">
        <g class="snake-neck" fill="none" stroke-linecap="round">
          <path d="M207 161C186 158 205 125 177 118" stroke="#536e58" stroke-width="26"/>
          <path d="M207 161C186 158 205 125 177 118" stroke="#73b989" stroke-width="21"/>
        </g>
        <ellipse class="zoo-feeding snake-bulge" cx="170" cy="123" rx="16" ry="13" fill="#a0b681" stroke="#62836a" stroke-width="2"/>
        <g class="snake-head">
          <path class="snake-tongue" d="M133 119q-12 2-22-1m3 1-8-4m8 4-7 3" fill="none" stroke="#b97672" stroke-width="2.7" stroke-linecap="round"/>
          <path d="M131 109q9-17 32-14 26 1 32 22-1 18-23 19-24 0-39-10-8-7-2-17Z" fill="#88cc86" stroke="#536e58" stroke-width="2.6"/>
          <path d="M129 119q19 8 46 5 6-1 11 0-4 10-24 10-22-1-33-11Z" fill="#e2d9a0"/>
          <path d="M162 99q13 0 20 10" fill="none" stroke="#d0dba8" stroke-width="3" stroke-linecap="round"/>
          ${eye(148,110,0.94)}<ellipse cx="161" cy="119" rx="5" ry="2.8" fill="#fa9984"/>
          <path d="M131 118q13 7 29 6m-26-10h2" fill="none" stroke="#647954" stroke-width="2" stroke-linecap="round"/>
          <g class="zoo-feeding snake-gape">
            <path d="M130 117q17 9 34 5-4 23-23 18-11-4-11-23Z" fill="#b7ca91" stroke="#536e58" stroke-width="2"/>
            <path d="M130 118q16 10 32 5-6 16-19 13-10-2-13-18Z" fill="#66584d"/>
          </g>
        </g>
      </g>`,
    lion: `
      <g class="lion-tail">
        <path d="M296 139q48 1 38-34-1-8 5-9" fill="none" stroke="#a77b51" stroke-width="6" stroke-linecap="round"/>
        <path d="M332 103q-7-14 4-20 12 2 10 15-4 9-14 5" fill="#8f644d"/>
      </g>
      <path class="lion-foreleg-far" d="M208 151q-3 24 0 45" fill="none" stroke="#bb915f" stroke-width="15" stroke-linecap="round"/>
      <path class="lion-hindleg-far" d="M282 149q7 22 0 47" fill="none" stroke="#bb915f" stroke-width="15" stroke-linecap="round"/>
      <g class="lion-forepaw"><path d="M194 150q-4 33 1 48h-17" fill="none" stroke="#d6aa72" stroke-width="18" stroke-linecap="round"/><path d="m176 198v5m6-5v5" stroke="#a87f55" stroke-width="1.8" stroke-linecap="round"/></g>
      <g class="lion-hindpaw"><path d="M280 151q9 20 2 47l-17 1" stroke="#d6aa72" stroke-width="18" stroke-linecap="round" fill="none"/><path d="m263 199v5m6-5v5" stroke="#a87f55" stroke-width="1.8" stroke-linecap="round"/></g>
      <ellipse cx="240" cy="138" rx="63" ry="37" fill="#dbb47b" stroke="#a77954" stroke-width="3"/>
      <path d="M214 116q33-18 63 3-34-7-65 4m19 44q31 5 59-14-11 18-50 24" fill="#efd09a" opacity=".9"/>
      <g class="lion-head">
        <path d="M139 59q9-16 28-13 15-12 30-1 20-1 26 17 18 8 15 29 10 17-3 31-1 21-22 26-14 15-31 9-20 6-31-10-21-3-23-24-13-16-4-32-3-23 15-32Z" fill="#bd5e34" stroke="#8e412b" stroke-width="2.8"/>
        <path d="M141 108q-9-18 3-31m19-20q10-7 20-3m22 8q14 6 17 20m-71 46q7 13 22 15m21 1q14-3 19-12" fill="none" stroke="#d09d6c" stroke-width="4" stroke-linecap="round"/>
        <path class="lion-ruff" d="M126 101q-9 14-17 12 6 14 20 13-4 13-8 14 10 6 25 1m81-66q9 7 17 4-2 13-6 17 4 11 13 12-4 13-16 14" stroke="#8e412b" stroke-width="2.6" fill="#bd5e34" stroke-linejoin="round"/>
        <g class="lion-front-face">
          <circle cx="152" cy="76" r="12" fill="#dcb075" stroke="#9e704a" stroke-width="2"/><circle cx="206" cy="72" r="12" fill="#dcb075" stroke="#9e704a" stroke-width="2"/>
          <path d="M145 100q-2-29 33-34 31-2 40 25 10 30-21 43-24 9-43-8-11-11-9-26Z" fill="#e9bf84" stroke="#af7d50" stroke-width="2.4"/>
          <path d="M157 112q12-12 24-3 14-10 25 0 8 14-10 21-25 6-40-4-5-6 1-14Z" fill="#f7dfb1"/>
          ${eye(164,97,0.98)}${eye(196,97,0.98)}
          <path d="m159 117 3 1m38-1 3-1" fill="none" stroke="#bf996c" stroke-width="1.6" stroke-linecap="round"/>
          <g class="lion-roar">
            <path d="M168 117q2 23 15 22 12-3 11-23Z" fill="#753942" stroke="#783f31" stroke-width="2"/>
            <path d="M174 132q10-8 17-1-7 12-17 1" fill="#fb958e"/>
            <path d="m170 117 4 8 3-8m10 0 4 8 2-8" fill="ivory"/>
          </g>
          <path d="M173 108q9-4 18-1l-9 8Z" fill="#71554c"/><path d="M181 115q-2 6-10 4m10-4q4 5 11 3" fill="none" stroke="#956d55" stroke-width="2" stroke-linecap="round"/>
        </g>
        <g class="zoo-feeding lion-hunt-face">
          <circle cx="190" cy="77" r="13" fill="#dcb075" stroke="#9e704a" stroke-width="2"/><circle cx="190" cy="77" r="6" fill="#c4936b"/>
          <path d="M149 94q7-20 27-22 28-2 38 24 9 23-10 35-21 11-45-3-21 1-30-10-6-8 5-15Z" fill="#e6ba7f" stroke="#af7d50" stroke-width="2.4"/>
          <path d="M131 108q9-9 23-8 17 8 11 23-19 7-33-4-5-4-1-11Z" fill="#f3d8a6"/>
          <path d="M151 88q8-5 15 0" fill="none" stroke="#986747" stroke-width="2.4" stroke-linecap="round"/>
          ${eye(154,94,0.88)}
          <path d="M128 107q6-5 15-1l-7 8Z" fill="#71554c"/>
          <path d="M136 114q5 8 16 3" fill="none" stroke="#956d55" stroke-width="2" stroke-linecap="round"/>
        </g>
      </g>`,
  };

  const fish = (x, y, color) => `<g transform="translate(${x} ${y})">
    <path d="M0 0q-11-13-25 0 13 12 25 0Zm-25 0-10-8v16Z" fill="${color}" stroke="#4c8691" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="-7" cy="-2" r="1.9" fill="#385964"/>
  </g>`;
  const food = {
    elephant: `<g class="zoo-feeding">
      <ellipse cx="107" cy="202" rx="28" ry="5" fill="#b89f70"/>
      <path d="m80 201 12-12 8 5 10-11 7 12 13-6 6 12q-24 8-56 0Z" fill="#dbba6b" stroke="#ad914d" stroke-width="2"/>
      <g class="feed-elephant-hay" fill="none" stroke-linecap="round">
        <path d="M108 188q1-11-6-18m6 18 5-19m-5 19 14-13m-14 13-12-8" stroke="#ac893b" stroke-width="3"/>
        <path d="m107 183-5-13m8 13 3-14m-1 15 10-9" stroke="#efd283" stroke-width="2"/>
      </g>
    </g>`,
    giraffe: `<g class="zoo-feeding">
      <path d="M85 112q28-2 54-16m-34 13-11-11m22 8 7-16" fill="none" stroke="#866b46" stroke-width="5" stroke-linecap="round"/>
      <path d="M97 101q-16 2-19-12 14-6 19 12m19 4q-13 11-22 3 7-10 22-3m2-4q-4-17 10-21 6 14-10 21" fill="#7ca66a" stroke="#5e8552" stroke-width="2"/>
      <path class="feed-giraffe-leaf" d="M135 98q0-15 14-16 7 14-14 16Z" fill="#91b26b" stroke="#5e8552" stroke-width="2"/>
    </g>`,
    seal: `<g class="zoo-feeding feed-seal-fish">${fish(81, 85, '#82b8ce')}</g>`,
    monkey: `<g class="zoo-feeding">
      <path d="M178 180q17 8 43 0l-4 7q-18 8-34 0Z" fill="#bd9b65" stroke="#91784e" stroke-width="2"/>
      <path class="monkey-served-banana" d="M185 171q23 5 25-13l6-2q4 23-23 24Z" fill="#f4ce68" stroke="#b59149" stroke-width="2" stroke-linejoin="round"/>
    </g>`,
    panda: `<g class="zoo-feeding feed-panda-bamboo">
      <path d="M218 146l41 24m-30-18 1-14m14 24 13-4" fill="none" stroke="#668d52" stroke-width="4.5" stroke-linecap="round"/>
      <path class="feed-panda-leaf-tip" d="M218 146q-17 3-19-10 15-3 19 10Z" fill="#99ad62" stroke="#598154" stroke-width="1.6"/>
      <path class="feed-panda-leaf-top" d="M221 148q2-19 14-18-1 16-14 18Z" fill="#7ea467" stroke="#598154" stroke-width="1.6"/>
      <path d="M237 157q-16 8-23-1 15-5 23 1m8 5q11-14 23-7-8 12-23 7" fill="#88aa62" stroke="#598154" stroke-width="1.6"/>
      <path d="m234 153-3 5m17 3-3 5" stroke="#a4be72" stroke-width="2.2" stroke-linecap="round"/>
    </g>`,
    penguin: `<g class="zoo-feeding feed-penguin-fish"><g transform="translate(171 125) scale(.78) translate(-171 -125)">${fish(171, 125, '#97bbc1')}</g></g>`,
    parrot: `<g class="zoo-feeding feed-parrot-nut">
      <path class="feed-parrot-shell" d="M155 162q4-10 18-7 9 7 2 15-9 7-18 0Z" fill="#bf8d55" stroke="#8d6748" stroke-width="2"/>
      <path class="feed-parrot-shell" d="M159 163q7-5 14-4" fill="none" stroke="#e3bb81" stroke-width="2.4" stroke-linecap="round"/>
      <path class="feed-parrot-kernel" d="M159 162q6-7 14-2 3 6-5 10-8 0-9-8Z" fill="#f3d9a3" stroke="#a47c50" stroke-width="1.4"/>
      <g class="feed-parrot-shell-fall" fill="#bf8d55" stroke="#8d6748" stroke-width="1.4"><path d="m155 162 5-5 2 11-6 2Z"/><path d="m170 156 6 2 1 8-6-2Z"/></g>
    </g>`,
    kangaroo: `<g class="zoo-feeding feed-kangaroo-grass">
      <path d="M136 187q6-7 1-13 8 0 10 8 5-11 11-14-1 8-4 14 6-6 15-6-4 9-22 13Z" fill="#92ac61" stroke="#678754" stroke-width="2"/>
      <path class="feed-kangaroo-blade" d="M145 185q-8-12-5-21 9 6 9 16 0-14 9-18-1 12-8 21Z" fill="#a9be69" stroke="#678754" stroke-width="1.7"/>
    </g>`,
    dolphin: `<g class="zoo-feeding">
      <g class="feed-dolphin-fish">${fish(62, 167, '#84c0b6')}</g>
      <g class="feed-dolphin-bubbles" fill="none" stroke="#f0fbef" stroke-width="2">
        <ellipse cx="119" cy="182" rx="17" ry="4"/><circle cx="99" cy="169" r="3"/><circle cx="90" cy="177" r="2"/><circle cx="135" cy="158" r="3.5"/>
      </g>
    </g>`,
    snake: `<g class="zoo-feeding">
      <path d="M84 157q12-11 24-5 14-6 28 6-16 18-48 8Z" fill="#c7aa7a" stroke="#a78a62" stroke-width="2"/>
      <path d="M91 158q15-5 32-2m-32 7q12 1 19-3m5 4 10-3" fill="none" stroke="#e1c99a" stroke-width="2" stroke-linecap="round"/>
      <path class="snake-egg" d="M101 148q0-13 9-17 9-1 11 15 1 11-9 12-11 1-11-10Z" fill="#fcf2d6" stroke="#b5a483" stroke-width="2"/>
      <path class="snake-shell" d="m102 152 6-6 4 4 4-5 5 6q-4 9-12 6Z" fill="#fbf1d3" stroke="#b5a483" stroke-width="1.7"/>
    </g>`,
  };

  const huntPrey = {
    rabbit: `
      <g class="hunt-prey hunt-rabbit" data-zoo-prey="rabbit">
        <path class="hunt-rabbit-legs" d="M198 186q-2 7-11 9m29-7q9 1 9 8h-15" fill="none" stroke="#887c74" stroke-width="5" stroke-linecap="round"/>
        <circle cx="229" cy="181" r="7" fill="#f8eee0" stroke="#a69081" stroke-width="1.8"/>
        <ellipse cx="213" cy="181" rx="17" ry="13" fill="#b4a295" stroke="#887c74" stroke-width="2"/>
        <path d="M206 185q10-7 18-1-2 11-15 8Z" fill="#ddc7b3"/>
        <g class="hunt-rabbit-ears">
          <path d="M198 172q-12-13-8-27 5-2 13 22m-1 4q-4-20 4-27 7 2 3 25" fill="#b9a69b" stroke="#887c74" stroke-width="2" stroke-linejoin="round"/>
          <path d="m193 151 6 13m8-14-1 14" fill="none" stroke="#e8bbb1" stroke-width="3" stroke-linecap="round"/>
        </g>
        <path d="M187 170q9-12 21-3 8 9 2 17-7 7-19 1-9-3-9-9Z" fill="#cebaac" stroke="#887c74" stroke-width="2"/>
        <circle cx="195" cy="173" r="3" fill="#534f45"/><circle cx="194" cy="172" r="1" fill="#fff9e9"/>
        <path d="m181 176 5-1-2 4Z" fill="#956b66"/>
      </g>`,
    chicken: `
      <g class="hunt-prey hunt-chicken" data-zoo-prey="chicken">
        <path class="hunt-chicken-foot-far" d="m218 185-1 9-5 2m5-2 4 2" fill="none" stroke="#a97948" stroke-width="2.4" stroke-linecap="round"/>
        <path class="hunt-chicken-foot" d="m208 187-2 9-7 1m7-1 3 3" fill="none" stroke="#ad7847" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M221 174q10-2 15-9 3 12-12 20" fill="#e6ab56" stroke="#b9844e" stroke-width="2"/>
        <path d="M199 178q2-15 18-13 13 2 12 14-4 15-20 11-11-3-10-12Z" fill="#f2c569" stroke="#b9844e" stroke-width="2"/>
        <path class="hunt-chicken-wing" d="M209 175q6-7 16-3-2 11-12 12-6-1-4-9Z" fill="#f9d77c" stroke="#bd9050" stroke-width="1.8"/>
        <path d="M193 159q-4-11 2-10 4 2 4 5 4-6 7-3 1 5-4 9Z" fill="#d4895f" stroke="#b7744f" stroke-width="1.5"/>
        <circle cx="198" cy="167" r="12" fill="#f7d47a" stroke="#b9844e" stroke-width="2"/>
        <path d="m187 167-9 4 11 3Z" fill="#d5914f" stroke="#ad7847" stroke-width="1.6"/>
        <circle cx="193" cy="165" r="2.7" fill="#51493d"/><circle cx="192" cy="164" r=".8" fill="#fff9e9"/>
      </g>`,
  };
  const huntForeground = `
    <g class="hunt-dust" fill="#f7e4af" stroke="#d1af77" stroke-width="1.5">
      <ellipse cx="61" cy="192" rx="20" ry="9"/><circle cx="46" cy="186" r="7"/><circle cx="78" cy="182" r="7"/>
      <path d="m35 193-8-2m63 1 10-3" stroke-linecap="round"/>
    </g>
    <path d="M34 212q2-10-5-16 10 0 15 9-1-15 6-19 7 9 5 16 8-11 16-10-3 9-12 17 10-3 17 1-14 9-42 2Z" fill="#9bae73" stroke="#81965c" stroke-width="1.8"/>
    <path d="M40 211q11-5 13-11m1 13 11-7" fill="none" stroke="#bdc78c" stroke-width="2" stroke-linecap="round"/>`;
  const star = '<path d="M0-11 3-4 11-3 5 2 7 10 0 6-7 10-5 2-11-3-3-4Z" fill="#ffcf48" stroke="#fff9ce" stroke-width="2" stroke-linejoin="round"/>';
  const sparkle = '<path d="M0-8Q1-1 7 0Q1 1 0 8Q-1 1-7 0Q-1-1 0-8Z" fill="#fff8b9" stroke="#fff" stroke-width="1.2"/>';
  const flake = '<path d="M-8 0H8M-4-7 4 7M-4 7 4-7" stroke="white" stroke-width="3.2" stroke-linecap="round"/>';
  const leaf = '<path d="M-9 3Q-6-11 10-4Q8 9-9 3Z" fill="#a4d24e" stroke="#54874e" stroke-width="1.4"/><path d="M-10 5 5-3" stroke="#54874e" stroke-width="1.5"/>';
  const flower = '<path d="M0 0q-14-14 0-15Q14-14 0 0Q14-14 15 0Q14 14 0 0Q14 14 0 15Q-14 14 0 0Q-14 14-15 0Q-14-14 0 0" fill="#fff8f2"/><circle r="5" fill="#ffac39"/>';
  const butterfly = `<g class="zoo-butterfly">
    <g class="flutter"><path d="M0 0C-19-27-27-4-12 0Q-19 13-8 11Q-2 9 0 0C19-27 27-4 12 0Q19 13 8 11Q2 9 0 0" fill="#ff8b60" stroke="#b95155" stroke-width="2"/>
    <path d="M-12-6l4 3m20-3-4 3" stroke="#fff3be" stroke-width="4" stroke-linecap="round"/></g>
    <path d="M0 4V-4l-4-6m4 6 4-6" fill="none" stroke="#744143" stroke-width="2.6" stroke-linecap="round"/></g>`;
  const banana = '<path d="M-14-5Q2 7 10-12L14-11Q11 13-9 6Z" fill="#ffdd50" stroke="#bf7c32" stroke-width="2"/>';
  const ring = (x, y, color) => `<g transform="translate(${x} ${y}) rotate(10)">
    <ellipse rx="23" ry="71" fill="none" stroke="${color}" stroke-width="9"/>
    <ellipse rx="23" ry="71" fill="none" stroke="#fff8da" stroke-width="4" stroke-dasharray="9 16"/>
    <g transform="translate(0 -71)">${star}</g></g>`;
  function shower(shape, count = 12) {
    return Array.from({ length: count }, (_, i) => `<g transform="translate(${15 + (i*83)%420} -40) scale(${.6 + (i%5)*.12})">
      <g class="zoo-drift" style="animation-delay:${-i*.79}s;animation-duration:${3.2+i%4*.67}s">${shape}</g></g>`).join('');
  }
  function burst(shape, x, y, duration, delay, n = 7) {
    return `<g transform="translate(${x} ${y})">${Array.from({ length:n }, (_,i) => {
      const angle = (.08 + i/(n-1)*.84)*Math.PI, r = i%2 ? 62 : 92;
      return `<g class="zoo-burst" style="--dx:${Math.cos(angle)*r}px;--dy:${-Math.sin(angle)*r}px;animation-duration:${duration}s;animation-delay:${delay}s">${shape}</g>`;
    }).join('')}</g>`;
  }
  const rainbow = ['#f76572','#ff9d46','#ffda50','#78d787','#55b8ed','#a887e6'].map((color,i) =>
    `<path d="M${32+i*6} 163A${166-i*6} ${148-i*6} 0 0 1 ${364-i*6} 163" fill="none" stroke="${color}" stroke-width="7"/>`).join('');
  const pool = '<ellipse cx="98" cy="188" rx="65" ry="21" fill="#60bad6" stroke="#cdf3f8" stroke-width="3"/><ellipse class="zoo-ripple" cx="105" cy="183" rx="31" ry="8" fill="none" stroke="#eaf8ee" stroke-width="3"/>';
  const jet = `<g class="zoo-spray" fill="none" stroke-linecap="round">
    <path d="M104 103Q33-35 48 180" stroke="#45b7ec" stroke-width="14"/>
    <path d="M104 103Q33-35 48 180" stroke="#c1f9ff" stroke-width="6"/>
    <path d="M104 103Q17-47 18 168M104 103Q49-27 74 176" stroke="#95e5fa" stroke-width="4" stroke-dasharray="11 9"/>
    </g>${burst('<circle r="6" fill="#8ce7fa" stroke="white" stroke-width="1.5"/>',54,184,2.2,.88)}`;
  const fireflies = Array.from({length:12}, (_,i)=>`<g transform="translate(${26+(i*79)%410} ${40+i*73%140})">
    <g class="firefly" style="animation-delay:${-i*.38}s"><circle r="13" fill="#fffe8c" opacity=".25"/><circle r="5" fill="#fffdb4"/>${sparkle}</g></g>`).join('');
  const showProps = {
    elephant: {
      intro: pool + '<g class="zoo-bubbles" fill="#8ddbf9" stroke="white" stroke-width="2"><circle cx="90" cy="179" r="6"/><circle cx="117" cy="187" r="4"/><circle cx="98" cy="192" r="3"/></g>',
      middle: pool + jet,
      finale: '<g class="rainbow-bridge">' + rainbow + '</g>' + pool + jet + shower(sparkle),
    },
    giraffe: {
      intro: butterfly,
      middle: shower(flower, 8) + butterfly + burst(flower,116,210,4,1.35) + burst(flower,334,210,4,3.35),
      finale: shower(flower) + butterfly,
    },
    monkey: {
      intro: '<path d="M160-20Q155 92 249 134" stroke="#658f4f" fill="none" stroke-width="6"/>' + shower(leaf, 6),
      middle: '<g class="monkey-vine"><path d="M207-20V19Q264 24 288 65" fill="none" stroke="#567c40" stroke-width="6" stroke-linecap="round"/><path d="M242 38q-14-2-18-14 13-1 18 14m15 17q11-14 22-10-3 12-22 10" fill="#9fc849"/></g>' +
        burst(banana,87,116,3, .68,5) + burst(banana,355,112,3,2.18,5),
      finale: shower(leaf, 9) + burst(star,215,116,3,1,9),
    },
    panda: {
      intro: shower(leaf, 7),
      middle: burst(leaf,325,200,4,1.55) + burst(leaf,115,200,4,3.55),
      finale: shower(leaf) + burst(flower,215,142,3,1),
    },
    penguin: {
      intro: shower(flake, 8),
      middle: '<path d="M47 197q114-29 349 4m-311 13q177-18 259 0" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>' +
        burst(flake,356,198,4,1.6) + burst(flake,94,198,4,3.6),
      finale: shower(flake, 19) + burst(sparkle,218,204,2.5,1.9,11),
    },
    parrot: {
      intro: shower(leaf, 6),
      middle: ring(105,106,'#ef7051') + ring(345,105,'#985be5') + burst(sparkle,105,106,4,1) + burst(sparkle,345,105,4,3),
      finale: shower(star, 10),
    },
    kangaroo: {
      intro: '<g transform="translate(112 195)">' + flower + '</g>',
      middle: [151,225,299].map((x,i) => `<g transform="translate(${x} 196)"><path d="M0 4q-23-8-20-22 15 2 20 19 5-16 20-18 0 15-20 21Z" fill="#699949"/><g transform="translate(0 -17)">${flower}</g></g>${burst(sparkle,x,183,4,.58+i*1.33,5)}`).join(''),
      finale: shower(flower, 10),
    },
    snake: { intro: fireflies, middle: fireflies + burst(sparkle,100,155,4,1.65), finale: fireflies + shower(sparkle) },
    lion: {
      intro: burst('<circle r="10" fill="#f4d9ac"/>',209,215,4,2.1,9),
      middle: '<g class="lion-ball"><circle r="22" fill="#fa7953" stroke="#bd4d40" stroke-width="3"/>' + star + '</g>',
      finale: '<g class="roar-waves" fill="none" stroke="#fff5ae" stroke-width="6" stroke-linecap="round"><path d="M101 76q-19 25-2 51m-17-67q-33 42-3 80m197-75q20 20 8 45m11-64q33 31 12 75"/></g>' + shower(star),
    },
  };
  const flowingWater = '<path d="M0 158Q56 146 115 160t130-1 205-6v85H0Z" fill="#a3cfd3"/><path d="M0 183q76-18 158-5t167 5 125-11v66H0Z" fill="#88b8c9"/><path d="M0 219q89-23 168-11t140 6 142-8v32H0Z" fill="#77aabb"/><path d="M18 177h54m271-9h65m-204 35h42m-209 16h26m285 4h28m-58-31h42" stroke="#daefe8" stroke-width="3" fill="none" stroke-linecap="round"/>';
  // The resident is the only full exhibit in the page. Thumbnails use the bare animal art.
  const forestTypes = new Set(['monkey', 'panda', 'parrot', 'snake']);
  const lightingDefs = `
    <linearGradient id="zoo-sky" gradientUnits="userSpaceOnUse" x2="0" y2="133">
      <stop stop-color="var(--z-zenith)"/><stop offset=".6" stop-color="var(--z-sky)"/><stop offset="1" stop-color="var(--z-horizon)"/>
    </linearGradient>
    <linearGradient id="zoo-mist" gradientUnits="userSpaceOnUse" x2="0" y2="177">
      <stop stop-color="var(--z-horizon)" stop-opacity="0"/><stop offset=".68" stop-color="var(--z-horizon)" stop-opacity=".38"/>
      <stop offset="1" stop-color="var(--z-horizon)" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="zoo-halo">
      <stop stop-color="var(--z-glow)" stop-opacity=".9"/><stop offset=".4" stop-color="var(--z-glow)" stop-opacity=".4"/>
      <stop offset="1" stop-color="var(--z-glow)" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="zoo-lamplight">
      <stop stop-color="#fff9b2"/><stop offset=".25" stop-color="#ffcb5b" stop-opacity=".56"/><stop offset="1" stop-color="#ff9b46" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="zoo-rays" x2="0" y2="1">
      <stop stop-color="var(--z-glow)" stop-opacity="0"/><stop offset=".18" stop-color="var(--z-glow)" stop-opacity=".6"/>
      <stop offset="1" stop-color="var(--z-glow)" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="zoo-aurora" x2="0" y2="1">
      <stop stop-color="#769bff" stop-opacity="0"/><stop offset=".77" stop-color="#52edcb" stop-opacity=".5"/><stop offset="1" stop-color="#b3fae5" stop-opacity="0"/>
    </linearGradient>
    <filter id="zoo-dawn" color-interpolation-filters="sRGB">
      <feColorMatrix values=".91 .03 0 0 .04   0 .86 .08 0 .04   .09 .09 .78 0 .1   0 0 0 1 0"/>
    </filter>
    <filter id="zoo-dusk" color-interpolation-filters="sRGB">
      <feColorMatrix values="1 .12 0 0 .03   .09 .71 0 0 .02   .09 0 .5 0 .08   0 0 0 1 0"/>
    </filter>
    <filter id="zoo-night" color-interpolation-filters="sRGB">
      <feColorMatrix values=".29 0 0 0 .02   0 .39 .09 0 .03   .08 .09 .37 0 .17   0 0 0 1 0"/>
    </filter>`;

  function sky(type) {
    const forest = forestTypes.has(type);
    const cloud = '<path d="M0 10Q2 4 11 5Q19-7 32 3Q45 0 50 10Z"/>';
    return `<rect x="-6" y="-4" width="462" height="310" fill="url(#zoo-sky)"/>
      <g class="zoo-starlight">
        ${type === 'penguin' ? '<path fill="url(#zoo-aurora)" d="M0-8H450V34Q395 99 316 69T163 68Q48 112 0 61Z"/>' : ''}
        <g fill="#fffde6">${Array.from({length:42}, (_,i) =>
          `<g transform="translate(${(17+i*113)%447} ${6+i*37%91})">${i%6
            ? `<circle r="${.65+i%4*.21}" opacity="${.57+.1*(i%5)}"/>`
            : '<path d="M0-4L1-1L4 0 1 1 0 4-1 1-4 0-1-1Z"/>'}</g>`).join('')}</g>
      </g>
      <g class="zoo-orbit">
        <circle r="84" fill="url(#zoo-halo)"/>
        <g class="zoo-sun">
          <circle r="21" fill="var(--z-sun)"/>
          <path d="M0-27v-5M19-19l4-4M27 0h5M19 19l4 4M0 27v5M-19 19l-4 4M-27 0h-5M-19-19l-4-4" stroke="var(--z-sun)" stroke-width="2.8" stroke-linecap="round"/>
        </g>
        <path class="zoo-moon" d="M6-19A20 20 0 1 0 20 9A17 17 0 0 1 6-19M17-17l1.5 5 5 1.5-5 1.5-1.5 5-1.5-5-5-1.5 5-1.5Z" fill="#fff6ce"/>
      </g>
      ${forest ? '' : `<g class="zoo-clouds" fill="var(--z-cloud)">
        <g transform="translate(26 24) scale(1.14)">${cloud}</g><g transform="translate(335 18) scale(1.42)">${cloud}</g>
        <path d="M21 43h76M302 45h35" stroke="var(--z-cloud)" stroke-width="3" stroke-linecap="round"/>
      </g>`}
      ${!forest && type !== 'penguin' ? '<path d="M-6 124Q40 89 91 108T207 103T316 102T456 98V167H-6Z" fill="var(--z-ridge)"/>' : ''}`;
  }

  function eveningLights(type) {
    if (type === 'penguin') {
      return `<g class="zoo-ice-light" fill="var(--z-glow)">
        <ellipse cx="219" cy="197" rx="177" ry="52" fill="url(#zoo-halo)" opacity=".42"/>
        ${[[86,184],[115,202],[337,186],[311,229],[396,160],[28,151]].map(([x,y]) =>
          `<path transform="translate(${x} ${y})" d="M0-6L1-1 5 0 1 1 0 6-1 1-5 0-1-1Z"/>`).join('')}
      </g>`;
    }
    return `<g class="zoo-lanterns">
      ${[[type === 'panda' ? 68 : 34,222],[414,214]].map(([x,y]) => `<g transform="translate(${x} ${y})">
        <ellipse cy="19" rx="31" ry="9" fill="url(#zoo-lamplight)" opacity=".7"/>
        <path d="M0 19V0" stroke="#513342" stroke-width="4"/>
        <circle cy="-3" r="40" fill="url(#zoo-lamplight)"/>
        <path d="M-6-10H6L4 3H-4Z" fill="#fff8bf" stroke="#8a5039" stroke-width="1.5"/>
        <path d="M-9-10L0-17 9-10ZM-5 3H5V5H-5Z" fill="#522e46"/>
      </g>`).join('')}
    </g>
    <g class="zoo-fireflies">${Array.from({length:forestTypes.has(type) ? 18 : 10},(_,i) =>
      `<g transform="translate(${i%2 ? 333+i*23%105 : 12+i*37%105} ${90+i*47%115})">
        <g style="animation-delay:-${i%8*.53}s"><circle r="9" fill="url(#zoo-lamplight)"/><circle r="1.6" fill="#fffad2"/></g>
      </g>`).join('')}</g>`;
  }
  function tree(x, y, scale, color) {
    return `<g transform="translate(${x} ${y}) scale(${scale})"><path d="M0 70V11m0 37-19-23m19 16 20-17" fill="none" stroke="#9a845e" stroke-width="7" stroke-linecap="round"/><path d="M-43 21q2-27 21-25 12-22 29-1 28-9 38 20-27 17-57 8-18 8-31-2Z" fill="${color}"/><path d="M-35 14q9-15 25-12 25-8 44 9-30-11-69 3" fill="#d7dca4" opacity=".52"/></g>`;
  }
  function sprouts(xs, y, color) {
    return xs.map((x, i) => `<path d="M${x} ${y+i%3*5}q-11-9-9-17 9 1 10 13 5-9 13-8-4 8-14 12" fill="${color}"/>`).join('');
  }
  function fern(x, y, scale, color) {
    return `<g transform="translate(${x} ${y}) scale(${scale})" fill="${color}"><path d="M0 0q-35-17-36-45 24 9 36 45m0 0q-13-35 0-58 14 25 0 58m0 0q16-40 43-44Q35-14 0 0m0 0q-32 2-45-17Q-19-23 0 0m0 0q27-18 48-9Q29 7 0 0"/><path d="M0 0v-44M0 0l-27-34M0 0l33-34" fill="none" stroke="#c6d4a3" stroke-width="1.5" opacity=".55"/></g>`;
  }
  function dryGrass(xs, y, color) {
    return xs.map((x,i) => `<path d="M${x} ${y+i%3*4}l-8-18m8 18-1-25m1 25 10-19m-10 19 16-6" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round"/>`).join('');
  }
  function habitat(type, hunting) {
    if (type === 'elephant') return `
      <path d="M0 127q55-27 104-8t97 2 111-11 138 18v110H0Z" fill="#adc4a0"/>
      ${tree(35,62,1.05,'#729b79')}${tree(410,59,1.3,'#789f7c')}
      <path d="M0 161q79-27 150 5 47 14 112-4 111-24 188 10v66H0Z" fill="#d1bf91"/>
      <path d="M0 155q67-23 113 26 32 32-10 57H0Z" fill="#84bdbd" stroke="#b5d7ca" stroke-width="5"/>
      <path d="M0 201q64-26 105 10l-5 27H0Z" fill="#69a6ad"/>
      <g class="habitat-water" fill="none" stroke="#d8efde" stroke-width="3" stroke-linecap="round"><path d="M13 178h37m-22 26h40m-64 20h29m39-38h15"/></g>
      <ellipse cx="237" cy="209" rx="93" ry="15" fill="#b59b79" opacity=".6"/>
      <path d="M344 194q-9-24 14-30 19-8 30 13 25-12 37 15l-6 15h-64Z" fill="#a8ab99"/>
      <path d="M350 183q13-13 26-3m13 6q12-6 22 5" fill="none" stroke="#d2cfb1" stroke-width="4" stroke-linecap="round"/>
      <g stroke="#698767" stroke-width="3" fill="none" stroke-linecap="round"><path d="M13 162v-35m4 36 9-27m-13 24-8-16M116 230l6-34m1 34 11-22"/><path d="M13 125v-10m13 18 3-10m93 71 2-8" stroke="#a88c56" stroke-width="5"/></g>
      ${sprouts([157,335,413,435],231,'#8da46b')}`;
    if (type === 'giraffe') return `
      <path d="M0 132q112-9 219-2t231-9v117H0Z" fill="#d9d4a0"/>
      <path d="M0 164q118-17 239-9t211-14v97H0Z" fill="#c9c58a"/>
      ${tree(53,90,.63,'#91a376')}${tree(118,112,.34,'#a2ad7a')}
      <g stroke-linecap="round"><path d="M390 197 378 96m3 27-48-35m49 23 35-32" fill="none" stroke="#9a8057" stroke-width="9"/>
      <path d="M286 82q6-22 31-21 12-25 40-17 20-23 47-4 34-5 48 31-42 16-87 13-47 11-79-2Z" fill="#7e9d68"/>
      <path d="M303 69q26-17 54-10 23-15 52-5 15-1 27 11-70-10-133 4" fill="#afc382"/>
      <path d="M343 91q8 13 3 26m16-26q7 11 2 20" fill="none" stroke="#bba26b" stroke-width="3"/></g>
      <path d="M0 205q96-23 195-9t255-9v51H0Z" fill="#e5d6a3"/>
      ${dryGrass([17,62,104,344,418,443],216,'#a1a56a')}
      <path d="M139 227h48m139-9h36m-310 12h28" stroke="#c4b47e" stroke-width="2" stroke-linecap="round"/>`;
    if (type === 'monkey') return `
      <path d="M0 53Q34 18 70 47Q102 34 136 70Q179 48 223 89Q262 53 297 77Q329 39 371 59Q412 12 450 44V238H0Z" fill="#7fa88d"/>
      <path d="M0 117q52-35 98-6t104 3 124-12 124 5v131H0Z" fill="#5e947b"/>
      <path d="M0 187q115-27 218 1t232-12v62H0Z" fill="#86aa83"/>
      <path d="M12 238q21-83 12-163L18-5h32l3 89q-8 81 21 154Zm386 0q20-91 9-164L402-5h30l-5 99q-5 94 23 144Z" fill="#8c795d"/>
      <path d="M34 11q12 82-3 146m387-145q-9 91 4 141" fill="none" stroke="#b39d73" stroke-width="5" stroke-linecap="round"/>
      <g class="habitat-vines" fill="none" stroke="#436f59" stroke-width="4" stroke-linecap="round"><path d="M90-10q-19 87 12 143M342-10q31 86 1 132"/></g>
      <path d="M0 0H146Q138 16 121 17Q93 50 63 31Q24 51 0 32ZM304 0H450V31Q419 53 378 28Q340 47 319 21Z" fill="#4f8969"/>
      <path d="M3 3q55 27 100-2m224 0q54 27 120 2" fill="none" stroke="#7ca975" stroke-width="9" stroke-linecap="round"/>
      <path d="M57 205q53-11 116-10 89 0 208-28" fill="none" stroke="#927653" stroke-width="13" stroke-linecap="round"/>
      <path d="M57 201q62-10 120-9 67 3 184-24" fill="none" stroke="#ba9968" stroke-width="4" stroke-linecap="round"/>
      ${fern(28,235,.9,'#47795d')}${fern(417,235,1.1,'#447a5b')}${sprouts([90,326,363],231,'#b0c38d')}`;
    if (type === 'snake') return `
      <path d="M0 72Q66 46 118 74T220 79T350 68T450 77V238H0Z" fill="#acbfa0"/>
      <path d="M21-4h15l17 138-14 37Zm363 0h20l-8 146-13 20Z" fill="#8c9678"/>
      <path d="M0 159q89-26 183-4t267-14v97H0Z" fill="#b8b68d"/>
      <path d="M328 149q3-48 35-65 32-4 47 21l40 54v52H334Z" fill="#9ba28c"/>
      <path d="m345 112 20-17 17 5m19 19 17 27" fill="none" stroke="#c1c2a8" stroke-width="4" stroke-linecap="round"/>
      <path d="M0 193q87-15 169 6t281-5v44H0Z" fill="#d4c5a0"/>
      <path d="M0 176 78 158q15 9 4 23L0 201" fill="#927958" stroke="#7b6a50" stroke-width="3"/>
      <ellipse cx="77" cy="169" rx="12" ry="14" fill="#c6a477" stroke="#7b6a50" stroke-width="3"/><ellipse cx="77" cy="169" rx="6" ry="8" fill="none" stroke="#a08058" stroke-width="2"/>
      <path d="M94 213l25-24 42-11 42 9 110-3 21 9 22 18-40 13H133Z" fill="#b8a58a" stroke="#a28b6e" stroke-width="2"/>
      <path d="M119 206q62-23 103-9 31-6 102 8l10 9-52 5H146Z" fill="#d7bd97"/>
      ${fern(15,232,.75,'#6f9066')}${fern(425,225,.9,'#7c956a')}
      <g fill="#b48e5c"><path d="m61 219 11-9 15 2-13 9Z"/><path d="m366 221 9-7 17 6-16 4Z"/></g>`;
    if (type === 'penguin') return `
      <path d="m0 135 44-59 35 30 39-62 59 85 47-39 56 42 42-59 41 40 36-60 51 72v63H0Z" fill="#a7cbdc"/>
      <path d="m84 96 34-52 34 49-28-10-13 8-12-5m272-8 23-35 26 37-24-10-11 7M24 105l20-29 19 17-18-6-9 14" fill="#f4fcfc"/>
      <path d="M0 139h450v99H0Z" fill="#5f9fbd"/>
      <g class="habitat-water" stroke="#acd8e7" stroke-width="2.5" stroke-linecap="round"><path d="M8 162h51m303-12h63m-75 41h46m-376 21h34"/></g>
      <path d="m35 145 30-8 27 8-6 9-39 1Zm309 28 37-10 43 8-10 11h-60Z" fill="#f1fbfa" stroke="#b7dce5" stroke-width="2"/>
      <path d="M76 183q13-39 55-39l56 17q68-16 185 10l58 41-39 26H99l-43-26Z" fill="#b4d9e4"/>
      <path d="M76 183q13-39 55-39l56 17q68-16 185 10l39 30q-106 20-212 7-71 13-133-8Z" fill="#f0f9f8" stroke="#d2eaf0" stroke-width="2"/>
      <path d="m100 209 16-18 24 4 18 20m143-13-15-15-19 4m-91 30 26-6 22 9" fill="none" stroke="#a7cddc" stroke-width="2.5" stroke-linecap="round"/>`;
    if (type === 'seal' || type === 'dolphin') return `
      <path d="M0 143q54-35 121-7 39-28 130-3 115-42 199 7v98H0Z" fill="#c4d9c5"/>
      ${flowingWater}${type === 'seal' ? '<path d="M95 199q-5-16 30-21l140-2q32 2 59 24l-19 13H131Z" fill="#b8a496" stroke="#918276" stroke-width="2.5"/><path d="M109 194q35-12 74-8h100l18 10q-100 14-192-2Z" fill="#d9c7ad"/><path d="m130 204 28 2m103-4 24 2" stroke="#a48d78" stroke-width="2" stroke-linecap="round"/>' : '<path d="M0 217q19 0 32-19 9-17 29 1 11 12 29 10l8 29H0Zm354 21q-6-21 17-31 29-17 79 7v24Z" fill="#aabda4"/>'}
      <path d="M50 190q11-4 26 0m277 29q13-2 22-1m-179 13h27" fill="none" stroke="#c7e5dd" stroke-width="3" stroke-linecap="round"/>`;
    if (type === 'panda') {
      const canes = [12,33,61,89,114,343,368,391,419,442].map((x,i) => `<g opacity="${i % 2 ? .8 : 1}"><path d="M${x} 214V${9+i%4*13}" stroke="${i%2?'#91af7a':'#668d6a'}" stroke-width="${i%2?6:8}"/><path d="M${x-4} 56h8m-8 43h8m-8 43h8m-8 43h8" stroke="#d1ddad" stroke-width="2"/><path d="M${x} 80q-26-4-31-22 19 1 31 22m0 35q24-24 35-17-7 18-35 17m0 43q-18-19-30-12 5 12 30 12" fill="#749e70"/></g>`).join('');
      return `<path d="M0 146Q22 63 50 84Q83 0 111 72Q135 138 174 94Q211 43 251 103Q285 142 311 78Q342 9 372 51Q408 90 450 98V238H0Z" fill="#b4cbc0"/>
      <path d="M0 132q73-9 137 6t143-1 170 4v28H0Z" fill="#e6ede0" opacity=".75"/>
      <path d="M0 190q99-28 222-8t228-6v62H0Z" fill="#b8c9a1"/>
      ${canes}
      <path d="M2 219q47-13 92-4t58 23H0Z" fill="#a3c6bd"/><path class="habitat-water" d="M10 227h25m21-6h25m21 13h21" stroke="#e4f1df" stroke-width="2" stroke-linecap="round"/>
      <ellipse cx="227" cy="211" rx="78" ry="13" fill="#d4d9b4"/>
      <path d="M317 217q-8-17 7-25 20-4 27 10 16-5 22 17Z" fill="#a3b2a0"/><path d="M322 203q12-9 21 2" stroke="#d3d8bc" stroke-width="3" fill="none"/>
      ${sprouts([24,84,378,434],233,'#74936a')}`;
    }
    if (type === 'parrot') return `
      <path d="M0 86Q44 37 83 75Q121 46 161 83Q212 48 257 89Q312 49 350 79Q407 20 450 57V238H0Z" fill="#87bba1"/>
      <path d="M0 151q57-37 108-7t123-6 117 0 102-5v105H0Z" fill="#68a78a"/>
      <path d="M17 238Q53 144 42 19m382 219Q392 141 414 4" fill="none" stroke="#9b8b62" stroke-width="16"/>
      <g fill="#458d70"><path d="M45 21Q0 4-8 61q32-27 53-40m0 0Q83-9 117 30 0-1-72-9m0 0Q97 31 103 86 0-1-58-65m0 0Q7 39 1 105q0-1 44-84M412 10Q359-6 333 37q37-15 79-27m0 0q37 1 51 57-27-28-51-57m0 0q-48 27-58 74 29-20 58-74"/></g>
      <path d="M45 21q25 12 51 53m316-64q-25 19-50 62" fill="none" stroke="#98c18a" stroke-width="2.5"/>
      <g fill="#dda45e"><circle cx="37" cy="43" r="6"/><circle cx="48" cy="47" r="6"/><circle cx="405" cy="31" r="6"/></g>
      <path d="M54 185q111 5 213-15 52-9 72-33" fill="none" stroke="#8e7959" stroke-width="12" stroke-linecap="round"/>
      <path d="M62 182q120 3 209-14 46-11 63-30" fill="none" stroke="#b79b72" stroke-width="3" stroke-linecap="round"/>
      <path d="M297 158q19-22 35-19-8 17-35 19m12-6q14-7 28-2-10 13-28 2" fill="#b2cf88"/>
      ${fern(40,258,1.35,'#397e62')}${fern(400,260,1.55,'#3f8969')}
      <g fill="#efad8b"><path d="M24 210q-14-22-5-30 11 6 15 22 3-20 15-21 3 19-25 29Z"/><path d="M408 207q-13-23-3-28 10 7 11 22 6-20 17-18 0 18-25 24Z"/></g>`;
    if (type === 'kangaroo') return `
      <path d="M0 130 36 104h61l29 21 56-7 32 17 84-10 48-30h57l47 31v112H0Z" fill="#cf9d7b"/>
      <path d="M0 171q93-25 189-10t261-13v90H0Z" fill="#d8a47e"/>
      <path d="M0 208q137-24 252-6t198-18v54H0Z" fill="#e6b68d"/>
      <g fill="none" stroke-linecap="round"><path d="M392 206q-20-69-9-157m0 62-39-46m40 28 32-45" stroke="#d5d2b4" stroke-width="13"/><path d="M392 202q-14-71-9-111m-2-39 2 16m-26 9 7 10" stroke="#9b977e" stroke-width="3"/></g>
      <g fill="#8ca88f"><ellipse cx="342" cy="53" rx="41" ry="21" transform="rotate(-15 342 53)"/><ellipse cx="395" cy="31" rx="38" ry="21"/><ellipse cx="426" cy="69" rx="38" ry="24"/><ellipse cx="365" cy="92" rx="31" ry="15"/></g>
      <g fill="#abc2a0"><path d="M330 53q20 6 27 23-20-1-27-23m52-22q20 7 26 25-21-2-26-25m31 37q19 2 28 19-19 1-28-19"/></g>
      <path d="M29 180q15-27 48-19l16 24Z" fill="#b98166"/><path d="M40 174q17-10 32-6" fill="none" stroke="#edc5a0" stroke-width="4" stroke-linecap="round"/>
      ${dryGrass([15,109,338,430],220,'#8d9b6e')}${sprouts([63,301,371],234,'#a4ae79')}
      <path d="m124 219 11 1m156 11 14-2m-248 4 10-2" stroke="#bd8a66" stroke-width="2.5" stroke-linecap="round"/>`;
    if (type === 'lion') return `
      <path d="M0 126q101-17 200-5t250-9v126H0Z" fill="#cfb575"/>
      <path d="M0 165q109-20 224-5t226-15v93H0Z" fill="#d9bd79"/>
      ${tree(51,103,.45,'#8d9362')}${tree(409,96,.62,'#93976a')}
      <path d="M352 162 367 128l26-10 22 21 35 8v56Z" fill="#b29c76"/>
      <path d="m369 140 23-10 13 17m7 17 22-7" fill="none" stroke="#ddc29a" stroke-width="4" stroke-linecap="round"/>
      <path d="M0 203q126-27 235-11t215-4v50H0Z" fill="#eed2a0"/>
      ${dryGrass([11,43,84,362,406,439],196,'#b99e57')}
      ${hunting ? '<path d="M0 207q125-23 224-9t226-4v27q-111 4-226-2T0 232Z" fill="#e5bd87"/><path d="M41 217h43m250-4h32" stroke="#cba36c" stroke-width="2" stroke-linecap="round"/>' : `
      <path d="M104 214l18-23 52-7 30 4 53-2 62 15 10 16-50 11H141Z" fill="#beaa89" stroke="#a69072" stroke-width="2"/>
      <path d="M123 202q86-18 193 5l-38 9-128-1Z" fill="#e0c49a"/><path d="m127 209 23 7m93-6 23 5m27-12 14 1" stroke="#a99979" stroke-width="2" stroke-linecap="round"/>`}
      ${dryGrass([16,77,374,435],237,'#c4a55f')}`;
    return '';
  }
  const terrainColors = {
    elephant: ['#e4d9ad', '#c1b07e', '#948563'], giraffe: ['#e2ddab', '#b4bb7e', '#87915f'],
    monkey: ['#b3c7a0', '#809d77', '#526e59'], panda: ['#d2dfb7', '#a5ba91', '#768a70'],
    penguin: ['#fbffff', '#cce8ee', '#76adc3'], parrot: ['#b0d2ac', '#73a586', '#486e59'],
    kangaroo: ['#edc69c', '#d49e78', '#a77159'], snake: ['#ded2ad', '#b9ae88', '#85836b'],
    lion: ['#f0daae', '#cfb278', '#9c835d'], seal: ['#dbe8df', '#a4c7c7', '#719da8'], dolphin: ['#dbe8df', '#a4c7c7', '#719da8'],
  };
  function depthRock(x, y, size, type) {
    return `<g transform="translate(${x} ${y}) scale(${size})"><ellipse cy="10" rx="40" ry="11" fill="#304535" opacity=".16"/>
      <path d="m-35 4 12-31 30-9 25 22 8 23-37 12Z" fill="url(#zoo-rock-${type})"/>
      <path d="m-35 4 12-31 30-9-8 27Z" fill="#ece8cc" opacity=".45"/>
      <path d="m-1-9 33-5 8 23-37 12Z" fill="#45574a" opacity=".19"/>
      <path d="m-20-22 21-7 15 13" fill="none" stroke="#f5efd4" stroke-width="2" opacity=".6" stroke-linecap="round"/></g>`;
  }
  function depthGround(type) {
    const ice = type === 'penguin';
    return `<path d="M0 168q91-30 225-14t225-8v154H0Z" fill="${ice ? '#77afc6' : terrainColors[type][2]}" opacity=".45"/>
      <ellipse cx="231" cy="273" rx="205" ry="23" fill="#263f39" opacity=".16"/>
      <path d="M23 213q96-45 205-38t197 28l5 42q-86 56-211 48T19 249Z" fill="url(#zoo-bank-${type})"/>
      <path d="M37 177q82-42 183-35t194 33l11 40q-74 53-206 47T23 221Z" fill="url(#zoo-ground-${type})" stroke="${ice ? '#e5f5f5' : terrainColors[type][1]}" stroke-width="2"/>
      <path d="M24 222q98 44 197 40t203-46" fill="none" stroke="${ice ? '#f2ffff' : terrainColors[type][0]}" stroke-width="4" opacity=".65"/>
      ${ice ? '<path d="m88 252 7 21m57-11 6 26m171-36-5 28m58-41 2 18" stroke="#bfe2ed" stroke-width="3" opacity=".7"/><path d="m61 215 31-21 25 8m202 40-24-20 18-12" fill="none" stroke="#9fc7d8" stroke-width="2"/>' : '<path d="M64 184q64-26 117-24m69 5q81 7 125 24" fill="none" stroke="#fff4d6" stroke-width="3" opacity=".3"/><path d="m59 252 16 5m44 17 19 3m189-5 20-6m-153 17 15 1" stroke="#fff0cb" stroke-width="2" opacity=".22" stroke-linecap="round"/>'}
      ${type === 'elephant' ? '<path d="M26 187q27-35 68-22 28 13 16 49-22 29-70 22Z" fill="#849c88"/><path d="M29 184q32-28 61-16 24 12 13 41-23 25-64 21Z" fill="url(#zoo-water-elephant)"/><path class="habitat-water" d="M42 193q25-9 41-4m-39 18q21 4 37-2" fill="none" stroke="#d7eeea" stroke-width="2" stroke-linecap="round"/>' : ''}
      ${['giraffe','kangaroo','lion'].includes(type) ? `<path d="M149 154q-38 31 41 49t127 46" fill="none" stroke="${type === 'kangaroo' ? '#f5d2ac' : '#f3e4bb'}" stroke-width="19" opacity=".45"/>` : ''}
      ${type === 'panda' ? '<path d="M34 219q24 4 53 27l-16 7-34-15Z" fill="#8eb8b4"/><path class="habitat-water" d="m41 230 13 5m12 8 9 5" stroke="#d8eee6" stroke-width="2"/>' : ''}`;
  }
  function depthFixtures(type) {
    if (type === 'monkey') return `<path d="M63 230q96-17 167-22t151-29" fill="none" stroke="#625d46" stroke-width="16" stroke-linecap="round"/><path d="M66 226q96-17 167-22t145-28" fill="none" stroke="#c7a977" stroke-width="5" stroke-linecap="round"/>
      <path d="M77 216 57 262m308-79 27 50" stroke="#786b4e" stroke-width="10" stroke-linecap="round"/>`;
    if (type === 'parrot') return `<path d="M67 257 83 169m0 24q85 20 163-2t125-34m-287 13 80-10m125 25 45-26" fill="none" stroke="#6b634a" stroke-width="11" stroke-linecap="round"/>
      <path d="M80 173q4 45-5 72m10-55q93 19 159-1t124-35" fill="none" stroke="#c5a775" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M338 172q20-32 39-26-8 27-39 26m6-9q31-9 42 9-26 10-42-9" fill="#78a877"/>`;
    if (type === 'lion') return `<ellipse cx="230" cy="237" rx="112" ry="15" fill="#8b784f" opacity=".2"/><path d="m117 216 34-24 125 1 46 21-9 27-111 7-84-15Z" fill="url(#zoo-rock-lion)"/><path d="m117 216 34-24 125 1 46 21-86 12Z" fill="#e0cca3"/><path d="m131 222 66 14 108-3" fill="none" stroke="#f5dfb1" stroke-width="2" opacity=".55"/>`;
    if (type === 'snake') return depthRock(363,199,1.18,type) + '<path d="M339 201q1-34 22-38 21 7 27 36Z" fill="#455b4c"/><path d="M344 201q3-26 18-28 12 7 16 26Z" fill="#2f4138"/>';
    return depthRock(373,198,type === 'elephant' ? .9 : .62,type);
  }
  function depthForeground(type) {
    if (type === 'penguin') return `<path d="m-12 268 33-38 42 13 26 40-13 17H0Zm360 32 27-38 51-17 28 17v38Z" fill="url(#zoo-rock-penguin)"/><path d="m-12 268 33-38 42 13 26 40-53-17Zm389-6 51-17 28 17-37 11Z" fill="#f1fbfc"/>`;
    const forest = forestTypes.has(type);
    return (type === 'snake' ? '<path fill-rule="evenodd" d="m322 204 14-37 35-10 30 26 9 27-44 14ZM339 201q1-34 22-38 21 7 27 36Z" fill="url(#zoo-rock-snake)"/>' : '') + depthRock(32,267,forest ? .76 : .92,type) + depthRock(427,254,.78,type) +
      (forest ? fern(13,299,1.35,'#365d49') + fern(432,294,1.2,'#416e51') : dryGrass([4,40,411,445],286,type === 'kangaroo' ? '#819273' : '#929252')) +
      (type === 'panda' ? '<path d="M43 300 28 153m27 147L48 174" stroke="#426e50" stroke-width="7"/><path d="m26 189 9-1m-6 31 9-1m-7 31 9-1m6-35 8-1m-5 31 8-1" stroke="#bdd2a2" stroke-width="2"/>' : '');
  }
  // Anchors use the same SVG coordinates as the served food and mouth poses.
  const mealEffects = {
    elephant: { food: [107,189], bite: [176,137], color: '#c79739', shape: 'straw' },
    giraffe: { food: [134,94], bite: [149,80], color: '#73a650', shape: 'leaf' },
    monkey: { food: [203,166], bite: [219,123], color: '#edb748', shape: 'crumb' },
    panda: { food: [236,150], bite: [220,131], color: '#77a14d', shape: 'leaf' },
    penguin: { food: [165,125], bite: [212,96], color: '#66b9d8', shape: 'drop' },
    parrot: { food: [166,163], bite: [155,132], color: '#ba8555', shape: 'crumb' },
    kangaroo: { food: [146,179], bite: [149,169], color: '#7fa34d', shape: 'straw' },
    snake: { food: [110,148], bite: [142,130], color: '#f5dfaf', shape: 'arc' },
    lion: { food: [209,183], bite: [65,187], color: '#d3a262', shape: 'dust' },
  };
  function feedEffects(type) {
    const { food, bite, color, shape } = mealEffects[type];
    const particle = {
      leaf: 'M-5 2Q-5-5 6-4Q6 4-5 2Z', straw: 'M-6 1 3-6 6-4-3 4Z',
      crumb: 'm-4-3 6-2 3 4-4 4-5-2Z', drop: 'M0-7Q9 3 2 5Q-6 7-4 0Z',
      arc: 'M-3 4Q3 0-2-5L0-7Q8 0 0 6Z', dust: 'M-6 2Q-8-3-3-5Q1-8 4-3Q10 1 5 4Q-1 7-6 2Z',
    }[shape];
    const [hx, hy] = { elephant:[144,86], giraffe:[245,51], monkey:[282,66], panda:[287,66], penguin:[269,65], parrot:[248,69], kangaroo:[153,80], snake:[114,79], lion:[68,89] }[type];
    return `<g class="zoo-meal-effects" aria-hidden="true" pointer-events="none">
      <g transform="translate(${food})"><ellipse class="zoo-food-glint" rx="26" ry="12" fill="none" stroke="#fff0a3" stroke-width="3.5"/></g>
      <g transform="translate(${bite})" fill="${color}" stroke="#fff4dc" stroke-width="1.4">
        ${[[-34,-19,-38],[-17,-33,26],[10,-34,-18],[32,-16,54],[-32,9,-50]].map(([x,y,angle]) =>
          `<path class="zoo-bite-fragment" d="${particle}" style="--crumb-x:${x}px;--crumb-y:${y}px;--crumb-turn:${angle}deg"/>`).join('')}
      </g>
      <g transform="translate(${hx} ${hy})"><g class="zoo-meal-heart">
        ${burst(sparkle,0,0,4,0,5)}<path d="M0 7C-21-4-13-18-3-12L0-9Q7-20 14-12Q22-3 0 7Z" fill="#e98578" stroke="#fff5db" stroke-width="2.3"/>
        <path d="m18-13 2-5 1.5 5 5 1.5-5 2-1.5 5-2-5-5-2Z" fill="#ffdf85"/>
      </g></g>
    </g>`;
  }
  function scene(type, preyId, { unlocked = false, feeding = false, showing = false, interactive = false, label = '' } = {}) {
    const prey = type === 'lion' && huntPrey[preyId];
    const meal = feeding && food[type] ? `<g class="zoo-serve">${food[type]}</g>` : '';
    const layers = Object.entries(showing ? showProps[type] : {}).map(([phase, art]) => `<g class="zoo-show-layer" data-for-phase="${phase}">${art}</g>`).join('');
    const colors = terrainColors[type];
    return `<svg class="zoo-scene-art" viewBox="0 0 450 300" ${interactive ? `role="group" aria-label="${label}的生活场景"` : 'aria-hidden="true"'} focusable="false">
      <defs>
        ${lightingDefs}
        <linearGradient id="zoo-ground-${type}" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="${colors[0]}"/><stop offset="1" stop-color="${colors[1]}"/></linearGradient>
        <linearGradient id="zoo-bank-${type}" x2="0" y2="1"><stop stop-color="${colors[1]}"/><stop offset="1" stop-color="${colors[2]}"/></linearGradient>
        <linearGradient id="zoo-rock-${type}" x2="1" y2="1"><stop stop-color="${type === 'penguin' ? '#d6eff3' : '#c6c1a2'}"/><stop offset="1" stop-color="${type === 'penguin' ? '#7bb2ca' : '#878c73'}"/></linearGradient>
        <linearGradient id="zoo-water-${type}" x2=".5" y2="1"><stop stop-color="#a3d2cb"/><stop offset="1" stop-color="#5896a6"/></linearGradient>
        <radialGradient id="zoo-shadow-${type}"><stop stop-color="var(--z-shadow)" stop-opacity=".46"/><stop offset="1" stop-color="#233e37" stop-opacity="0"/></radialGradient>
      </defs>
      <g class="zoo-camera">
      <g class="zoo-layer-back" aria-hidden="true">
        ${sky(type)}
        <g class="zoo-habitat" data-habitat="${type}">${habitat(type, Boolean(prey))}</g>
        <rect class="zoo-mist" width="450" height="180" fill="url(#zoo-mist)"/>
      </g>
      <g class="zoo-layer-ground" aria-hidden="true">
        <g class="zoo-land">${depthGround(type)}${prey ? '' : depthFixtures(type)}</g>
        <g class="zoo-light-shafts">
          <path d="M-13 0H14L98 250H-93ZM23 0H29L146 250H119ZM-36 0H-24L-130 250H-183Z" fill="url(#zoo-rays)"/>
        </g>
        <ellipse class="zoo-light-pool" rx="168" ry="53" fill="url(#zoo-halo)"/>
        ${type === 'elephant' ? '<g class="zoo-reflection"><ellipse cx="65" cy="193" rx="32" ry="24" fill="url(#zoo-halo)"/><path d="M53 177h27m-34 6h20m-7 10h25m-26 8h14m-20 9h26m-22 7h8" stroke="var(--z-glow)" stroke-width="2" stroke-linecap="round"/></g>' : ''}
        ${eveningLights(type)}
      </g>
      <g transform="translate(0 18)"><g class="zoo-roam">
        ${layers}${prey || ''}
        <g class="zoo-entrance">
        ${['parrot','monkey'].includes(type) ? '' : `<ellipse class="zoo-contact-shadow" cx="225" cy="209" rx="${type === 'elephant' ? 87 : 67}" ry="14" fill="url(#zoo-shadow-${type})" aria-hidden="true"/>`}
        <g class="zoo-pet-trigger" ${interactive ? `role="button" tabindex="0" data-zoo-action="pet" aria-label="和${label}打招呼"` : 'aria-hidden="true"'}>
          ${interactive ? '<ellipse class="zoo-pet-target" cx="220" cy="130" rx="110" ry="103" fill="transparent"/>' : ''}
          <g class="zoo-animal-art" aria-hidden="true">${animals[type]}</g>
          <g class="zoo-touch-response" aria-hidden="true"><path d="M209 52q-12-13-21-3-7 10 21 25 28-15 21-25-9-10-21 3" fill="#eaa88a" stroke="#fff3df" stroke-width="2"/></g>
        </g>
        </g>
        ${meal}${prey ? huntForeground : ''}
        ${showing && type === 'parrot' ? '<g class="zoo-show-layer" data-for-phase="middle" fill="none" stroke-width="9"><path d="M117 36q31 9-24 140" stroke="#ef7051"/><path d="M357 35q31 9-24 140" stroke="#985be5"/></g>' : ''}
        ${feeding ? feedEffects(type) : ''}
      </g></g>
      <g class="zoo-layer-front" aria-hidden="true">${depthForeground(type)}</g></g>
      ${showing ? '<g class="zoo-applause">' + burst(star,70,215,4,0) + burst(star,380,215,4,0) + '</g>' : ''}
      ${unlocked ? '' : '<g class="zoo-scene-lock" transform="translate(399 263)" aria-hidden="true"><circle r="22" fill="#fff8e8" stroke="#d8c9a5" stroke-width="2"/><path d="M-7-3v-6a7 7 0 0 1 14 0v6" fill="none" stroke="#9b8e6e" stroke-width="3"/><rect x="-11" y="-4" width="22" height="18" rx="4" fill="#c8b17b"/><path d="M0 2v5" stroke="#fff9e6" stroke-width="3" stroke-linecap="round"/></g>'}
    </svg>`;
  }
  const thumbnailBounds = {
    elephant: '100 70 244 145', giraffe: '146 12 172 202', seal: '108 90 230 106', monkey: '153 36 157 167',
    panda: '158 43 132 170', penguin: '138 34 158 180', parrot: '124 45 153 185',
    kangaroo: '169 39 171 172', dolphin: '118 58 223 127', snake: '115 88 233 128', lion: '105 36 254 176',
  };
  function thumbnail(type) {
    return `<svg class="zoo-animal-thumb" viewBox="${thumbnailBounds[type]}" aria-hidden="true" focusable="false">${animals[type]}</svg>`;
  }
  return { scene, thumbnail };
})();
