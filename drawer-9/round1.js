// Round one, 10 p.m.: drawers 2 and 3, and the first knock.
// Everything frightening in here has an ordinary cause, and the player gets to see it.

import { K, Q } from './chem9.js';
import { DX } from './world.js';

export async function round1( A ) {

	const { G, P, W, snd, V3, wait, tween, say, goal, clock, walkTo, stand, unstand, act, look, hold, note, ask, joints, meter, windTimer, runOut, tube, soft, sOf, lerp, clamp, TIMER, $ } = A;
	// a replayed round starts from a clean night sheet
	for ( const k of Object.keys( W.rows ) ) delete W.rows[ k ]; Object.assign( W.rows, { 2: '', 3: '', 9: '3.2 mmol/L ?' } ); Object.assign( W.page, { title: 'Round 1 · 10 p.m.', foot: 'can’t be right. recheck it   —R.', list: [ [ 2, 'Dunn' ], [ 3, 'Castell' ], [ 9, 'Unknown' ] ] } ); W.log();
	const S = { door: sOf( 0.90, 5.02 ), in: sOf( 1.22, 3.2 ), timer: sOf( 2.0, 2.82 ), two: sOf( 2.35, 2.81 ), card: sOf( 3.42, 2.8 ), three: sOf( 3.55, 2.8 ), log: sOf( 4.40, 2.78 ), nine: sOf( 8.05, 2.35 ) };
	const D2 = V3( DX( 2 ), 1.0, 0.1 ), D3 = V3( DX( 3 ), 1.0, 0.1 ), D9 = V3( DX( 9 ), 1.05, 0.08 ), CARD = [ 3.55, 1.50, 3.97 ], LOG = [ 4.42, 1.44, 3.97 ], tray = i => W.drawers[ i ].tray, blackout = ( k, r = 5 ) => { G.blackTo = k; G.blackRate = r; };
	const pull = async ( i, slow = 1 ) => { // latch, seal, door, tray

		const p = V3( DX( i ) + 0.3, 1.0, 0.1 ); snd.play( 'latch_up', { p } ); snd.play( 'drawer_open', { p: V3( DX( i ), 1.0, 0.2 ), take: slow > 1 ? 2 : 1, delay: 0.10 } ); await tween( 0.24, k => W.setLatch( i, k ) ); await tween( 1.0 * slow, k => W.setDrawer( i, k, 0 ) ); await wait( 0.15 );
		snd.play( 'tray_out', { p: V3( DX( i ), 0.8, 0.9 ), take: slow > 1 ? 2 : 1 } ); await tween( 1.6 * slow, k => W.setDrawer( i, 1, k ) ); snd.play( 'tray_stop', { p: V3( DX( i ), 0.8, 1.2 ) } ); };
	const push = async ( i, s = 1 ) => { snd.play( 'tray_in', { p: V3( DX( i ), 0.8, 0.8 ) } ); await tween( 1.15 * s, k => W.setDrawer( i, 1, 1 - k ) ); snd.play( 'tray_home', { p: V3( DX( i ), 0.9, 0.1 ) } ); await tween( 0.7 * s, k => W.setDrawer( i, 1 - k, 0 ) ); snd.play( 'drawer_shut', { p: V3( DX( i ), 1.0, 0.1 ) } ); W.setLatch( i, 0 ); snd.play( 'latch_down', { p: V3( DX( i ) + 0.3, 1.0, 0.1 ), delay: 0.22 } ); };
	for ( const i of [ 4, 5, 6 ] ) tube( i ).level = 1; G.room = 0; W.light( 0, true );

	// small things, far off, at random. None of them is ever explained by anything but an old building
	const far = V3( 8.6, 1.2, 5.2 ), rand = ( a, b ) => a + Math.random() * ( b - a ), away = [
		() => { snd.play( 'far_door', { p: far, wet: 1.1 } ); say( '[a door closes, a long way down the hall]', 3 ); }, () => { snd.play( 'far_wheel', { p: V3( 6.4, 0.2, 7.2 ), wet: 0.9 } ); say( '[a wheel squeaks in the hall]', 3 ); }, () => { snd.play( 'groan', { pan: rand( - 0.8, 0.8 ), wet: 0.8 } ); }, () => { let t = 0; for ( let i = 0; i < 4; i ++ ) { snd.play( 'pipe', { p: V3( rand( 1, 8 ), 2.7, 0.3 ), delay: t, rate: rand( 0.9, 1.1 ), wet: 0.9 } ); t += rand( 0.18, 0.7 ); } }, () => { snd.play( 'drip', { p: V3( rand( 1, 9 ), 0.1, rand( 1, 3.6 ) ), wet: 1 } ); },
		() => { if ( P.base.z < 4 && ! soft() ) { snd.play( 'passing', { p: V3( 1.05, 1.2, 4.8 ), wet: 0.5 } ); tween( 1.1, ( _, k ) => { W.passing = 0.9 * Math.sin( k * Math.PI ) ** 2; } ).then( () => { W.passing = 0; } ); } } ]; // something goes by the doorway, or the light dips
	( async () => { let last = - 1; while ( ! G.ended ) { await wait( rand( 11, 21 ) ); if ( G.quiet || G.ended || ( G.hold && ! G.asking ) || G.act ) continue; let i; do i = Math.random() * away.length | 0; while ( i === last ); last = i; if ( G.asking && i < 2 ) { const s = $( 'caption' ).textContent; away[ i ](); if ( ! A.wide() ) $( 'caption' ).textContent = s; } else away[ i ](); } } )();

	// ---- 10:02. The hall
	$( 'blackText' ).textContent = '10:02 p.m.'; await wait( 2.0 ); $( 'blackText' ).textContent = ''; blackout( 0, 1.6 ); await wait( 1.6 );
	await note( 'First night?', 'Do the round every two hours. Pull the drawer, take the reading, write it on the night sheet. Dr. Ames wants it all at 6 a.m. The cold room lights are on a timer, so wind it when you go in. It’s an old building. It makes noises.   —R.', 'Start the round' );
	say( 'Day shift’s gone home. It’s just me and the sheet.', 4 ); await wait( 0.4 );
	G.pace = 0.8; const hall = walkTo( S.door, 'Walk to the cold room' ); await A.until( () => P.base.x > - 3.1 ); snd.play( soft() ? 'tube_on' : 'hall_lamp', { p: V3( - 2.6, 2.45, 5.2 ) } ); await wait( 0.5 ); // the bad tube gives up as you pass under it
	if ( ! soft() ) { tube( 5 ).level = 0; say( '[the light over your head goes out]', 3 ); G.scare = 0.22; } await hall; G.pace = 0.9;

	// ---- the door
	look( [ 1.03, 1.34, 4.13 ] ); await wait( 0.7 ); say( 'The cold room. Four degrees Celsius, all year round.', 3.4 ); await act( 'Open the cold room', 'The latch is stiff. Lean on it' ); G.hold = true;
	snd.play( 'coldroom_open', { p: V3( 1.15, 1.1, 4.25 ), wet: 0.3 } ); await tween( 0.4, k => { W.lever.rotation.z = 0.7 * k; } ); say( '[the seal lets go]', 2.6 ); look( [ 1.6, 1.02, 0.1 ], 1.4 ); await tween( 2.0, k => { W.setDoor( k ); W.lever.rotation.z = 0.7 * ( 1 - k ); } ); await wait( 0.5 ); G.hold = false; look( null ); clock( 603 );
	say( 'It’s dark in there. The timer’s on the wall to the right.', 4 ); await walkTo( S.in, 'Go in' ); look( TIMER ); await walkTo( S.timer, 'Find the light timer' ); await act( 'Wind the timer' ); G.hold = true; look( TIMER ); await wait( 0.5 );
	const lights = windTimer( 10 ); await wait( 1.3 ); look( [ 7.6, 1.1, 0.6 ], 2.0 ); await lights; await wait( 0.6 ); say( '[ticking]', 2.4 ); await wait( 1.8 ); say( 'When it stops ticking, the lights go out. Somebody was saving money.', 4.4 ); await wait( 2.6 ); G.hold = false; look( null ); clock( 604 );

	// ---- drawer 2: a clock you can read
	await walkTo( S.two, 'Go to drawer 2' ); look( D2 ); await wait( 0.5 ); await act( 'Open drawer 2' ); G.hold = true; look( [ DX( 2 ), 0.95, 0.5 ] ); await pull( 2 ); await stand( DX( 2 ) + 0.86, 1.62, 1.4 ); look( [ DX( 2 ), 0.88, 1.0 ] ); await wait( 0.7 );
	say( 'Good evening, Mr. Dunn. This won’t take long.', 3.6 ); await wait( 2.2 ); await act( 'Read his sample', 'It’s in the clip on the rail, already drawn' ); look( [ DX( 2 ) + 0.36, 0.84, 1.70 ], 3.4 ); await wait( 0.5 ); await meter( 'DUNN, W.   DRAWER 2', K.dunn ); clock( 607 ); await wait( 0.7 );
	hold( [ DX( 2 ), 0.92, 0.7 ], 0.55 ); await ask( Q.pump ); clock( 610 ); $( 'meter' ).hidden = true; G.hold = false;
	say( 'There’s a card on the wall behind me for turning this into hours.', 4 ); look( CARD ); await unstand( 1.3 ); await walkTo( S.card, 'Read the card' ); G.hold = true; look( CARD ); await wait( 0.6 ); P.stand = { p: P.base.clone() }; await stand( 3.50, 3.05, 0.8 ); hold( CARD, 0.52, 0.34 ); await ask( Q.card ); look( LOG ); await wait( 0.8 ); snd.play( 'pencil', { take: 1, wet: 0.12 } ); await wait( 0.7 ); W.rows[ 2 ] = 'about 10 h'; W.log(); await wait( 1.0 ); clock( 613 );

	// your back is to him when it stops
	G.quiet = true; look( CARD ); await wait( 1.3 ); const out = runOut( [ 3, 2, 1, 0 ] ); say( '[the ticking stops]', 2.2 ); await out;
	if ( ! soft() ) {

		G.scare = 0.55; say( '', 0 ); await wait( 1.5 ); const p = V3( DX( 2 ), 0.8, 1.3 ), g = tray( 2 ).g; snd.play( 'tray_alone', { p, wet: 0.7 } ); say( '[something rolls, right behind you]', 2.6 );
		tween( 2.4, ( _, k ) => { const q = k * k; W.setDrawer( 2, 1, 1 - q ); } ); await wait( 0.85 ); look( [ DX( 2 ), 0.80, 0.9 ], 5.2 ); await wait( 1.55 ); snd.play( 'slam', { p: V3( DX( 2 ), 0.9, 0.1 ), wet: 0.8 } ); snd.duck(); G.shake = 0.8; G.scare = 0.9; tween( 2.2, k => W.setDrawer( 2, lerp( 1, 0.42, k ), 0 ) ); snd.play( 'hinge_slow', { p: V3( DX( 2 ), 1, 0.4 ), delay: 0.25, wet: 0.7 } ); await wait( 2.8 ); say( 'The floor isn’t level. The tray rolled home. That’s all it was.', 4.6 ); await wait( 2.0 );

	} else { tween( 2.6, k => W.setDrawer( 2, 1, 1 - k ) ); snd.play( 'tray_in', { p: V3( DX( 2 ), 0.8, 0.9 ), rate: 0.5, g: - 3 } ); look( [ DX( 2 ), 0.80, 0.9 ], 2.4 ); await wait( 2.6 ); snd.play( 'tray_home', { p: V3( DX( 2 ), 0.9, 0.1 ), g: - 3 } ); await wait( 0.3 ); tween( 1, k => W.setDrawer( 2, lerp( 1, 0.42, k ), 0 ) ); say( 'The floor isn’t level, so the tray rolled home by itself.', 4.4 ); await wait( 2.6 ); }
	P.goal = P.s; P.stand && await unstand( 0.7 ); G.hold = false; look( null ); clock( 616 ); await walkTo( S.timer, 'Get the lights back on' ); look( TIMER ); await act( 'Wind the timer' ); G.hold = true; const again = windTimer( 30 ); await wait( 1.4 ); look( D2, 2.4 ); await again; G.hold = false;
	await act( 'Latch drawer 2' ); G.hold = true; await tween( 0.6, k => W.setDrawer( 2, lerp( 0.42, 0, k ), 0 ) ); snd.play( 'drawer_shut', { p: V3( DX( 2 ), 1.0, 0.1 ) } ); W.setLatch( 2, 0 ); snd.play( 'latch_down', { p: V3( DX( 2 ) + 0.3, 1, 0.1 ), delay: 0.22 } ); await wait( 0.5 ); say( 'Good night, Mr. Dunn.', 2.8 ); G.quiet = false; await wait( 1.2 ); G.hold = false; look( null );

	// ---- drawer 3: an arm that won't lie down
	await walkTo( S.three, 'Go to drawer 3' ); look( D3 ); await wait( 0.5 ); await act( 'Open drawer 3' ); G.hold = true; look( [ DX( 3 ), 0.98, 0.5 ] ); await pull( 3, 1.25 ); if ( ! soft() ) { snd.play( 'dread', { g: - 9, wet: 0 } ); G.scare = 0.4; } look( [ DX( 3 ) + 0.15, 1.14, 0.74 ], 2 ); await stand( DX( 3 ) + 0.96, 1.72, 1.7 ); await wait( 1.1 ); say( 'Her arm is up, under the sheet.', 3 ); await wait( 2.6 ); say( 'It’s rigor. It’s only rigor, Mrs. Castell. I know.', 3.6 ); await wait( 2.2 ); clock( 619 );
	const spot = { jaw: [ DX( 3 ), 0.98, 0.42 ], elbow: [ DX( 3 ) + 0.22, 0.98, 0.90 ], knee: [ DX( 3 ), 0.92, 1.60 ] }; hold( [ DX( 3 ), 0.95, 0.9 ], 0.5 );
	await joints( async j => { hold( spot[ j ], 0.45 ); await wait( 0.7 ); snd.play( 'cloth', { p: V3( ...spot[ j ] ), wet: 0.2 } ); if ( j !== 'jaw' ) snd.play( 'creak', { p: V3( ...spot[ j ] ), take: j === 'knee' ? 2 : 1, delay: 0.12, wet: 0.3 } ); await wait( 0.75 ); } );
	hold( [ DX( 3 ), 0.95, 0.9 ], 0.5 ); await ask( Q.going ); hold( [ DX( 3 ) + 0.16, 1.10, 0.8 ], 0.5 ); await ask( Q.lock ); clock( 629 );

	// you turn away to write it down
	G.quiet = true; say( 'I’ll write her down.', 2.6 ); look( LOG ); await unstand( 1.4 ); G.hold = false; await walkTo( S.log, 'Write it on the night sheet' ); G.hold = true; look( LOG ); await stand( 4.36, 3.12, 0.8 ); snd.play( 'pencil', { take: 2, wet: 0.12 } ); await wait( 1.0 ); W.rows[ 3 ] = 'rigor leaving, 24 h +'; W.log(); await wait( 1.6 );
	const her = tray( 3 ), E = V3( DX( 3 ) + 0.39, 0.55, her.g.position.z - 0.24 ); G.swing = { a: 2.3, v: - 1.0 };
	const drop = ( s, quiet ) => { W.arm.visible = true; snd.play( 'cloth_fall', { p: E, g: quiet ? - 6 : 0 } ); tween( s, k => her.sheet.lay( 0, 1, k, k ) ); G.live = dt => { const q = G.swing; q.v += ( - q.a * 34 - q.v * ( quiet ? 7 : 2.1 ) ) * dt; q.a += q.v * dt; if ( q.a < - 0.06 ) { q.a = - 0.06; q.v *= - 0.34; } W.arm.rotation.z = q.a; if ( Math.abs( q.a ) + Math.abs( q.v ) < 0.004 ) G.live = null; }; };
	if ( ! soft() ) { say( '', 0 ); drop( 0.24 ); await wait( 0.20 ); snd.play( 'slap', { p: E, wet: 0.8 } ); snd.play( 'dread', { delay: 0.06, g: - 2, wet: 0 } ); snd.duck(); G.scare = 0.95; G.shake = 0.7; say( '[a slap against steel, right behind you]', 2.8 ); await wait( 0.55 ); look( [ DX( 3 ) + 0.36, 0.60, 0.88 ], 6 ); G.zoom = 1.7; await wait( 2.6 ); }
	else { look( [ DX( 3 ) + 0.36, 0.62, 0.88 ], 2.4 ); await wait( 1.4 ); G.swing = { a: 1.2, v: 0 }; drop( 0.9, true ); await wait( 1.8 ); }
	say( 'Her hand. It’s only her hand.', 3.2 ); await wait( 2.4 ); G.zoom = 1; P.s = P.goal = sOf( 4.10, 2.8 ); await stand( DX( 3 ) + 1.02, 1.66, 1.9 ); clock( 632 ); hold( [ DX( 3 ) + 0.36, 0.60, 0.88 ], 0.5, 0.42 ); await ask( Q.let );
	look( [ DX( 3 ) + 0.34, 0.66, 0.88 ] ); await act( 'Put her hand back' ); G.live = null; const a0 = W.arm.rotation.z; snd.play( 'cloth', { p: E, take: 2, wet: 0.25 } ); await tween( 1.3, k => { W.arm.rotation.z = lerp( a0, 1.75, k ); her.sheet.lay( 1, 2, k, 1 - k ); if ( k > 0.72 ) W.arm.visible = false; } ); snd.play( 'cloth', { p: E, take: 1, wet: 0.25 } ); say( 'There you go, Mrs. Castell.', 3 ); G.quiet = false; await wait( 1.6 );
	look( [ DX( 3 ), 0.95, 0.5 ] ); await unstand( 1.2 ); await push( 3 ); clock( 637 ); look( LOG ); await wait( 1.0 ); hold( LOG, 0.5, 0.3 ); await ask( Q.atp );

	// ---- the last row on the sheet
	G.quiet = true; look( LOG ); say( 'One row left. Drawer 9. The day shift wrote 3.2, and a question mark.', 5 ); await wait( 4.2 ); G.pace = 1;
	look( [ 7.4, 2.4, 0.5 ], 1.6 ); snd.play( 'fridge_stop', { wet: 0.12 } ); await wait( 0.9 ); G.fan = 0; say( '[the refrigeration shuts off]', 3 ); await wait( 3.8 ); say( '', 0 ); await wait( 1.4 );
	snd.play( 'knock_far', { p: D9, wet: 0.9, g: soft() ? - 9 : 0 } ); if ( ! soft() ) { G.scare = 0.7; G.weak = true; } say( '[one knock, from the far end of the wall]', 3.4 ); look( D9, 3 ); await wait( 3.6 ); say( 'Pipes. Metal moves when it warms up.', 3.6 ); await wait( 2.4 ); clock( 642 ); G.hold = false;
	G.pace = 0.56; const go = walkTo( S.nine, 'Go to drawer 9' ); look( D9, 1.2 ); await A.until( () => P.base.x > DX( 5 ) + 0.3 ); say( 'Five is empty. It says so on the board.', 3.2 ); await go; G.hold = true; look( [ DX( 9 ), 1.18, 0.08 ] ); await stand( DX( 9 ) + 0.06, 1.18, 2.2 ); G.zoom = 1.12; await wait( 0.6 ); say( 'Unknown. Found on the beach at twenty to four this afternoon.', 4.2 ); await wait( 3.6 ); say( 'Everyone else in here goes up. She’s at 3.2.', 3.6 ); await wait( 2.4 ); clock( 645 );

	// your hand is on the latch when the ticking stops
	await act( 'Open drawer 9' ); look( [ DX( 9 ) + 0.2, 1.02, 0.1 ], 2 ); snd.play( 'latch_touch', { p: V3( DX( 9 ) + 0.33, 1.0, 0.1 ) } ); await tween( 0.3, k => W.setLatch( 9, 0.16 * k ) ); await wait( 0.3 ); const off = runOut( [ 0, 1, 2, 3 ], 0.80 ); say( '[the ticking stops]', 2.4 ); await off;
	if ( ! soft() ) { G.scare = 0.8; await wait( 1.1 ); G.torch = 0.12; snd.play( 'torch_off', { wet: 0.2 } ); await wait( 0.5 ); G.torch = 0; await wait( 2.1 ); say( '', 0 ); G.torch = 0.5; snd.play( 'torch_on', { wet: 0.2 } ); await wait( 0.4 ); G.torch = 1; await wait( 1.7 ); } else await wait( 1.6 );
	const n = W.drawers[ 9 ]; snd.play( soft() ? 'knock_far' : 'knock_near', { p: V3( DX( 9 ), 1.0, 0.15 ), g: soft() ? - 19 : 0, wet: soft() ? 0.4 : 0.7 } ); if ( ! soft() ) { snd.play( 'dread', { delay: 0.07, wet: 0 } ); snd.duck( 0.05, 6 ); } G.shake = 1; G.scare = 1; say( '[a knock, from inside]', 3 ); tween( 0.45, ( _, k ) => { const q = Math.sin( k * 30 ) * ( 1 - k ); n.pivot.position.z = 0.03 + 0.020 * Math.abs( q ); n.latch.rotation.z = - 0.18 - 0.10 * q; } ); G.puff = { t: 0.16, k: 0.7, p: V3( DX( 9 ), 1.38, 0.16 ), d: V3( 0, - 0.5, 0.6 ) }; await wait( 0.55 ); $( 'deck' ).hidden = true; $( 'black' ).style.opacity = 1; G.black = G.blackTo = 1; $( 'caption' ).classList.remove( 'on' ); await wait( 2.6 ); $( 'blackText' ).textContent = ''; A.finish(); G.blackTo = 1; await wait( 5 ); snd.play( 'knock_far', { p: V3( DX( 9 ), 1.0, - 3 ), g: soft() ? - 14 : - 8, wet: 1 } );

}
