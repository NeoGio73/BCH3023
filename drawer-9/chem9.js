// Drawer 9: the biochemistry. Every number the player sees is here. Round one first, then round two.

export const K = { slope: 2.58, zero: 9.30, dunn: 7.5, nine: 3.2 };   // h·L/mmol, h, mmol/L, mmol/L
export const hours = k => K.slope * k - K.zero;                        // the card on the wall

const unit = ( a, b ) => `<span class="fr"><span>${ a }</span><span>${ b }</span></span>`, cut = s => `<s>${ s }</s>`;
export const working = `<span class="eq" role="img" aria-label="7.5 millimoles per liter times 2.58 hour liters per millimole equals 19.35 hours. Minus 9.30 hours equals 10.05 hours, about 10 hours.">${ unit( `7.5 ${ cut( 'mmol' ) }`, cut( '1 L' ).replace( '1 L', 'L' ) ) }<i>×</i>${ unit( `2.58 h·${ cut( 'L' ) }`, cut( 'mmol' ) ) }<i>=</i><b>19.35 h</b></span><span class="eq" aria-hidden="true"><b>19.35 h − 9.30 h = 10.05 h</b></span>`;

export const Q = {

	pump: {
		head: 'Drawer 2: K⁺ is 7.5 mmol/L', q: 'In a living person, this fluid holds about half as much potassium. Why does it keep climbing after death?',
		hint: 'Inside a cell, K⁺ is about 140 mmol/L. Outside it’s about 4 mmol/L. Keeping it that way takes a pump, and the pump has to be paid.',
		options: [
			{ t: 'The Na⁺/K⁺ pump speeds up and pushes K⁺ out of the cells', no: 'The pump moves K⁺ the other way, into the cell, and every turn costs an ATP. He isn’t making any.' },
			{ t: 'The Na⁺/K⁺ pump has no ATP, so K⁺ leaks out of the cells', ok: 'Right. One ATP buys 2 K⁺ in and 3 Na⁺ out. With no oxygen there’s no new ATP, the pump stops, and K⁺ drifts down its gradient, out of the cells. It’s a leak you can read like a clock.' },
			{ t: 'Water is evaporating, so everything gets more concentrated', no: 'Then sodium would climb just as fast. It doesn’t. Only the ion that was kept inside the cells goes up like this.' },
			{ t: 'Glycolysis makes K⁺ as it breaks down glucose', no: 'Glycolysis makes pyruvate, NADH and a little ATP. It can’t make a potassium ion.' }
		]
	},
	card: {
		head: 'The card: time since death', q: 'Put his 7.5 mmol/L into the card. How long has Mr. Dunn been dead?',
		hint: 'Multiply first, then subtract. Keep a unit on every number and see what cancels.',
		options: [
			{ t: 'About 3 hours', no: 'That’s 7.5 divided by 2.58. Check the units: dividing leaves mmol²/(h·L²), and that isn’t a time.' },
			{ t: 'About 19 hours', no: 'That’s 2.58 × 7.5, before the last step. The card still takes away 9.30 h.' },
			{ t: 'About 10 hours', ok: 'Right. The tag on his sheet says noon, and it’s just after ten at night. The card works.', show: working },
			{ t: 'About 29 hours', no: 'The 9.30 h gets subtracted. It’s there because a living person’s reading isn’t zero.' }
		]
	},
	going: {
		head: 'Drawer 3: jaw, elbow, knee', q: 'Stiffness shows up first in small muscles like the jaw, and last in the big muscles of the legs. Is hers still arriving, or is it leaving?',
		hint: 'If it were still arriving, which of the three would be the stiffest?',
		options: [
			{ t: 'Arriving. It starts in the legs and works upward', no: 'It’s the other way around. Small muscles run out of ATP sooner, so the jaw goes first.' },
			{ t: 'Neither. She’s only stiff because it’s cold in here', no: 'Cold makes rigor last longer. It doesn’t lock one joint and leave the next one loose.' },
			{ t: 'You can’t tell without her temperature', no: 'Temperature would help with the hours. The order of the joints already gives you the direction.' },
			{ t: 'Leaving. The jaw has been stiff already, and let go', ok: 'Right. If it were arriving, her jaw would be the stiffest thing about her. It’s loose and her knee is locked, so this is the end of rigor. That puts her at a day or more.' }
		]
	},
	lock: {
		head: 'Drawer 3: what’s holding her', q: 'Her arm is standing up on its own. What is holding it there?',
		hint: 'Think of the cross-bridge cycle. Which step happens when ATP binds?',
		options: [
			{ t: 'Myosin still gripping actin, with no ATP to let go', ok: 'Right. ATP doesn’t make myosin grip. It makes myosin let go. Every head that was holding on when the ATP ran out is still holding on.' },
			{ t: 'Her muscles contracting on the last of the ATP', no: 'A working muscle spends ATP on every stroke. This starts when the ATP is gone.' },
			{ t: 'Water frozen inside the muscle', no: 'It’s 4 °C in here. Nothing in her is frozen.' },
			{ t: 'New disulfide bonds between actin and myosin', no: 'The grip isn’t covalent. ATP would undo it in a moment. There just isn’t any.' }
		]
	},
	let: {
		head: 'Drawer 3: the arm let go', q: 'A minute ago you couldn’t have moved that arm. Nobody made her any new ATP. So what let it go?',
		hint: 'Enzymes don’t stop working when a person does. Which ones cut proteins?',
		options: [
			{ t: 'Her muscle made a little ATP, and the myosin let go', no: 'From what? With no oxygen, and the easy fuel gone, nothing is making ATP.' },
			{ t: 'Ca²⁺ was pumped back into storage, as in living muscle', no: 'That pump runs on ATP, too.' },
			{ t: 'Proteases have been cutting her muscle’s own proteins', ok: 'Right. Leaked Ca²⁺ switches on proteases called calpains, and they snip the proteins that keep the filaments in line. The grip isn’t released. It falls apart.' },
			{ t: 'She warmed up, and the muscle relaxed', no: 'She’s been at 4 °C since this morning. She isn’t warming up.' }
		]
	},
	atp: {
		head: 'The night sheet', q: 'Potassium in one drawer, stiffness in the other. What ran out in both of them?',
		hint: 'What does the pump spend? What does myosin need before it can let go?',
		options: [
			{ t: 'Calcium', no: 'There’s plenty. It leaks out of storage, and that’s part of why the muscle grips.' },
			{ t: 'Sodium', no: 'It’s still there. When the pump stops, it drifts into the cells.' },
			{ t: 'Glucose', no: 'Some can be left over. Without oxygen, it can’t be turned into enough ATP to matter.' },
			{ t: 'ATP', ok: 'Yes. No ATP, so the pump stopped. No ATP, so the myosin couldn’t let go. Everything you’ve read tonight is what a cell does after its ATP is gone.' }
		]
	}

};

// ---------------------------------------------------------------- round two

export const TWO = { dl: 0.0418, X: 0.0836, slope: 964, zero: 12.7, ph: 6.20, normal: 7.40, from: 345, now: 765 }; // D/L, ln[(1 + D/L)/(1 − D/L)], years, years, pH, pH, and two times in minutes after noon
export const age = X => TWO.slope * X - TWO.zero, folds = TWO.normal - TWO.ph;
const eq = ( label, inner ) => `<span class="eq" role="img" aria-label="${ label }">${ inner }</span>`, slip = lines => lines.map( t => `<span>${ t }</span>` ).join( '' );
export const PRINT = { 7: [ 'ANALYZER 2', 'DRAWER 7   VOSS', 'LOWER FRONT TOOTH', '', 'D/L ASP   0.0418', 'X         0.0836' ], 8: [ 'ANALYZER 2', 'DRAWER 8   OKAFOR', 'BLOOD', '', 'pH        6.20', 'NORMAL    7.40' ], 9: [ 'DRAWER 9', 'SAMPLE DUE', '' ] };

// what the swab shows: two protonated molecules and nothing else
export const spectrum = () => { const x = m => 22 + ( m - 80 ) / 30 * 196, base = 92, bar = ( m, h ) => `<rect data-h="${ h }" data-y="${ base }" x="${ ( x( m ) - 2 ).toFixed( 1 ) }" y="${ base - h }" width="4" height="${ h }"/>`, tag = ( m, h ) => `<text data-tag x="${ x( m ).toFixed( 1 ) }" y="${ base - h - 6 }" class="big">${ m }</text>`; let ticks = ''; for ( let m = 80; m <= 110; m += 10 ) ticks += `<path d="M${ x( m ) } ${ base }v5"/><text x="${ x( m ) }" y="${ base + 18 }">${ m }</text>`; for ( let m = 85; m <= 105; m += 10 ) ticks += `<path d="M${ x( m ) } ${ base }v3"/>`; return `<svg viewBox="0 0 240 124" role="img" aria-label="Mass spectrum with two peaks, at m/z 89 and m/z 103"><path d="M14 ${ base }H226"/>${ ticks }<text x="120" y="121">m/z</text>${ bar( 89, 40 ) }${ bar( 103, 66 ) }${ tag( 89, 40 ) }${ tag( 103, 66 ) }</svg>`; };

Object.assign( Q, {

	soap: {
		head: 'Drawer 6: the wax', q: 'He was in the marsh for four months, under water and out of the air. Most of his body fat has turned into a firm, pale wax, close to soap. What was cut to make it?',
		hint: 'Body fat is triacylglycerol: one glycerol and three fatty acids. What holds them together?',
		options: [
			{ t: 'The C=C double bonds along the fatty acid chains', no: 'Bacteria do change some of those. It doesn’t set the fatty acids free.' },
			{ t: 'The peptide bonds between his amino acids', no: 'Those hold proteins together. Fat doesn’t have any.' },
			{ t: 'The ester bonds from glycerol to the fatty acids', ok: 'Right. Lipases add water across each ester, and a triacylglycerol comes apart into glycerol and three fatty acids. With Na⁺ or Ca²⁺ around, fatty acids make soap. The wax is called adipocere, and it can last for centuries.' },
			{ t: 'The glycosidic bonds between the sugars in glycogen', no: 'Glycogen is sugar, not fat. It was gone long before this started.' }
		]
	},
	air: {
		head: 'Drawer 6: the swab', q: 'The instrument sticks one H⁺ on each molecule, so the peak at m/z 103 is a molecule of 102 g/mol. Which amino acid lost CO₂ (44 g/mol) to make it?',
		hint: 'Work backward. Add the CO₂ back on to 102 g/mol.', slip: `<div class="spec">${ spectrum() }</div>`,
		options: [
			{ t: 'Lysine, 146 g/mol', ok: 'Right. The molecule is cadaverine. The peak at m/z 89 is putrescine, 88 g/mol, and it comes from ornithine, 132 g/mol, the same way. Bacteria make both with decarboxylases that need PLP, which is made from vitamin B₆.', show: eq( '146 grams per mole minus 44 grams per mole equals 102 grams per mole', '<b>146 g/mol − 44 g/mol = 102 g/mol</b>' ) },
			{ t: 'Glutamic acid, 147 g/mol', no: 'That leaves 103 g/mol, which is GABA. Its peak would be at 104. Take the H⁺ off first.' },
			{ t: 'Ornithine, 132 g/mol', no: 'That leaves 88 g/mol. With an H⁺ it’s 89, and that’s the other peak.' },
			{ t: 'Histidine, 155 g/mol', no: 'That leaves 111 g/mol, which is histamine. There’s no peak at 112.' }
		]
	},
	tooth: {
		head: 'Drawer 7: why a tooth', q: 'The analyzer is looking for D-aspartate. Ribosomes only build with L, so every D in her body flipped later, by itself. Why test a tooth and not her blood?',
		hint: 'A clock has to keep running. Which of her proteins are as old as she is?',
		options: [
			{ t: 'A tooth is the only place that contains aspartate at all', no: 'Nearly every protein has aspartate in it, including the ones in blood.' },
			{ t: 'A tooth has its own enzyme for making the D form', no: 'Nothing in a tooth does this on purpose. It’s slow chemistry, with no enzyme.' },
			{ t: 'Blood has so much L-aspartate that the D form is hidden', no: 'The L form isn’t the trouble. Blood proteins are just never very old.' },
			{ t: 'The protein in a tooth is never replaced, so D builds up', ok: 'Right. A blood protein is broken down in days or weeks and built again with fresh L. The protein in the dentin of a tooth is there for life, and every year a little more of its L-aspartate turns to D.' }
		]
	},
	age: {
		head: 'Drawer 7: how old she was', q: 'The card on the wall says: age = 964 y × X − 12.7 y. How old was Edith Voss?', slip: slip( PRINT[ 7 ] ),
		hint: 'X is on the printout. It has no unit, so 964 y × X comes out in years.',
		options: [
			{ t: 'About 28 years', no: 'That’s from the D/L line. The card wants X, on the line below it.' },
			{ t: 'About 68 years', ok: 'Right. It’s good to about 3 years either way.', show: eq( '964 years times 0.0836 equals 80.6 years. Minus 12.7 years equals 67.9 years.', '<b>964 y × 0.0836 = 80.6 y</b>' ) + eq( '', '<b>80.6 y − 12.7 y = 67.9 y</b>' ) },
			{ t: 'About 81 years', no: 'That’s 964 y × 0.0836, before the last step. The card still takes away 12.7 y.' },
			{ t: 'About 93 years', no: 'The 12.7 y gets subtracted. It’s there because the test itself makes a little D.' }
		]
	},
	lactate: {
		head: 'Drawer 8: one step past pyruvate', q: 'When the oxygen ran out, his cells lived on glycolysis alone. They didn’t stop at pyruvate. They turned it into lactate. What did that last step give them?',
		hint: 'Glycolysis makes ATP. It also uses up something it can’t do without.',
		options: [
			{ t: 'NAD⁺, which glycolysis needs to keep going', ok: 'Right. Glycolysis turns NAD⁺ into NADH. Without oxygen, the electron transport chain can’t turn it back, so lactate dehydrogenase does. That keeps 2 ATP coming from each glucose, for a while.' },
			{ t: 'Two more ATP, on top of the two from glycolysis', no: 'That step makes none. All the ATP was made before pyruvate.' },
			{ t: 'CO₂, which is what turned his blood acidic', no: 'No carbon is lost here. Pyruvate and lactate both have three.' },
			{ t: 'Glucose, so that he could start over again', no: 'That’s gluconeogenesis. It costs the equivalent of 6 ATP per glucose, and he had none to spare.' }
		]
	},
	ph: {
		head: 'Drawer 8: pH 6.20', q: 'Living blood is pH 7.40. His is 6.20. How much H⁺ is in it now?', slip: slip( PRINT[ 8 ] ),
		hint: 'pH is a log scale. One pH unit is a factor of 10.',
		options: [
			{ t: 'Less than before. The pH went down', no: 'pH runs backward. When it goes down, there’s more H⁺.' },
			{ t: '1.2 times as much', no: '1.20 is the difference in pH. Undo the log: raise 10 to that power.' },
			{ t: '12 times as much', no: 'That’s 10 × 1.20. You want 10 to the power of 1.20.' },
			{ t: '16 times as much', ok: 'Right. It went from 40 nmol/L to 630 nmol/L. Lactic acid is part of that. So is CO₂ with nowhere to go. He’s been dead about a day.', show: eq( '10 to the power 7.40 minus 6.20 equals 10 to the power 1.20 equals 16', '<b>10<sup>7.40 − 6.20</sup> = 10<sup>1.20</sup> = 16</b>' ) }
		]
	},
	nine: {
		head: 'Drawer 9: 3.2 mmol/L, again', q: 'She read 3.2 mmol/L at 5:45 p.m. It’s 12:45 a.m. now. By the card, what should she read?',
		hint: 'On the card, every 1 mmol/L is worth 2.58 h. How many mmol/L is 7.0 h?',
		options: [
			{ t: 'Still 3.2 mmol/L. It’s cold in here', no: 'Cold slows the leak. It doesn’t stop it. Mr. Dunn is just as cold, and his climbed.' },
			{ t: 'About 5.9 mmol/L', ok: 'Right. It should have climbed 2.7 mmol/L since the afternoon. It hasn’t moved at all.', show: eq( '7.0 hours times 1 millimole per 2.58 hour liters equals 2.7 millimoles per liter. 3.2 plus 2.7 equals 5.9 millimoles per liter.', `7.0 ${ cut( 'h' ) }<i>×</i>${ unit( '1 mmol', `2.58 ${ cut( 'h' ) }·L` ) }<i>=</i><b>2.7 mmol/L</b>` ) + eq( '', '<b>3.2 mmol/L + 2.7 mmol/L = 5.9 mmol/L</b>' ) },
			{ t: 'About 10 mmol/L', no: 'That’s 3.2 + 7.0, and those have different units. Turn the hours into mmol/L first.' },
			{ t: 'About 21 mmol/L', no: 'That multiplies by 2.58. Check the units: h × h·L/mmol doesn’t leave mmol/L.' }
		]
	}

} );


// ---------------------------------------------------------------- round three

// Real molar absorptivities, 500-620 nm in 5 nm steps, cm-1/M.
// HbO2 and Hb: Prahl's compilation (Gratzer and Kollias) by way of the University of Waterloo NPSG.
// HbCO: Siggaard-Andersen 1972, the same way, per heme, so it is multiplied by 4 to match the others.
// Where the curves peak: HbO2 541 and 576 nm, HbCO 539 and 568, Hb one band at 555. That shift, 2 nm in the
// first band and 8 nm in the second, is the whole of drawer 4's reading, and it is in the real numbers, not drawn by hand.
const VIS = {
	o2: [ 20930, 20185, 20040, 20715, 24200, 30885, 39960, 48335, 53240, 50985, 43020, 35650, 32610, 35210, 44500, 54425, 50100, 30620, 14400, 6682, 3200, 1959, 1506, 1167, 942 ],
	co: [ 19938, 20839, 22350, 25669, 31356, 39284, 47060, 52221, 53092, 50352, 45704, 43320, 46563, 52549, 54693, 44402, 30246, 17480, 10283, 6161, 3995, 2858, 2123, 1643, 1324 ],
	hb: [ 20860, 23285, 25770, 28680, 31590, 35170, 39040, 42840, 46590, 50490, 53410, 54530, 53790, 49700, 45070, 40905, 37020, 33590, 28320, 21185, 14680, 12040, 9444, 7554, 6510 ]
};
export const BANDS = { o2: [ 541, 576 ], co: [ 539, 568 ], hb: [ 555 ] };
const TOP = 55400, W0 = 500, W1 = 620;

// one trace across the screen. k: 0 draws nothing, 1 draws it all, so a curve can be swept on
const trace = ( key, x0, x1, yTop, yBot, k = 1 ) => {
	const y = VIS[ key ], n = y.length, px = i => x0 + ( x1 - x0 ) * i / ( n - 1 ), py = v => yBot - ( yBot - yTop ) * v / TOP;
	let d = `M${ px( 0 ).toFixed( 1 ) } ${ py( y[ 0 ] ).toFixed( 1 ) }`;
	for ( let i = 1; i < n; i ++ ) { const a = y[ i - 1 ], b = y[ i ]; d += `C${ ( px( i - 1 ) + ( px( 1 ) - px( 0 ) ) * 0.4 ).toFixed( 1 ) } ${ py( a ).toFixed( 1 ) } ${ ( px( i ) - ( px( 1 ) - px( 0 ) ) * 0.4 ).toFixed( 1 ) } ${ py( b ).toFixed( 1 ) } ${ px( i ).toFixed( 1 ) } ${ py( b ).toFixed( 1 ) }`; }
	return d;
};

// the analyzer's screen: the sample in white, the control in grey, both on one scale
export function visible( { sample = 'co', control = 'o2', mark = [], label = '' } = {} ) {
	const x0 = 26, x1 = 228, yT = 21, yB = 92, at = w => x0 + ( x1 - x0 ) * ( w - W0 ) / ( W1 - W0 );
	let ticks = '';
	for ( let w = 500; w <= 620; w += 20 ) ticks += `<path d="M${ at( w ).toFixed( 1 ) } ${ yB }v5"/><text x="${ at( w ).toFixed( 1 ) }" y="${ yB + 18 }">${ w }</text>`;
	for ( let w = 510; w <= 610; w += 20 ) ticks += `<path d="M${ at( w ).toFixed( 1 ) } ${ yB }v3"/>`;
	const pin = mark.map( w => `<path class="pin" d="M${ at( w ).toFixed( 1 ) } ${ yT - 4 }V${ yB }"/><text class="big" x="${ at( w ).toFixed( 1 ) }" y="${ yT - 8 }">${ w }</text>` ).join( '' );
	const names = { o2: 'oxygenated control', co: 'drawer 4', hb: 'control, reduced' };
	return `<svg viewBox="0 0 240 124" role="img" aria-label="Visible spectrum from ${ W0 } to ${ W1 } nanometres. ${ names[ control ] || control } and ${ names[ sample ] || sample }${ mark.length ? ', marked at ' + mark.join( ' and ' ) + ' nanometres' : '' }"><path d="M${ x0 } ${ yB }H${ x1 }"/>${ ticks }<text x="127" y="121">nm</text>${ pin }${ control ? `<path class="ghost" d="${ trace( control, x0, x1, yT, yB ) }"/>` : '' }<path class="line" d="${ trace( sample, x0, x1, yT, yB ) }"/>${ label ? `<text class="big" x="${ x1 }" y="${ yT + 4 }" text-anchor="end">${ label }</text>` : '' }</svg>`;
}

export const PRINT4 = { 4: [ 'ANALYZER 2', 'DRAWER 4   REYES', 'BLOOD  VISIBLE', '', 'SAMPLE    539 nm', '          568 nm', 'CONTROL   541 nm', '          576 nm', '', 'CO / O\u2082    245', 'ALV pO\u2082   100 mmHg' ] };
export const CO = { M: 245, pO2: 100, air: 760 }; // the Haldane constant, alveolar oxygen in mmHg, and air

Object.assign( Q, {

	bands: {
		head: 'Drawer 4: two bands in the wrong place', q: 'Oxygenated blood absorbs at 541 nm and 576 nm. His bands are at 539 nm and 568 nm. What is sitting on the iron?',
		hint: 'Every one of these is the same heme iron with something different bound to it. Only one of them leaves two bands and moves them both a few nanometres toward the blue.', get slip() { return `<div class="spec">${ visible( { sample: 'co', control: 'o2', mark: [ 539, 568 ] } ) }</div>`; },
		options: [
			{ t: 'Oxygen, more of it than usual', no: 'More of the same thing would make the bands taller, not move them. These have shifted toward the blue.' },
			{ t: 'Carbon monoxide', ok: 'Right. Carboxyhemoglobin. The bands move toward the blue, the first by 2 nm and the second by 8 nm, and the dip between them moves from 560 nm to 555 nm. It is the same colour of red as fresh arterial blood, which is why he looks that way.' },
			{ t: 'Nothing. It is deoxygenated', no: 'Deoxyhemoglobin has one broad band, at 555 nm, not two.' },
			{ t: 'Iron in the Fe³⁺ form, as methemoglobin', no: 'Methemoglobin has a band out at 630 nm, where this sample has almost nothing.' }
		]
	},
	reduce: {
		head: 'Drawer 4: the reducing agent', q: 'You add sodium dithionite to both tubes. It strips the oxygen off hemoglobin. The control collapses to one band at 555 nm. His does not move at all. Why not?',
		hint: 'The reagent takes oxygen off the iron. What is on his iron instead, and how hard is it to shift?', get slip() { return `<div class="spec">${ visible( { sample: 'co', control: 'hb', mark: [ 539, 568 ] } ) }</div>`; },
		options: [
			{ t: 'The cold has denatured his hemoglobin, so nothing binds', no: 'A denatured protein would not give you two clean bands in the first place. His spectrum is sharp.' },
			{ t: 'His blood has no hemoglobin left to reduce', no: 'Then there would be no bands at all. His are as tall as the control’s.' },
			{ t: 'There was no oxygen on his iron to take off', ok: 'Right. Carbon monoxide is still there, and dithionite does not shift it. That is the whole trouble with CO: hemoglobin holds it about 245 times more tightly than it holds oxygen, so it does not simply let go.' },
			{ t: 'Dithionite only works above room temperature', no: 'It worked on the control, in the same rack, at the same temperature.' }
		]
	},
	half: {
		head: 'The printout: how little it takes', q: 'The last two lines are the ratio and the oxygen in your lungs. Hemoglobin holds CO 245 times as tightly as O₂, so half of it is carboxyhemoglobin when 245 × pCO = pO₂. With pO₂ at 100 mmHg, what is that CO in parts per million of the air?', slip: slip( PRINT4[ 4 ] ),
		hint: 'Work out pCO in mmHg first, then take it as a fraction of 760 mmHg.',
		options: [
			{ t: 'About 540 ppm, around 0.05% of the air', ok: 'Right. One part in two thousand, and half your blood is out of service. A cracked flue can do that in a closed room.', show: eq( '100 millimetres of mercury divided by 245 equals 0.41 millimetres of mercury. 0.41 divided by 760, times ten to the sixth, equals 540 parts per million.', `${ unit( '100 mmHg', '245' ) }<i>=</i><b>0.41 mmHg</b>` ) + eq( '', `${ unit( `0.41 ${ cut( 'mmHg' ) }`, `760 ${ cut( 'mmHg' ) }` ) }<i>=</i><b>5.4 × 10<sup>−4</sup> = 540 ppm</b>` ) },
			{ t: 'About 13% of the air', no: 'That is 100/760. You have not divided by 245 yet.' },
			{ t: 'About 0.41 ppm', no: 'That is pCO in mmHg, not a fraction. Take it as a share of the whole 760 mmHg first.' },
			{ t: 'About 24% of the air, more than the oxygen', no: 'Check which way the 245 goes. CO is the one that binds tightly, so it takes far less of it, not more.' }
		]
	},
	curve: {
		head: 'Drawer 4: it is worse than half', q: 'Say half his hemoglobin was carrying CO. That should leave half the usual oxygen in his blood. In fact a man who has lost half his red cells to bleeding does better than this one did. What else has the CO done?',
		hint: 'The four subunits talk to each other. What happens to the ones with nothing on them yet?',
		options: [
			{ t: 'It makes the remaining subunits hold their O₂ more tightly, so the tissue gets less', ok: 'Right. The same cooperativity that makes hemoglobin a good carrier works against him. CO on one subunit pulls the others into the high-affinity form, so the curve shifts left and the oxygen that is still there will not come off where it is needed.' },
			{ t: 'It breaks the hemoglobin into single subunits', no: 'The tetramer stays together. CO binds the iron; it does not pull the protein apart.' },
			{ t: 'It lowers the pH, so less O₂ is carried', no: 'A lower pH would release more O₂, not less. That is the Bohr effect, and it works the other way.' },
			{ t: 'Nothing else. Half is half', no: 'If that were so, he would have done as well as a man who had lost half his blood. He did much worse.' }
		]
	},
	me: {
		head: 'The office', q: 'You have a headache that started at eleven. You have seen somebody in the hall twice, and heard footsteps above a building with no upstairs. The flue behind your gas heater has slipped out of the wall, and there is soot on the plaster above it. What is the simplest explanation?',
		hint: 'You have spent the whole night reading what happens when tissue cannot get oxygen. Which tissue goes first?',
		options: [
			{ t: 'The cold. You have been in and out of a 4 °C room all night', no: 'Cold makes you shiver and makes you clumsy. It does not put a man in the hallway and take him away again.' },
			{ t: 'The same thing that was in drawer 4’s blood, in you', ok: 'Yes. Headache first, then seeing and hearing things that are not there. The brain takes a fifth of your oxygen and has nothing in reserve, so it is first to show it. Reyes got it in one night in a cabin. You have been getting it since eleven.', show: eq( '', '<b>Open the loading bay. Get out of the building.</b>' ) },
			{ t: 'You are tired. It is two in the morning', no: 'Being tired does not leave soot on the wall, and it does not stop the moment you walk outside.' },
			{ t: 'Whatever is knocking in drawer 9', no: 'That has been going on since ten, and it does not explain the heater, or the soot, or your head.' }
		]
	}

} );


export const JOINTS = [ { id: 'jaw', name: 'Jaw', r: 'Loose' }, { id: 'elbow', name: 'Elbow', r: 'Stiff, but it gives a little' }, { id: 'knee', name: 'Knee', r: 'Locked' } ];


// ---------------------------------------------------------------- round four
// Everything the night has taught you, turned on the one drawer you have been
// afraid of since ten o'clock. None of the three signs is evidence in a cold
// room, and three of her numbers only make sense if she is still running.

export const PRINT9 = { 9: [ 'ANALYZER 2', 'DRAWER 9   UNKNOWN', 'BLOOD', '', 'K+        3.2 mmol/L', 'pH        7.20', 'PMI = 2.58 x [K+] - 9.30', '    = 8.26 - 9.30', '    = -1.0 h' ] };
export const RANGE = [ 6.11, 14.46 ];   // mmol/L, the vitreous potassium these equations are built on

const sign = ( a, b, c ) => `<tr><th scope="row">${ a }</th><td>${ b }</td><td>${ c }</td></tr>`;
export const signs = `<table class="signs"><caption>What the cold room does to the three signs</caption><thead><tr><td></td><th scope="col">Drawer 8, a body</th><th scope="col">Drawer 9</th></tr></thead><tbody>${ sign( 'Cold', 'Cold', 'Cold' ) }${ sign( 'Stiff', 'Stiff', 'Stiff' ) }${ sign( 'Pulse', 'None', 'None you can find' ) }</tbody></table>`;

Object.assign( Q, {

	k9: {
		head: 'Drawer 9: the potassium that will not move', q: 'Three readings now — 5:45 p.m., 12:45 a.m., and this one. 3.2 mmol/L every time. In a body, K⁺ leaks out of the cells and the level climbs, which is the whole reason a card like the one on the wall works. What does a flat 3.2 tell you?',
		hint: 'The gradient is not free. Ask what has to keep running for K⁺ to stay inside her cells.',
		options: [
			{ t: 'The cold has stopped her chemistry, so nothing is leaking', no: 'Cold slows the leak. It doesn’t hold the gradient — only the pump does. And drawer 8 is in the same cold air, climbing.' },
			{ t: 'The meter is wrong, and three readings is three chances to be wrong', no: 'It read 7.5 for Mr. Dunn at ten o’clock, on the same cartridge. The meter is fine.' },
			{ t: 'Her Na⁺/K⁺-ATPase is still running, so something in her is still making ATP', ok: 'Yes. Three Na⁺ out, two K⁺ in, one ATP — and the gradient only holds while that pump is paid for. Mr. Dunn stopped paying at lunchtime.' },
			{ t: 'She has been dead long enough for the potassium to level off', no: 'It levels off high, somewhere past 15 or 20 mmol/L, not at a living 3.2.' }
		]
	},

	future: {
		head: 'The card on the wall: a number from the future', get slip() { return `<pre class="print">${ PRINT9[ 9 ].join( '\n' ) }</pre>`; },
		q: 'The analyzer has run her blood against the card on the wall and printed −1.0 h. Taken at face value, she dies an hour from now. What has actually gone wrong?',
		hint: 'Two things: what the card was built from, and how far outside it 3.2 sits.',
		options: [
			{ t: 'Take the size of it and ignore the sign: she died 1.0 hour ago', no: 'An equation that returns a negative number is not asking to have the sign thrown away. It’s telling you the input is off the end of its line.' },
			{ t: 'Cards like this one are built on vitreous potassium of roughly 6 to 14 mmol/L, and 3.2 mmol/L in blood is outside that twice over, so −1.0 h is an extrapolation, not a measurement', ok: 'Right. The matrix is wrong and the value is below every point the line was fitted to. A negative time isn’t a time at all — it’s the equation telling you it was never meant for this number.', show: eq( 'Postmortem interval equals 2.58 hour liters per millimole times 3.2 millimoles per liter, minus 9.30 hours, which is 8.26 hours minus 9.30 hours, equals minus 1.0 hours.', `${ unit( `2.58 h·${ cut( 'L' ) }`, cut( 'mmol' ) ) }<i>×</i>${ unit( `3.2 ${ cut( 'mmol' ) }`, cut( 'L' ) ) }<i>=</i><b>8.26 h</b>` ) + eq( '', '<b>8.26 h − 9.30 h = −1.0 h</b>' ) },
			{ t: 'The cold room has slowed her potassium, so the card reads an hour short', no: 'An hour short of what? The card doesn’t go below zero by being slowed. It goes below zero by being handed a potassium no dead person has.' },
			{ t: 'Blood and vitreous humour sit at the same potassium, so the number stands', no: 'They don’t, and they move differently after death. The vitreous is why these equations work at all.' }
		]
	},

	co2: {
		head: 'Sixty seconds', get slip() { return signs; },
		q: 'You hold the capnograph at her mouth and count a full minute, the way the book says, not ten seconds. Twice in that minute the trace lifts and falls. 4 mmHg, then 4 mmHg. Where is that CO₂ coming from?',
		hint: 'For CO₂ to reach her mouth it has to be made somewhere and then carried there.',
		options: [
			{ t: 'Carbonic anhydrase letting go of CO₂ already dissolved in her blood', no: 'That empties once and stops. It doesn’t come back a measured half-minute later, and it needs a circulation to reach her lungs anyway.' },
			{ t: 'Gas from the gut, which any body makes', no: 'Gut gas doesn’t arrive on a rhythm, and it isn’t mostly CO₂.' },
			{ t: 'Cold air moving over the sensor as the fan cycles', no: 'The fan runs the whole minute. These came twice, thirty seconds apart, from her mouth.' },
			{ t: 'A citric acid cycle still turning somewhere in her, and enough circulation to carry the CO₂ to her lungs', ok: 'Yes. Twice, evenly spaced, is not a leak. Something is oxidizing pyruvate and something is moving the product.' }
		]
	},

	signs: {
		head: 'On the telephone: the three signs', get slip() { return signs; },
		q: '“She is cold, she is stiff, and she has no pulse. She was pronounced at four o’clock yesterday afternoon.” Which of the three is evidence that she is dead?',
		hint: 'Compare each one against drawer 8, two metres away, in the same air.',
		options: [
			{ t: 'None of the three', ok: 'None. Cold proves nothing in a cold room. Rigidity is not a reliable sign of death in someone this cold. And a pulse at 24 °C can be too slow and too faint to find in the ten seconds anybody actually spends looking.' },
			{ t: 'All three together, which is why they are checked together', no: 'Three signs that each prove nothing don’t add up to one that does. Every one of them is also true of a living person at 24 °C.' },
			{ t: 'The stiffness, because rigor is a chemical change and chemistry doesn’t lie', no: 'Cold stiffens living muscle too, and in a hypothermic patient rigidity is not a reliable sign of death. It’s the one that fools people most.' },
			{ t: 'The absent pulse, because circulation is what death means', no: 'Absent to you. The guidance is to look for a full sixty seconds, and even then to use a monitor, because at these temperatures a real pulse can hide.' }
		]
	},

	warm: {
		head: 'What you must not do', q: 'The ambulance is eleven minutes out. You have a blanket, a telephone and a door you can close. What is the one thing you must not do?',
		hint: 'Think about what a cold heart does when it is jolted.',
		options: [
			{ t: 'Put the blanket back over her', no: 'Keep the blanket on her. Stopping any more heat leaving is the one thing you can do here.' },
			{ t: 'Move her quickly, or roughly, or sit her up', ok: 'Right — rescue collapse. A heart this cold can be tipped into fibrillation by rough handling. Gently, flat, and let them do the rest.' },
			{ t: 'Telephone before you have finished checking', no: 'Telephone first. Eleven minutes is eleven minutes, and the rewarming she needs isn’t in this building.' },
			{ t: 'Close the cold-room door', no: 'Close it. Every minute of 4 °C air is working against her.' }
		]
	}

} );
