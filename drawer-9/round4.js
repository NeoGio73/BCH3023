// Round four, 4 a.m.: drawer 9. Everything the night has taught you, turned on
// the one drawer you have been afraid of since ten o'clock. Nothing in this round
// is a ghost. The knocking has been the only honest thing in the building.

import { Q, PRINT9 } from './chem9.js';
import { DX } from './world.js';

export async function round4( A ) {

	const { G, P, W, snd, V3, wait, tween, say, clock, route, walkTo, stand, unstand, act, line, look, hold, ask, meter, tube, soft, lerp, $ } = A, s = ( x, z ) => A.sOf( x, z );
	const EX = W.exam, BAY = W.bay, CAP = W.capno, D = i => V3( DX( i ), 1.0, 0.1 ), D9 = V3( DX( 9 ), 1.05, 0.08 ), HER = V3( 8.62, 0.92, 0.55 );
	const blackout = ( k, r = 5 ) => { G.blackTo = k; G.blackRate = r; }, rand = ( a, b ) => a + Math.random() * ( b - a );
	const jolt = ( scare, shake = 0 ) => { G.scare = Math.max( G.scare, scare ); G.shake = Math.max( G.shake, shake ); };

	// ---- the same hands as the last three rounds
	const pull = async ( i, slow = 1 ) => { snd.play( 'latch_up', { p: V3( DX( i ) + 0.3, 1.0, 0.1 ) } ); snd.play( 'drawer_open', { p: V3( DX( i ), 1.0, 0.2 ), take: slow > 1 ? 2 : 1, delay: 0.10 } ); await tween( 0.24, k => W.setLatch( i, k ) ); await tween( slow, k => W.setDrawer( i, k, 0 ) ); };
	const roll = async ( i, slow = 1 ) => { snd.play( 'tray_out', { p: V3( DX( i ), 0.8, 0.9 ), take: slow > 1 ? 2 : 1 } ); await tween( 1.6 * slow, k => W.setDrawer( i, 1, k ) ); snd.play( 'tray_stop', { p: V3( DX( i ), 0.8, 1.2 ) } ); };
	const run = async ( text, load = [] ) => { for ( const i of load ) { if ( EX.rack[ i ] ) EX.rack[ i ].visible = false; if ( EX.S[ i ] ) EX.S[ i ].visible = true; } snd.play( 'load', { p: EX.at, wet: 0.2 } ); await wait( 0.7 ); EX.show( text ); W.lamps.led.level = 1; snd.play( 'spin', { p: EX.at, wet: 0.2 } ); G.live = dt => { EX.wheel.rotation.y += dt * 0.55; }; };
	const print = async ( lines, len = 0.52 ) => { look( EX.slip, 2.4 ); G.live = null; W.lamps.led.level = 0; EX.typeset( lines ); EX.show( [ 'PRINTING' ] ); snd.play( 'print_slip', { p: EX.slip, wet: 0.2 } ); await tween( 2.6, ( _, k ) => EX.feed( len * k ) ); await wait( 0.4 ); await act( 'Tear it off' ); snd.play( 'tear', { p: EX.slip, wet: 0.2 } ); EX.feed( 0 ); EX.show( [ 'READY' ] ); await wait( 0.4 ); };
	const bell = ( p, { g = 0, wet = 0.4, every = 5.6 } = {} ) => { let on = true, now = null; ( async () => { while ( on && ! G.ended ) { now = snd.play( 'ring', { p, g, wet } ); await wait( every ); } } )(); return { stop() { on = false; now?.cut?.(); } }; };

	// small things, far off, for the last time
	const away = [
		() => { snd.play( 'groan', { pan: rand( - 0.8, 0.8 ), wet: 0.8 } ); },
		() => { let t = 0; for ( let i = 0; i < 4; i ++ ) { snd.play( 'pipe', { p: V3( P.base.x + rand( - 3, 3 ), 2.6, P.base.z ), delay: t, rate: rand( 0.9, 1.1 ), wet: 0.9 } ); t += rand( 0.18, 0.7 ); } },
		() => { snd.play( 'far_door', { p: V3( - 8, 1.2, 5.3 ), g: - 8, wet: 1.1 } ); }
	];
	( async () => { while ( ! G.ended ) { await wait( rand( 22, 38 ) ); if ( G.ended || G.asking || G.quiet ) continue; away[ ( Math.random() * away.length ) | 0 ](); } } )();

	// ================================================================ 4 a.m.
	G.quiet = true; clock( 960 ); W.prints.visible = true;
	W.page.title = 'Round 4 · 4 a.m.'; W.page.foot = 'nothing left to do   —R.';
	W.page.list = [ [ 9, 'Unknown' ] ]; Object.assign( W.rows, { 9: '3.2, three times' } ); W.log(); W.office.board( { 9: '3.2 ×3' } );
	for ( const i of [ 4, 6, 7, 8 ] ) W.setDrawer( i, 0, 0 );
	W.drawers[ 9 ].tray.vial.visible = true; W.unroll( 1 ); W.gurney.position.set( 3.25, 0, 4.62 );
	EX.show( [ 'DRAWER 4', 'FILED' ] ); EX.feed( 0 ); CAP.visible = false; CAP.clear();
	W.setFar( 1 ); W.lamps.bay.level = 1; W.lamps.yard.level = 1;   // you left the bay door open at two
	for ( let i = 0; i < 4; i ++ ) tube( i ).level = 1; tube( 6 ).level = 1; G.room = 1; G.ticking = true; G.windEnd = 1020;   // the timer is wound. You did it on the way down, and this time you remember doing it

	$( 'blackText' ).textContent = '4:00 a.m.'; await wait( 2.0 ); $( 'blackText' ).textContent = '';
	P.stand = { p: V3( 9.05, 0, 1.80 ) }; P.base.copy( P.stand.p ); G.hold = true; look( D9 ); G.snapEye = true;
	W.reach( true ); blackout( 0, 1.1 ); await wait( 2.2 );
	say( 'I know how I got here this time.', 3.2 ); await wait( 3.4 );
	say( 'I walked down here on purpose, and I’ve been standing with my hand on it for nine minutes.', 5.6 ); await wait( 5.4 );
	look( W.page.at || V3( 4.40, 1.02, 2.78 ), 1.6 ); await wait( 1.4 ); say( 'One row left on the sheet.', 2.8 ); await wait( 3.0 );
	look( D9, 1.4 ); await wait( 1.0 );

	// the knock, from under his hand
	if ( ! soft() ) { snd.play( 'knock_near', { p: D9, g: 2, wet: 0.9 } ); snd.play( 'dread', { delay: 0.04, g: - 4, wet: 0 } ); snd.duck( 0.15, 3 ); jolt( 1, 0.62 ); } else snd.play( 'knock_near', { p: D9, g: - 8, wet: 0.9 } );
	await wait( 0.9 ); say( '[under your hand]', 2.4 ); await wait( 2.6 );
	say( 'Four nights I’ve told myself that’s the pipes.', 3.8 ); await wait( 3.8 );
	say( 'The pipes don’t do it twice, in the same place, when you’re touching it.', 5.0 ); await wait( 4.8 );
	{ const y = W.mine.position.y; await tween( 0.6, k => { W.mine.position.y = y - 0.62 * k; } ); W.reach( false ); }
	G.quiet = false;

	// ---------------------------------------------------------------- drawer 9
	await act( 'Open it' ); look( [ DX( 9 ), 0.98, 0.4 ], 2 ); await pull( 9, 1.5 ); await wait( 0.5 );
	look( [ DX( 9 ), 0.9, 0.9 ], 2 ); await roll( 9, 1.2 );
	await stand( 9.05, 1.80, 1.3 ); look( [ 8.70, 0.86, 0.80 ], 1.6 ); await wait( 1.2 );
	say( 'The blanket’s where I left it at midnight.', 3.4 ); await wait( 3.4 );
	tween( 1.8, k => { P.off.y = - 0.52 * k; } ); await stand( 9.14, 1.56, 1.8 ); G.zoom = 1.4; look( [ 8.86, 0.72, 0.42 ], 1.5 ); await wait( 1.7 );
	say( 'It isn’t warm. Of course it isn’t. A blanket doesn’t make heat.', 4.6 ); await wait( 4.4 );
	G.zoom = 1; tween( 1.2, k => { P.off.y = - 0.52 * ( 1 - k ); } ); await stand( 9.05, 1.80, 1.2 );

	await act( 'Take the reading', 'From the line the paramedics left in her arm' );
	look( [ 8.97, 0.82, 1.24 ], 3 ); snd.play( 'load', { p: V3( 8.97, 0.82, 1.24 ), g: - 6 } ); await wait( 0.8 );
	await meter( 'UNKNOWN.   DRAWER 9', 3.2 ); clock( 964 ); await wait( 1.0 );
	hold( [ 8.62, 0.92, 0.7 ], - 0.5 ); await ask( Q.k9 ); $( 'meter' ).hidden = true;
	W.rows[ 9 ] = '3.2, four times'; W.log(); W.office.board( { 9: '3.2 ×4' } );

	// the three signs, one at a time, and none of them worth anything
	look( HER, 1.5 ); await wait( 0.8 ); say( 'So I check her the way anybody would.', 3.2 ); await wait( 3.2 );
	G.zoom = 1.3; look( [ 8.60, 0.86, 0.34 ], 1.2 ); snd.play( 'cloth', { p: V3( 8.6, 0.9, 0.5 ), g: - 6, wet: 0.3 } ); await wait( 1.5 ); say( 'Cold. In a room I keep at four degrees.', 3.6 ); await wait( 3.6 );
	look( [ 8.98, 0.84, 0.42 ], 1.1 ); snd.play( 'cloth', { p: V3( 9.0, 0.85, 0.45 ), g: - 8, wet: 0.3 } ); await wait( 1.4 ); say( 'Stiff. Her arm doesn’t want to come up.', 3.6 ); await wait( 3.6 );
	look( [ 8.99, 0.80, 0.52 ], 1.1 ); await wait( 1.2 ); G.quiet = true; say( 'And no pulse. I held her wrist and counted to ten, like always.', 4.6 ); await wait( 4.6 );
	say( 'Ten seconds. That’s what I give everybody down here.', 3.8 ); await wait( 3.8 ); G.quiet = false; G.zoom = 1;
	say( 'Three signs. Every one of them says the same thing. And her potassium says the opposite.', 5.6 ); await wait( 5.4 );
	say( 'One of them is lying to me, and I know which one I’d rather believe.', 4.6 ); await wait( 4.4 );

	// ---------------------------------------------------------------- the exam room
	route( [ [ 9.05, 1.80 ], [ 8.70, 2.72 ], [ 7.4, 2.68 ], [ 6.1, 2.74 ], [ 4.4, 2.78 ], [ 2.9, 2.80 ], [ 1.85, 2.82 ], [ 1.24, 3.24 ], [ 1.09, 3.95 ], [ 1.12, 4.55 ], [ 1.50, 5.06 ], [ 2.6, 5.30 ], [ 3.7, 5.42 ], [ 4.35, 5.66 ], [ 4.62, 6.10 ], [ 4.66, 6.75 ], [ 4.72, 7.5 ], [ 4.76, 8.06 ] ] );
	G.hold = false; look( null ); G.pace = 1; await walkTo( s( 4.76, 8.06 ), 'Take it to the analyzer' ); G.hold = true;
	look( EX.at, 1.6 ); await wait( 0.6 ); await act( 'Run her blood' ); await run( [ 'DRAWER 9', 'K+  RUNNING' ], [ 9 ] ); clock( 969 ); await wait( 2.6 );
	say( 'It knows what she is. It’s had her number since a quarter to one.', 4.4 ); await wait( 4.2 );
	EX.show( [ 'DRAWER 9', 'K+  3.2' ] ); await wait( 1.6 );
	say( 'And now it’s doing the thing nobody asked it to do.', 4.0 ); await wait( 3.8 );
	await print( PRINT9[ 9 ], 0.70 ); G.zoom = 1.25; await wait( 1.4 );
	say( 'Minus one hour.', 2.4 ); await wait( 2.6 ); jolt( 0.5 );
	say( 'By the card on my own wall, she dies at five o’clock this morning.', 4.8 ); await wait( 4.6 ); G.zoom = 1;
	hold( EX.slip, 0.5 ); await ask( Q.card );

	// the crash cart in the corner
	look( [ 6.42, 1.10, 8.90 ], 1.8 ); await wait( 1.0 ); say( 'There’s a monitor on the cart that nobody has switched on in two years.', 5.0 ); await wait( 4.8 );
	await act( 'Take the CO₂ monitor' ); snd.play( 'latch_touch', { p: V3( 6.42, 1.0, 8.9 ), g: - 4, wet: 0.2 } ); await wait( 0.6 );
	snd.play( 'beep', { p: EX.at, g: - 3, wet: 0.2 } ); await wait( 0.9 ); say( 'Because the dead don’t breathe, and that is the one thing in here nobody argues about.', 5.6 ); await wait( 5.4 );

	// ---------------------------------------------------------------- back to her
	route( [ [ 4.76, 8.06 ], [ 4.72, 7.5 ], [ 4.66, 6.75 ], [ 4.60, 6.10 ], [ 4.30, 5.66 ], [ 3.6, 5.42 ], [ 2.6, 5.30 ], [ 1.6, 5.12 ], [ 1.14, 4.62 ], [ 1.09, 3.95 ], [ 1.24, 3.24 ], [ 1.85, 2.82 ], [ 2.9, 2.80 ], [ 4.4, 2.78 ], [ 6.1, 2.74 ], [ 7.4, 2.68 ], [ 8.70, 2.72 ], [ 9.05, 1.80 ] ] );
	G.hold = false; look( null ); G.pace = 1.1; await walkTo( s( 9.05, 1.80 ), 'Take it to her' ); G.hold = true; clock( 975 );

	// the capnograph, and a full minute of counting
	CAP.position.set( 8.95, 0.985, 0.47 ); CAP.rotation.set( - 0.34, - 0.60, 0.05 ); CAP.visible = true;   // he is holding it, tipped up so he can read it
	tween( 2.0, k => { P.off.y = - 0.14 * k; } ); await stand( 9.16, 1.46, 2.0 ); G.zoom = 2.7; look( [ 8.95, 0.99, 0.47 ], 1.5 );
	snd.play( 'beep', { p: CAP.position, g: - 2, wet: 0.5 } ); await wait( 1.4 );
	say( 'Sixty seconds. Not ten. The book says sixty and I have never once done it.', 5.4 ); await wait( 5.2 );
	G.quiet = true;
	const sweep = ( async () => {
		const t0 = performance.now(); let last = - 1, blip = null;
		await tween( 24, ( _, k ) => {
			const t = k * 60, n = Math.floor( t );
			if ( n !== last ) { last = n; CAP.count( n ); }
			// two breaths: one at 21 s, one at 51 s. Nothing else in the whole minute
			const near = [ 21, 51 ].find( b => t >= b && t < b + 4.2 );
			if ( near !== undefined ) { if ( blip !== near ) { blip = near; snd.play( 'beep', { p: CAP.position, g: - 6, rate: 0.72, wet: 0.5 } ); } CAP.breath( ( t - near ) / 4.2 ); }
			else { blip = blip === null ? null : blip; CAP.idle(); }
		} );
		CAP.count( 60 );
	} )();
	await wait( 5.5 ); say( 'Ten.', 1.6 ); await wait( 3.2 ); say( 'Twenty.', 1.6 );
	await wait( 1.2 ); jolt( 0.55, 0.12 ); say( '[the trace lifts]', 2.4 ); await wait( 3.0 );
	say( 'Thirty.', 1.6 ); await wait( 3.4 ); say( 'Forty. Nothing.', 2.2 ); await wait( 3.4 ); say( 'Fifty.', 1.6 );
	await wait( 1.4 ); jolt( 0.7, 0.18 ); say( '[and again]', 2.2 ); await wait( 2.6 ); say( 'Sixty.', 1.8 ); await sweep; await wait( 1.0 );
	G.quiet = false; say( 'Twice. Four millimetres of mercury, twice, thirty seconds apart.', 4.6 ); await wait( 4.6 );
	G.zoom = 1; tween( 1.4, k => { P.off.y = - 0.14 * ( 1 - k ); } ); await stand( 9.05, 1.80, 1.4 );
	hold( [ 8.95, 0.97, 0.47 ], 0.4 ); await ask( Q.co2 );

	// ---------------------------------------------------------------- the telephone in the bay
	say( 'There is a telephone eight feet from me, on the wall of a room I can’t think in.', 5.4 ); await wait( 5.2 );
	say( 'And there’s one outside, in the cold, where the air is clean.', 4.4 ); await wait( 4.2 );
	route( [ [ 9.05, 1.80 ], [ 9.70, 2.10 ], [ 10.4, 2.20 ], [ 11.15, 2.20 ] ] );
	G.hold = false; look( null ); G.pace = 1.3; await walkTo( s( 11.15, 2.20 ), 'Go out to the bay telephone' ); G.hold = true; clock( 978 );
	look( BAY.phone, 1.4 ); await wait( 0.8 ); await act( 'Pick up the phone' );
	snd.play( 'handset_up', { p: BAY.phone, wet: 0.5 } ); BAY.handset.visible = false; BAY.cord.visible = false; await wait( 0.8 );
	say( 'Nine for an outside line. County pathology, all night, every night.', 4.6 ); await wait( 4.4 );
	snd.play( 'dith', { p: BAY.phone, g: - 14, wet: 0.4 } ); await wait( 1.4 );

	G.quiet = true; await line( 'k1', 'County pathology. Keene.' ); await wait( 0.5 );
	say( 'I tell him. All of it, in the wrong order, too fast.', 4.2 ); await wait( 4.2 );
	await line( 'k2', 'Drawer nine was pronounced at the scene at four o’clock yesterday afternoon. What exactly are you telling me?' ); await wait( 0.6 );
	await line( 'k3', 'She’s cold, she’s stiff, and she has no pulse. Those are the three signs. You’ve worked in that building long enough to know them.' ); await wait( 0.8 );
	await ask( Q.signs );
	await wait( 0.6 ); await line( 'k4', 'Say the potassium again.' ); await wait( 0.5 );
	say( 'Three point two. At a quarter to six, at a quarter to one, at ten to three, and ten minutes ago.', 6.0 ); await wait( 5.8 );
	await line( 'k5', 'Three point two. Four times, over six hours. All right. Go on.' ); await wait( 0.6 );
	say( 'Her pH is 7.2. Mr. Okafor, four drawers down, is at 6.2.', 4.6 ); await wait( 4.4 );
	say( 'Nothing in her is piling up the way it piles up in a body.', 4.2 ); await wait( 4.0 );
	await line( 'k6', 'Is her chest moving?' ); await wait( 0.5 );
	say( 'I don’t know. I didn’t watch her chest. I watched a number.', 4.6 ); await wait( 4.4 );
	say( 'Twice in a minute. Four millimetres of mercury.', 3.6 ); await wait( 3.6 );
	await wait( 1.4 ); say( '[he doesn’t say anything for a second]', 3.0 ); await wait( 3.2 );
	await line( 'k7', 'Then listen to me. Nobody is dead until they are warm and dead. They are on their way to you. Eleven minutes.' ); await wait( 0.8 );
	G.quiet = false; await ask( Q.warm );

	await line( 'k8', 'Stay with her. And tell me your name.' ); await wait( 0.8 );
	say( '[I tell him]', 2.4 ); await wait( 2.6 );
	say( 'It’s the first thing anybody has asked me all night.', 4.0 ); await wait( 4.0 );
	snd.play( 'handset_down', { p: BAY.phone, wet: 0.5 } ); BAY.handset.visible = true; BAY.cord.visible = true; clock( 985 );

	// ---------------------------------------------------------------- eleven minutes
	route( [ [ 11.15, 2.20 ], [ 10.4, 2.20 ], [ 9.70, 2.10 ], [ 9.05, 1.80 ] ] );
	G.hold = false; look( null ); G.pace = 1.3; await walkTo( s( 9.05, 1.80 ), 'Go back to her' ); G.hold = true;
	look( HER, 1.5 ); await wait( 0.9 );
	await act( 'Put the blanket back over her' ); snd.play( 'blanket', { p: V3( 8.6, 0.9, 1.0 ), wet: 0.25 } ); await wait( 1.6 );
	say( 'Gently. Flat. Nothing else.', 2.8 ); await wait( 3.0 );
	say( 'I don’t straighten her. I don’t sit her up. I don’t do one single helpful thing.', 5.4 ); await wait( 5.2 );
	say( 'I stand there with my hand on the rail and I wait, which is the hardest work I have ever done.', 6.0 ); await wait( 5.8 );
	clock( 991 ); G.quiet = true; await wait( 1.6 );

	// the ambulance, through the door he left open at two o'clock
	snd.play( 'yard_car', { p: V3( 13.5, 1.0, 2.2 ), g: 2, wet: 0.5 } );
	await tween( 4.0, k => { W.lamps.yard.level = 1 + 2.6 * k; } ); look( [ 11.6, 1.2, 2.2 ], 2.2 ); await wait( 1.2 );
	say( '[blue light, through the bay door]', 3.0 ); await wait( 3.0 );
	snd.play( 'bay_door', { p: BAY.door, g: - 3, wet: 0.6 } ); await wait( 1.6 );
	snd.play( 'far_wheel', { p: V3( 11.0, 0.4, 2.2 ), g: 0, wet: 0.5 } ); say( '[a trolley, coming in fast]', 3.0 ); await wait( 3.2 );

	// and instead of a knock
	tween( 1.8, k => { P.off.y = - 0.40 * k; } ); await stand( 9.12, 1.64, 1.8 ); G.zoom = 1.75; look( [ 8.98, 0.83, 0.96 ], 1.5 ); await wait( 1.8 );
	say( 'And while they’re still coming down the ramp —', 3.6 ); await wait( 3.6 );
	snd.play( 'cloth', { p: V3( 8.98, 0.84, 0.96 ), g: - 2, wet: 0.4 } ); jolt( 0.8, 0.2 ); await wait( 1.0 );
	say( 'her hand closes on mine.', 3.0 ); await wait( 3.4 );
	say( 'Not a knock. She hasn’t got a knock left in her.', 4.2 ); await wait( 4.2 );
	await wait( 0.8 ); say( 'Four nights, and all she ever wanted was for somebody to open the drawer.', 5.6 ); await wait( 5.4 );
	G.zoom = 1; P.off.y = 0; clock( 996 );

	$( 'deck' ).hidden = true; G.black = G.blackTo = 1; $( 'black' ).style.opacity = 1; $( 'caption' ).classList.remove( 'on' );
	await wait( 2.2 ); A.finish();

}
