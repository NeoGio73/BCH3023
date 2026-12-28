// Round three, 2 a.m.: drawer 4, and the reason you have been seeing somebody in the hallway.
// Everything frightening in rounds one and two gets its ordinary cause here, except the knocking.
// The gas is the engine of this round: the headache builds, the man in the hall comes back twice more,
// and both stop the moment the loading-bay door is open and you are standing in clean air.

import { Q, PRINT4, visible } from './chem9.js';
import { DX } from './world.js';

export async function round3( A ) {

	const { G, P, W, snd, V3, wait, tween, say, clock, route, walkTo, stand, unstand, act, choose, line, look, hold, note, ask, trace, windTimer, tube, lampAt, soft, lerp, TIMER, $ } = A, s = ( x, z ) => A.sOf( x, z );
	const OF = W.office, EX = W.exam, BAY = W.bay, HIM = W.who.hall, D = i => V3( DX( i ), 1.0, 0.1 ), D9 = V3( DX( 9 ), 1.05, 0.08 );
	const blackout = ( k, r = 5 ) => { G.blackTo = k; G.blackRate = r; }, rand = ( a, b ) => a + Math.random() * ( b - a );
	const jolt = ( scare, shake = 0 ) => { G.scare = Math.max( G.scare, scare ); G.shake = Math.max( G.shake, shake ); };
	// the headache. It comes in waves, and each wave is a little worse than the last
	let ache = 0; const head = ( k, t = 3.6 ) => { ache = k; return tween( t, ( _, q ) => { G.throb = k * Math.sin( q * Math.PI ); } ).then( () => { G.throb = 0; } ); };
	( async () => { while ( ! G.ended ) { await wait( rand( 16, 26 ) ); if ( G.ended || ache <= 0 ) continue; if ( ! G.asking ) await head( ache * rand( 0.5, 0.8 ), 3.0 ); } } )();

	// ---- things done more than once (the same hands as round two)
	const pull = async ( i, slow = 1 ) => { snd.play( 'latch_up', { p: V3( DX( i ) + 0.3, 1.0, 0.1 ) } ); snd.play( 'drawer_open', { p: V3( DX( i ), 1.0, 0.2 ), take: slow > 1 ? 2 : 1, delay: 0.10 } ); await tween( 0.24, k => W.setLatch( i, k ) ); await tween( slow, k => W.setDrawer( i, k, 0 ) ); };
	const roll = async ( i, slow = 1 ) => { snd.play( 'tray_out', { p: V3( DX( i ), 0.8, 0.9 ), take: slow > 1 ? 2 : 1 } ); await tween( 1.6 * slow, k => W.setDrawer( i, 1, k ) ); snd.play( 'tray_stop', { p: V3( DX( i ), 0.8, 1.2 ) } ); };
	const push = async i => { look( [ DX( i ), 0.95, 0.5 ] ); await unstand( 1.0 ); snd.play( 'tray_in', { p: V3( DX( i ), 0.8, 0.8 ) } ); await tween( 1.1, k => W.setDrawer( i, 1, 1 - k ) ); snd.play( 'tray_home', { p: V3( DX( i ), 0.9, 0.1 ) } ); await tween( 0.65, k => W.setDrawer( i, 1 - k, 0 ) ); snd.play( 'drawer_shut', { p: D( i ) } ); W.setLatch( i, 0 ); snd.play( 'latch_down', { p: V3( DX( i ) + 0.3, 1.0, 0.1 ), delay: 0.22 } ); await wait( 0.4 ); };
	const sample = i => { W.drawers[ i ].tray.vial.visible = false; snd.play( 'load', { p: V3( DX( i ) + 0.36, 0.84, 1.7 ), g: - 4 } ); };
	const run = async ( text, load = [] ) => { for ( const i of load ) { if ( EX.rack[ i ] ) EX.rack[ i ].visible = false; if ( EX.S[ i ] ) EX.S[ i ].visible = true; } snd.play( 'load', { p: EX.at, wet: 0.2 } ); await wait( 0.7 ); EX.show( text ); W.lamps.led.level = 1; snd.play( 'spin', { p: EX.at, wet: 0.2 } ); G.live = dt => { EX.wheel.rotation.y += dt * 0.55; }; };
	const print = async ( lines, len = 0.52 ) => { look( EX.slip, 2.4 ); G.live = null; W.lamps.led.level = 0; EX.typeset( lines ); EX.show( [ 'PRINTING' ] ); snd.play( 'print_slip', { p: EX.slip, wet: 0.2 } ); await tween( 2.6, ( _, k ) => EX.feed( len * k ) ); await wait( 0.4 ); await act( 'Tear it off' ); snd.play( 'tear', { p: EX.slip, wet: 0.2 } ); EX.feed( 0 ); EX.show( [ 'READY' ] ); await wait( 0.4 ); };
	const bell = ( p, { g = 0, wet = 0.4, every = 5.6 } = {} ) => { let on = true, now = null; ( async () => { while ( on && ! G.ended ) { now = snd.play( 'ring', { p, g, wet } ); await wait( every ); } } )(); return { stop() { on = false; now?.cut?.(); } }; };

	// small things, far off. The building is the same building it was at midnight
	const away = [
		() => { snd.play( 'groan', { pan: rand( - 0.8, 0.8 ), wet: 0.8 } ); }, () => { let t = 0; for ( let i = 0; i < 4; i ++ ) { snd.play( 'pipe', { p: V3( P.base.x + rand( - 3, 3 ), 2.6, P.base.z ), delay: t, rate: rand( 0.9, 1.1 ), wet: 0.9 } ); t += rand( 0.18, 0.7 ); } },
		() => { snd.play( 'drip', { p: V3( P.base.x + rand( - 2, 2 ), 0.1, P.base.z + rand( - 0.8, 0.8 ) ), wet: 1 } ); }, () => { snd.play( 'far_door', { p: V3( 8.6, 1.2, 5.2 ), wet: 1.1 } ); say( '[a door closes, a long way down the hall]', 3 ); } ];
	( async () => { let last = - 1; while ( ! G.ended ) { await wait( rand( 13, 24 ) ); if ( G.quiet || G.ended || ( G.hold && ! G.asking ) || G.act || G.pick ) continue; let i; do i = Math.random() * away.length | 0; while ( i === last ); last = i; away[ i ](); } } )();

	// ---------------------------------------------------------------- 2:00 a.m. You are at the timer, and you do not remember walking over

	G.quiet = true; clock( 840 ); W.prints.visible = true; W.page.title = 'Round 3 · 2 a.m.'; W.page.foot = 'blood to the analyzer before six   —R.'; W.page.list = [ [ 4, 'Reyes' ], [ 9, 'Unknown' ] ]; Object.assign( W.rows, { 4: '', 9: '3.2, twice' } ); W.log(); OF.board( { 4: '', 9: '3.2, twice' } );
	W.drawers[ 4 ].tray.vial.visible = true; EX.rack[ 4 ].visible = false; EX.rack[ 5 ].visible = true; for ( const i of [ 4, 5 ] ) EX.S[ i ].visible = false; for ( const o of [ OF, EX ] ) { o.handset.visible = o.cord.visible = true; } EX.feed( 0 ); EX.show( [ 'READY' ] ); OF.coat.visible = false; W.unroll( 1 ); W.roll.visible = false; W.gurney.position.set( 6.05, 0, 4.74 ); W.gurney.rotation.y = 0.17;
	W.setDrawer( 9, 0, 0 ); W.setDoor( 1 ); G.key = null; G.held = true; G.torch = 1; G.torchNow = 0; P.stand = { p: V3( 2.215, 0, 3.525 ) }; P.base.copy( P.stand.p ); P.yaw = 0.30; P.pitch = - 0.14;
	$( 'blackText' ).textContent = '2:00 a.m.'; await wait( 2.0 ); $( 'blackText' ).textContent = ''; look( TIMER ); G.snapEye = true; W.reach( true ); blackout( 0, 1.1 ); await wait( 1.4 );
	say( 'Still here. Still at the timer.', 3.2 ); await wait( 3.4 ); say( 'Fifty minutes, this time.', 2.8 ); jolt( 0.4 ); await wait( 3.0 );
	await act( 'Wind the timer' ); { const w = windTimer( 20 ); await wait( 1.3 ); const y = W.mine.position.y; await tween( 0.7, k => { W.mine.position.y = y - 0.62 * k; } ); W.reach( false ); G.torchNow = 1; await w; }
	clock( 842 ); await head( 0.75, 4.2 ); say( 'My head.', 2.0 ); await wait( 2.4 ); P.stand = null; G.hold = false; look( null );

	// ---- the night sheet
	look( [ 4.42, 1.44, 3.95 ] ); await walkTo( s( 4.40, 2.84 ), 'Read the night sheet' ); G.hold = true; look( [ 4.42, 1.44, 3.95 ], 2 ); await wait( 1.0 );
	await note( '2 a.m.', 'Four. Reyes, from the cabin on the lake road. The sheriff wants a blood gas before the doctor comes at six, so run it tonight. You know how to work the analyzer by now.   —R.', 'All right' );
	clock( 844 ); G.hold = false; look( null );

	// ---------------------------------------------------------------- drawer 4

	look( D( 4 ) ); await walkTo( s( 4.00, 2.86 ), 'Go to drawer 4' ); G.hold = true; look( D( 4 ) ); await wait( 0.6 ); await act( 'Open drawer 4' ); look( [ DX( 4 ), 0.95, 0.5 ] ); await pull( 4 ); await wait( 0.12 ); await roll( 4 );
	await stand( DX( 4 ) + 0.86, 1.62, 1.3 ); look( [ DX( 4 ), 0.88, 1.0 ], 1.8 ); await wait( 0.8 );
	say( 'Martin Reyes. Forty-four. They found him Thursday, in a cabin out on the lake road.', 4.6 ); await wait( 4.4 );
	G.zoom = 3.0; look( [ DX( 4 ) + 0.352, 0.845, 1.75 ], 1.8 ); await wait( 1.8 ); say( 'That’s the wrong colour.', 2.6 ); await wait( 2.6 );
	say( 'Four days in a cold room, and his blood is still bright red.', 4.4 ); await wait( 4.2 ); say( 'Everybody else in this wall went brown on the first night.', 4.0 ); await wait( 3.6 ); G.zoom = 1.25;
	await act( 'Take the blood tube' ); await wait( 0.4 ); sample( 4 ); await wait( 0.7 ); G.zoom = 1; look( [ DX( 4 ), 0.9, 0.9 ], 1.6 ); await wait( 0.5 ); await push( 4 ); clock( 848 ); G.hold = false; look( null );

	// ---------------------------------------------------------------- across the hall, and somebody is in it again

	route( [ [ 8.70, 2.72 ], [ 7.4, 2.68 ], [ 6.1, 2.74 ], [ 4.4, 2.78 ], [ 2.9, 2.80 ], [ 1.85, 2.82 ], [ 1.24, 3.24 ], [ 1.09, 3.95 ], [ 1.12, 4.55 ], [ 1.50, 5.06 ], [ 2.6, 5.30 ], [ 3.7, 5.42 ], [ 4.35, 5.66 ], [ 4.62, 6.10 ], [ 4.66, 6.75 ], [ 4.72, 7.5 ], [ 4.76, 8.06 ] ] );
	HIM.visible = ! soft(); HIM.position.set( 8.5, 0, 5.2 ); HIM.rotation.y = Math.PI / 2; G.quiet = false; G.pace = 0.95;
	const out = walkTo( s( 1.50, 5.06 ), 'Back to the hall' ); await A.until( () => P.base.z > 4.4 ); G.hold = true; look( [ 8.5, 1.34, 5.2 ], 1.5 ); await wait( 1.2 );
	if ( ! soft() ) { snd.play( 'dread', { g: - 5, wet: 0 } ); jolt( 0.8 ); } G.zoom = 1.3; await wait( 1.5 ); say( 'He’s back.', 2.2 ); await wait( 2.2 ); say( 'Same coat. Same place.', 2.6 ); await wait( 2.6 ); G.zoom = 1; G.hold = false;
	G.pace = 0.6; await out; G.hold = true; look( [ 8.5, 1.34, 5.2 ], 1.4 ); await wait( 1.0 ); await act( 'Walk at him' ); G.hold = false;
	{ const walk = walkTo( s( 3.7, 5.42 ), 'Walk down the hall' ); look( [ 8.5, 1.34, 5.2 ] ); await A.until( () => P.base.x > 2.4 );
		if ( ! soft() ) { snd.play( 'steps_stop', { p: V3( 5.4, 3.3, 5.2 ), wet: 0.35, g: - 4 } ); G.torch = 0.1; await wait( 0.25 ); G.torch = 1; HIM.visible = false; jolt( 0.9, 0.3 ); } else HIM.visible = false;
		await wait( 1.2 ); G.hold = true; look( [ 8.9, 1.3, 5.2 ], 2 ); await wait( 1.6 ); say( 'Nothing. Nobody. Twenty metres of empty hallway.', 4.2 ); await wait( 4.0 );
		await head( 0.95, 4.4 ); say( 'And my head is splitting.', 2.8 ); await wait( 2.6 ); G.hold = false; await walk; }
	clock( 851 );

	// ---------------------------------------------------------------- the exam room

	look( [ 4.70, 1.25, 6.25 ] ); await walkTo( s( 4.62, 6.10 ), 'Go to the exam room' ); G.hold = true; await act( 'Go in' ); snd.play( 'door_wood', { p: V3( 4.7, 1.1, 6.25 ), wet: 0.4 } ); await tween( 1.3, k => W.setExam( k ) ); look( EX.at ); G.hold = false;
	await walkTo( s( 4.76, 8.06 ), 'Go to the bench' ); await act( 'Turn on the lamp' ); G.hold = true; snd.play( 'lamp_click', { p: V3( 5.4, 1.5, 9.0 ), wet: 0.2 } ); W.lamps.bench.level = 1; G.key = 'exam'; await wait( 0.8 ); clock( 853 );

	// ---- the scan. The control is already in the machine, and his goes in beside it
	look( [ 5.2, 1.14, 9.08 ] ); snd.play( 'rack', { p: V3( 5.60, 0.95, 8.99 ), wet: 0.15 } ); EX.rack[ 4 ].visible = true; await wait( 0.6 ); say( 'Two tubes. His, and the oxygenated control that stays with the machine.', 4.2 ); await wait( 4.0 );
	await act( 'Load them both' ); await run( [ 'DRAWER 4', 'VISIBLE SCAN', 'RUNNING' ], [ 4, 5 ] ); await wait( 1.0 );
	await trace( 'REYES, M.   DRAWER 4', 'Visible spectrophotometer', visible( { sample: 'co', control: 'o2', mark: [ 539, 568 ] } ) );
	await wait( 1.2 ); hold( [ 5.1, 1.16, 9.05 ], 0.55 ); await ask( Q.bands ); $( 'meter' ).hidden = true; clock( 856 );
	look( EX.at ); await wait( 0.6 ); say( 'Carbon monoxide. In a cabin, in January, with the stove going.', 4.4 ); await wait( 4.2 );

	// ---- the dithionite
	say( 'There’s a way to be sure.', 2.6 ); await wait( 2.4 ); await act( 'Add the dithionite', 'A spoonful in each tube' ); snd.play( 'dith', { p: V3( 5.0, 0.98, 9.05 ), wet: 0.18 } ); await wait( 1.4 ); await run( [ 'REDUCED', 'VISIBLE SCAN', 'RUNNING' ] ); await wait( 0.9 );
	await trace( 'REDUCED WITH DITHIONITE', 'Visible spectrophotometer', visible( { sample: 'co', control: 'hb', mark: [ 539, 568 ] } ) );
	await wait( 1.0 ); say( 'The control fell in on itself. His didn’t move a nanometre.', 4.2 ); await wait( 4.0 ); hold( [ 5.1, 1.16, 9.05 ], 0.55 ); await ask( Q.reduce ); $( 'meter' ).hidden = true; clock( 859 );

	// ---- the printout, and the arithmetic
	await print( PRINT4[ 4 ] ); hold( A.W.exam.card.toArray(), 0.40, 0.30 ); await ask( Q.half ); clock( 862 );
	look( EX.at ); await wait( 0.8 ); say( 'Half your blood, from a flue that doesn’t draw.', 3.6 ); await wait( 3.4 );
	hold( [ 4.98, 1.16, 9.0 ], 0.55 ); await ask( Q.curve ); clock( 865 ); W.rows[ 4 ] = 'CO. 539 / 568 nm'; W.log(); OF.board( { 4: 'CO' } );
	look( EX.at ); await wait( 0.7 ); await act( 'Turn off the lamp' ); snd.play( 'lamp_click', { p: V3( 5.4, 1.5, 9.0 ), wet: 0.2 } ); W.lamps.bench.level = 0; G.key = null; await wait( 0.6 );

	// ---------------------------------------------------------------- the hallway, and the office door

	route( [ [ 4.76, 8.06 ], [ 4.72, 7.5 ], [ 4.66, 6.75 ], [ 4.60, 6.10 ], [ 4.30, 5.66 ], [ 3.6, 5.42 ], [ 2.6, 5.30 ], [ 1.6, 5.12 ], [ 0.2, 5.22 ], [ - 2.0, 5.24 ], [ - 4.4, 5.26 ], [ - 5.9, 5.30 ], [ - 6.60, 5.60 ], [ - 6.90, 6.30 ], [ - 6.98, 7.10 ], [ - 6.90, 7.68 ] ] );
	G.hold = false; look( null ); G.pace = 0.9; await walkTo( s( - 5.9, 5.30 ), 'Down the hall' ); G.hold = true;
	await head( 1.15, 4.6 ); look( [ - 7.3, 1.4, 6.2 ], 1.3 ); await wait( 1.6 ); say( 'The office is warm. It has been warm all night.', 3.6 ); await wait( 3.4 );
	say( 'It has been warm since five, and I have had this head since eleven.', 4.6 ); await wait( 4.4 ); G.hold = false; look( null );
	await walkTo( s( - 6.90, 7.68 ), 'Go back into the office' ); G.hold = true; G.key = 'office'; snd.play( 'torch_off', { wet: 0.2 } ); G.torch = 0; await wait( 1.0 ); // his own lamp lights it: the flashlight would only wash it out
	G.zoom = 1.3; look( OF.heater, 1.2 ); await wait( 2.0 ); say( 'The heater.', 2.0 ); await wait( 2.2 );
	G.zoom = 1.55; look( [ - 5.22, 1.30, 8.13 ], 1.1 ); await wait( 1.8 ); say( 'The flue is out of the wall by an inch.', 3.4 ); jolt( 0.6 ); await wait( 3.4 );
	look( [ - 5.22, 1.95, 8.13 ], 1.1 ); await wait( 1.5 ); say( 'And that’s soot. On the plaster. Above the pipe.', 3.8 ); await wait( 3.6 ); G.zoom = 1;
	hold( [ - 5.24, 1.40, 8.10 ], 0.45 ); await ask( Q.me ); clock( 869 ); G.key = null; G.torch = 1; snd.play( 'torch_on', { wet: 0.2 } ); await head( 1.3, 3.2 ); jolt( 0.9, 0.25 );

	// ---------------------------------------------------------------- out

	say( 'The hall doors are chained at ten. The bay door isn’t.', 4.0 ); await wait( 3.8 ); G.hold = false; look( null );
	route( [ [ - 6.90, 7.68 ], [ - 6.98, 7.10 ], [ - 6.90, 6.30 ], [ - 6.60, 5.60 ], [ - 5.9, 5.30 ], [ - 4.4, 5.26 ], [ - 2.0, 5.24 ], [ 0.25, 5.20 ], [ 0.90, 5.02 ], [ 1.09, 3.95 ], [ 1.24, 3.24 ], [ 2.9, 2.80 ], [ 4.4, 2.78 ], [ 6.4, 2.70 ], [ 8.2, 2.50 ], [ 9.0, 2.30 ], [ 9.9, 2.20 ], [ 11.2, 2.20 ], [ 12.6, 2.20 ], [ 14.3, 2.20 ], [ 15.1, 2.20 ] ] );
	G.pace = 1.05; const go = walkTo( s( 9.0, 2.30 ), 'Get to the loading bay' );
	await A.until( () => P.base.x > - 1 ); if ( ! soft() ) { HIM.visible = true; HIM.position.set( - 6.6, 0, 5.24 ); HIM.rotation.y = - Math.PI / 2; snd.play( 'steps_above', { p: V3( - 4, 2.9, 5.2 ), wet: 0.4, g: - 3 } ); say( '[footsteps, behind you]', 2.8 ); jolt( 0.7 ); }
	await A.until( () => P.base.z < 4.0 ); HIM.visible = false; if ( ! soft() ) { snd.play( 'dread', { g: - 7, wet: 0 } ); }
	await A.until( () => P.base.x > 7.4 ); await head( 1.5, 5.0 ); G.weak = true;
	await go; G.hold = true; look( [ 9.36, 1.10, 2.2 ], 1.6 ); await wait( 1.0 ); say( 'Lean on it.', 2.0 ); await wait( 1.8 );

	await act( 'Open the loading bay' ); W.lamps.bay.level = 1; snd.play( 'latch_bay', { p: V3( 9.38, 1.05, 2.2 ), wet: 0.3 } ); await wait( 0.5 );
	snd.play( 'bay_door', { p: V3( 9.5, 1.1, 2.4 ), wet: 0.35 } ); snd.play( 'bay_lamp', { p: V3( 9.88, 2.6, 2.2 ), wet: 0.4, delay: 0.9 } );
	look( [ 12.0, 1.3, 2.2 ], 1.1 ); await tween( 2.4, k => W.setFar( k ) ); G.room = 0; await wait( 0.6 );
	say( '[cold air, and fog on the concrete]', 3.2 ); await wait( 2.0 ); G.hold = false; look( null );
	const outside = walkTo( s( 11.2, 2.20 ), 'Go out' );
	await A.until( () => P.base.x > 9.9 ); snd.play( 'torch_off', { wet: 0.2 } ); G.torch = 0; say( '[you don’t need the flashlight out here]', 2.6 );
	await outside; G.hold = true; await wait( 0.8 ); look( [ 15.6, 0.6, 2.2 ], 1.2 ); await wait( 1.2 );
	say( 'Breathe.', 1.8 ); await wait( 2.6 ); G.hold = false;

	await walkTo( s( 14.3, 2.20 ), 'Walk to the edge' ); G.hold = true; look( [ 17.5, 1.0, 2.0 ], 1.4 ); await wait( 1.8 );
	tween( 6.0, ( _, k ) => { ache = 1.5 * ( 1 - k ); G.throb = 1.2 * ( 1 - k ) * Math.max( 0, Math.sin( k * 9 ) ); } ).then( () => { G.throb = 0; ache = 0; } );
	say( 'Four minutes out here and it is already going.', 3.8 ); await wait( 3.8 ); clock( 874 );
	say( 'Nobody in the fog. Nobody upstairs. There is no upstairs.', 4.4 ); await wait( 4.2 ); G.weak = false;
	snd.play( 'yard_car', { p: V3( 26, 0.6, - 6 ), wet: 0.8, g: - 4 } ); look( [ 24, 1.0, - 5 ], 1.1 ); await wait( 3.0 ); say( 'Somebody on the county road, going home.', 3.2 ); await wait( 2.6 ); look( null ); G.hold = false;

	// ---- the telephone on the bay wall
	look( BAY.phone, 1.2 ); await walkTo( s( 11.2, 2.20 ), 'Back to the phone' ); G.hold = true; await stand( 10.1, 3.1, 1.4 ); look( BAY.phone, 1.8 ); await wait( 1.0 );
	await act( 'Pick up the phone' ); BAY.handset.visible = BAY.cord.visible = false; snd.play( 'handset_up', { p: BAY.phone, wet: 0.25 } ); await wait( 0.8 ); snd.call( true ); await wait( 1.0 );
	if ( await choose( 'Report a gas leak', 'Ask for the sheriff' ) ) say( '“County, this is the morgue on Front Street. Can you raise a deputy?”', 4.4 ); else say( '“County, this is the morgue on Front Street. I need the gas company and I need them tonight.”', 5.2 );
	await wait( 4.6 ); say( '“There’s a cracked flue on a gas heater in the office. I’ve been in it since eleven.”', 5.0 ); await wait( 5.0 );
	say( '“No. I’m outside. I’ll stay outside.”', 3.2 ); await wait( 3.4 ); snd.call( false ); snd.play( 'handset_down', { p: BAY.phone, wet: 0.25 } ); await wait( 0.4 ); BAY.handset.visible = BAY.cord.visible = true; clock( 880 );
	await unstand( 1.2 ); G.hold = true; look( [ 9.5, 1.3, 2.2 ], 1.5 ); await wait( 1.6 );

	// ---- and the one thing that is still not explained
	say( 'All of it. The footsteps, the man in the coat, the hour I lost.', 4.6 ); await wait( 4.4 );
	say( 'Hemoglobin. Four days ago it was Reyes, and tonight it was me.', 4.6 ); await wait( 4.4 );
	G.quiet = true; await wait( 1.2 ); clock( 886 );
	const b = bell( OF.phone, { g: 10, wet: 1.2, every: 5.6 } ); say( '[the office phone, back inside]', 3.0 ); await wait( 4.6 ); say( 'Her brother. He said he’d call back.', 3.4 ); await wait( 3.4 ); b.stop();
	await wait( 1.0 ); look( [ 9.44, 1.05, 2.2 ], 2 ); G.zoom = 1.3; await wait( 1.6 );
	if ( ! soft() ) { snd.play( 'knock_near', { p: D9, g: - 9, wet: 1.2 } ); snd.play( 'dread', { delay: 0.06, g: - 5, wet: 0 } ); snd.duck( 0.15, 3 ); jolt( 1, 0.5 ); } else snd.play( 'knock_far', { p: D9, g: - 12, wet: 1.1 } );
	say( '[from the cold room, one knock]', 3.0 ); await wait( 3.6 ); G.zoom = 1;
	say( 'The gas was in me. It was never in that drawer.', 4.2 ); await wait( 4.2 ); clock( 891 );
	$( 'deck' ).hidden = true; G.black = G.blackTo = 1; $( 'black' ).style.opacity = 1; $( 'caption' ).classList.remove( 'on' ); await wait( 1.6 ); A.finish();

}
