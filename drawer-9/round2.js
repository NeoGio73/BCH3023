// Round two, midnight: three samples, two phone calls, and a first look into drawer 9.
// The rule holds: everything frightening has an ordinary cause. The coat, the footprints and the printer explain themselves here.
// The footsteps, the person in the hall, the wet door and the missing minutes have to wait for round three.

import { K, Q, PRINT, spectrum } from './chem9.js';
import { DX } from './world.js';

export async function round2( A ) {

	const { G, P, W, snd, V3, wait, tween, say, clock, route, HALL_IN, walkTo, stand, unstand, act, choose, line, look, hold, note, ask, meter, sniff, windTimer, tube, soft, lerp, TIMER, $ } = A, s = ( x, z ) => A.sOf( x, z );
	const OF = W.office, EX = W.exam, HIM = W.who.hall, ME = W.who.cold, D = i => V3( DX( i ), 1.0, 0.1 ), D9 = V3( DX( 9 ), 1.05, 0.08 ), LAMP = [ 1.35, 3.65, 5.95, 8.25 ], blackout = ( k, r = 5 ) => { G.blackTo = k; G.blackRate = r; }, rand = ( a, b ) => a + Math.random() * ( b - a );
	const throb = ( k, t = 3.4 ) => tween( t, ( _, q ) => { G.throb = k * Math.sin( q * Math.PI ); } ).then( () => { G.throb = 0; } ), jolt = ( scare, shake = 0 ) => { G.scare = Math.max( G.scare, scare ); G.shake = Math.max( G.shake, shake ); };

	// ---- things done more than once
	const pull = async ( i, slow = 1 ) => { snd.play( 'latch_up', { p: V3( DX( i ) + 0.3, 1.0, 0.1 ) } ); snd.play( 'drawer_open', { p: V3( DX( i ), 1.0, 0.2 ), take: slow > 1 ? 2 : 1, delay: 0.10 } ); await tween( 0.24, k => W.setLatch( i, k ) ); await tween( slow, k => W.setDrawer( i, k, 0 ) ); };
	const roll = async ( i, slow = 1 ) => { snd.play( 'tray_out', { p: V3( DX( i ), 0.8, 0.9 ), take: slow > 1 ? 2 : 1 } ); await tween( 1.6 * slow, k => W.setDrawer( i, 1, k ) ); snd.play( 'tray_stop', { p: V3( DX( i ), 0.8, 1.2 ) } ); };
	const push = async i => { look( [ DX( i ), 0.95, 0.5 ] ); await unstand( 1.0 ); snd.play( 'tray_in', { p: V3( DX( i ), 0.8, 0.8 ) } ); await tween( 1.1, k => W.setDrawer( i, 1, 1 - k ) ); snd.play( 'tray_home', { p: V3( DX( i ), 0.9, 0.1 ) } ); await tween( 0.65, k => W.setDrawer( i, 1 - k, 0 ) ); snd.play( 'drawer_shut', { p: D( i ) } ); W.setLatch( i, 0 ); snd.play( 'latch_down', { p: V3( DX( i ) + 0.3, 1.0, 0.1 ), delay: 0.22 } ); await wait( 0.4 ); };
	const visit = async ( i, x, z ) => { await walkTo( s( x, z ), `Go to drawer ${ i }` ); look( D( i ) ); await wait( 0.5 ); await act( `Open drawer ${ i }` ); G.hold = true; look( [ DX( i ), 0.95, 0.5 ] ); await pull( i ); await wait( 0.12 ); await roll( i ); await stand( DX( i ) + 0.86, 1.62, 1.3 ); look( [ DX( i ), 0.88, 1.0 ] ); await wait( 0.5 ); };
	const sample = i => { W.drawers[ i ].tray.vial.visible = false; snd.play( 'load', { p: V3( DX( i ) + 0.36, 0.84, 1.7 ), g: - 4 } ); };
	// a bell, until somebody picks it up
	const bell = ( p, { g = 0, wet = 0.4, every = 5.6, lamp = false } = {} ) => { let on = true, now = null; ( async () => { while ( on && ! G.ended ) { now = snd.play( 'ring', { p, g, wet } ); if ( lamp ) G.ring = { t0: G.t, every: 99, on: 1.9 }; await wait( every ); } } )(); return { stop() { on = false; now?.cut?.(); G.ring = null; } }; };
	const pickUp = async ( o, b ) => { b.stop(); o.handset.visible = o.cord.visible = false; snd.play( 'handset_up', { p: o.phone, wet: 0.15 } ); await wait( 0.7 ); snd.call( true ); await wait( 0.7 ); }, hangUp = async o => { snd.call( false ); snd.play( 'handset_down', { p: o.phone, wet: 0.2 } ); await wait( 0.25 ); o.handset.visible = o.cord.visible = true; await wait( 0.7 ); };
	const run = async ( i, text ) => { if ( EX.rack[ i ] ) EX.rack[ i ].visible = false; EX.S[ i ].visible = true; snd.play( 'load', { p: EX.at, wet: 0.2 } ); await wait( 0.7 ); EX.show( text ); W.lamps.led.level = 1; snd.play( 'spin', { p: EX.at, wet: 0.2 } ); G.live = dt => { EX.wheel.rotation.y += dt * 0.55; }; };
	const print = async ( i, len = 0.36 ) => { look( EX.slip, 2.4 ); G.live = null; W.lamps.led.level = 0; EX.typeset( PRINT[ i ] ); EX.show( [ 'PRINTING' ] ); snd.play( 'print_slip', { p: EX.slip, wet: 0.2 } ); await tween( 2.4, ( _, k ) => EX.feed( len * k ) ); await wait( 0.4 ); await act( 'Tear it off' ); snd.play( 'tear', { p: EX.slip, wet: 0.2 } ); EX.feed( 0 ); EX.show( [ 'READY' ] ); await wait( 0.4 ); };
	const ahead = ( x, y, z ) => [ x, y, z ];

	// small things, far off, at random
	const away = [
		() => { snd.play( 'far_door', { p: V3( 8.6, 1.2, 5.2 ), wet: 1.1 } ); say( '[a door closes, a long way down the hall]', 3 ); }, () => { snd.play( 'groan', { pan: rand( - 0.8, 0.8 ), wet: 0.8 } ); }, () => { let t = 0; for ( let i = 0; i < 4; i ++ ) { snd.play( 'pipe', { p: V3( P.base.x + rand( - 3, 3 ), 2.6, P.base.z ), delay: t, rate: rand( 0.9, 1.1 ), wet: 0.9 } ); t += rand( 0.18, 0.7 ); } },
		() => { snd.play( 'drip', { p: V3( P.base.x + rand( - 2, 2 ), 0.1, P.base.z + rand( - 0.8, 0.8 ) ), wet: 1 } ); }, () => { if ( P.base.z < 4 && ! soft() ) { snd.play( 'passing', { p: V3( 1.05, 1.2, 4.8 ), wet: 0.5 } ); tween( 1.1, ( _, k ) => { W.passing = 0.9 * Math.sin( k * Math.PI ) ** 2; } ).then( () => { W.passing = 0; } ); } } ];
	( async () => { let last = - 1; while ( ! G.ended ) { await wait( rand( 12, 22 ) ); if ( G.quiet || G.ended || ( G.hold && ! G.asking ) || G.act || G.pick ) continue; let i; do i = Math.random() * away.length | 0; while ( i === last ); last = i; if ( G.asking && i < 1 ) { const t = $( 'caption' ).textContent; away[ i ](); if ( ! A.wide() ) $( 'caption' ).textContent = t; } else away[ i ](); } } )();

	// ---------------------------------------------------------------- 12:00. The office, and a telephone

	G.quiet = true; clock( 720 ); W.prints.visible = true; W.page.title = 'Round 2 · midnight'; W.page.foot = 'look at 9 again   —R.'; W.page.list = [ [ 6, 'Hale' ], [ 7, 'Voss' ], [ 8, 'Okafor' ], [ 9, 'Unknown' ] ]; Object.assign( W.rows, { 6: '', 7: '', 8: '', 9: '3.2 mmol/L ?' } ); W.log(); OF.board( { 6: '', 7: '', 8: '', 9: '3.2 ?' } );
	for ( const i of [ 6, 7, 8, 9 ] ) W.drawers[ i ].tray.vial.visible = true; for ( const o of [ OF, EX ] ) o.handset.visible = o.cord.visible = true; for ( const i of [ 6, 7, 8 ] ) EX.rack[ i ].visible = false; EX.S[ 7 ].visible = EX.S[ 8 ].visible = false; EX.feed( 0 ); EX.show( [ 'READY' ] ); OF.torch.visible = OF.coat.visible = true; W.gurney.position.set( 3.25, 0, 4.62 ); W.gurney.rotation.y = 0.05;
	G.key = G.keyed = 'office'; G.keyK = 1; G.held = false; P.stand = { p: V3( - 7.0, 0, 8.02 ) }; P.base.copy( P.stand.p ); P.off.y = - 0.40; P.yaw = 2.66; P.pitch = - 0.36; G.hold = true; look( [ - 7.40, 0.90, 8.90 ] );
	$( 'blackText' ).textContent = '12:00 a.m.'; await wait( 1.7 ); let b = bell( OF.phone, { wet: 0.3 } ); await wait( 1.6 ); $( 'blackText' ).textContent = ''; blackout( 0, 1.3 ); say( '[the phone rings]', 3 ); await wait( 3.2 );
	await act( 'Answer the phone' ); await pickUp( OF, b ); look( [ - 7.12, 1.16, 9.2 ], 0.9 );
	await line( 'b1', 'Hi. Sorry, I know how late it is.' ); await line( 'b2', 'I’m looking for my sister. She swims. Every day, even in January.' ); await line( 'b3', 'She went in at noon, and she hasn’t come home.' ); await wait( 0.5 );
	look( [ - 7.44, 1.48, 9.27 ], 0.7 ); await line( 'b4', 'The sheriff said to try you. Has anybody brought in a woman? She’s twenty-six. Dark hair.' ); G.zoom = 1.25; await wait( 0.7 );
	if ( await choose( 'I can’t say, over the phone', 'What’s her name?' ) ) await line( 'b5b', 'Nora. Nora Quinn.' ); else await line( 'b5a', 'Right. No, I… okay. Her name’s Nora.' );
	await wait( 0.6 ); await line( 'b6', 'If she’s there, would you put a blanket on her? She hates the cold.' ); await wait( 1.0 ); G.zoom = 1; look( [ - 7.40, 0.90, 8.90 ], 1.2 ); await line( 'b7', 'Sorry. Thanks. I’ll call back.' ); await hangUp( OF );
	look( [ - 7.44, 1.48, 9.27 ], 1.4 ); say( 'Nine doesn’t have a name on it.', 3.4 ); await wait( 3.6 );
	look( OF.heater, 1.3 ); await wait( 0.8 ); say( 'At a quarter to eleven, something knocked on the inside of that drawer. I came back here and sat by the heater for an hour.', 6.4 ); await wait( 6.2 ); throb( 1, 4 ); say( 'My head’s been pounding ever since.', 3.2 ); await wait( 3.4 );
	look( [ - 7.10, 0.77, 8.79 ], 2 ); await wait( 0.9 ); await note( 'Midnight', 'Six, seven, eight. The samples are already in their clips. Pick them up and take them across to the exam room. The analyzer is slow, and it prints when it feels like it. Then look at nine again.   —R.', 'Get up' );
	snd.play( 'chair', { p: V3( - 7, 0.4, 7.9 ), wet: 0.2 } ); await tween( 1.1, k => { P.off.y = - 0.40 * ( 1 - k ); } ); look( [ - 6.85, 0.78, 8.62 ] ); await wait( 0.3 ); await act( 'Take the flashlight' ); OF.torch.visible = false; snd.play( 'latch_touch', { p: V3( - 6.9, 0.8, 8.6 ), g: - 5, wet: 0.1 } ); clock( 725 );
	P.stand = null; G.hold = false; look( [ - 6.10, 1.32, 6.45 ] ); await walkTo( s( - 6.96, 7.55 ), 'Get your coat' ); await act( 'Put on your coat', 'It’s four degrees in there' ); OF.coat.visible = false; snd.play( 'coat', { wet: 0.1 } ); await wait( 0.9 ); look( null );

	// ---- the hall. Somebody is standing at the far end of it, if you happen to look
	HIM.visible = true; HIM.position.set( 8.95, 0, 5.2 ); HIM.rotation.y = Math.PI / 2; G.pace = 0.8; const hall = walkTo( s( 0.90, 5.02 ), 'Walk to the cold room' ); await A.until( () => P.base.z < 6.75 ); G.key = null; G.held = true; snd.play( 'torch_on', { wet: 0.2 } );
	await A.until( () => P.base.x > - 4.6 ); if ( soft() ) HIM.visible = false; else { snd.play( 'hall_lamp', { p: V3( 1.0, 2.45, 5.2 ) } ); tube( 6 ).level = 0; say( '[a light goes out, and comes back]', 3 ); await wait( 0.9 ); HIM.visible = false; tube( 6 ).level = 1; snd.play( 'tube_on', { p: V3( 1.0, 2.45, 5.2 ) } ); }
	await A.until( () => P.base.x > - 2.6 ); snd.play( 'steps_above', { p: V3( - 0.6, 3.4, 5.2 ), wet: 0.4 } ); say( '[footsteps, overhead]', 3 ); jolt( 0.25 ); await wait( 3.6 ); say( 'Somebody’s working late upstairs.', 3.4 ); await wait( 2.6 ); await hall; G.hold = true; G.pace = 0.9;
	look( [ 1.0, 2.5, 4.7 ], 1.4 ); await wait( 1.7 ); say( 'This building doesn’t have an upstairs.', 4 ); jolt( 0.5 ); await wait( 3.8 ); G.quiet = false; G.hold = false; clock( 729 );

	// ---------------------------------------------------------------- the cold room

	look( [ 1.03, 1.34, 4.13 ] ); await act( 'Open the cold room' ); G.hold = true; snd.play( 'coldroom_open', { p: V3( 1.15, 1.1, 4.25 ), wet: 0.3 } ); await tween( 0.4, k => { W.lever.rotation.z = 0.7 * k; } ); look( [ 1.6, 1.02, 0.1 ], 1.4 ); await tween( 2.0, k => { W.setDoor( k ); W.lever.rotation.z = 0.7 * ( 1 - k ); } ); await wait( 0.3 ); G.hold = false; look( null );
	await walkTo( s( 1.22, 3.2 ), 'Go in' ); look( TIMER ); await walkTo( s( 2.0, 2.82 ), 'Find the light timer' ); await act( 'Wind the timer' ); G.hold = true; look( TIMER ); await wait( 0.4 ); const lights = windTimer( 30 ); await wait( 1.3 ); look( [ 5.2, 0.4, 2.6 ], 2 ); await lights; clock( 731 ); await wait( 0.5 );
	look( [ 3.6, 0, 2.84 ], 1.6 ); await wait( 0.9 ); say( 'The floor’s wet.', 2.6 ); await wait( 2.6 ); G.zoom = 1.45; look( [ 4.3, 0, 2.80 ], 1.0 ); say( 'Footprints. They start at the far end, and they go out the door.', 4.6 ); jolt( 0.35 ); await wait( 4.4 ); G.zoom = 1; say( 'Nobody’s been in here but me.', 3.4 ); await wait( 2.8 ); G.hold = false; look( null );

	// ---- drawer 6
	await visit( 6, 5.75, 2.75 ); say( 'Good morning, Mr. Hale. It’s only just morning.', 3.6 ); await wait( 3.4 ); say( 'They found him in the marsh on Tuesday. He’d been out there since September.', 4.4 ); await wait( 3.8 );
	hold( [ DX( 6 ), 0.92, 0.7 ], 0.55 ); await ask( Q.soap ); clock( 734 ); await act( 'Test the swab', 'It’s in the clip on the rail' ); look( [ DX( 6 ) + 0.36, 0.84, 1.70 ], 3.4 ); await wait( 0.4 ); sample( 6 ); await wait( 0.4 ); await sniff( 'HALE, T.   DRAWER 6', spectrum() ); await wait( 1.6 ); hold( [ DX( 6 ), 0.92, 0.7 ], 0.55 ); await ask( Q.air ); W.rows[ 6 ] = 'months. cadaverine'; W.log(); OF.board( { 6: 'months' } );
	await push( 6 ); clock( 739 ); G.hold = false; look( null );

	// ---- drawer 7
	await visit( 7, 6.70, 2.66 ); say( 'Edith Voss. Her name was sewn into her coat. That’s all anybody knew.', 4.4 ); await wait( 4.0 ); await act( 'Take the jar', 'One tooth. It goes to the exam room' ); look( [ DX( 7 ) + 0.36, 0.84, 1.70 ], 3.4 ); await wait( 0.4 ); sample( 7 ); await wait( 0.6 );
	snd.play( 'far_wheel', { p: V3( 4.8, 0.2, 4.8 ), g: 2, wet: 0.9 } ); say( '[a wheel squeaks in the hall]', 3 ); jolt( 0.3 ); W.gurney.position.set( 6.05, 0, 4.74 ); W.gurney.rotation.y = 0.17; await wait( 1.4 ); await push( 7 ); clock( 742 ); G.hold = false; look( null );

	// ---- drawer 8, next door to nine
	G.quiet = true; await visit( 8, 7.62, 2.50 ); say( 'Daniel Okafor. Somebody found him beside the road, a day ago.', 4 ); await wait( 3.6 ); await act( 'Take the blood tube' ); look( [ DX( 8 ) + 0.36, 0.84, 1.70 ], 3 ); await wait( 0.5 ); sample( 8 ); await wait( 1.5 );
	if ( ! soft() ) { say( '', 0 ); snd.play( 'knock_near', { p: V3( DX( 9 ), 1.0, 0.15 ), g: - 2, wet: 0.7 } ); snd.play( 'dread', { delay: 0.06, g: - 3, wet: 0 } ); snd.duck( 0.1, 3 ); jolt( 1, 0.7 ); say( '[one knock, right beside you]', 3 ); const n = W.drawers[ 9 ]; tween( 0.4, ( _, k ) => { const q = Math.sin( k * 28 ) * ( 1 - k ); n.pivot.position.z = 0.03 + 0.010 * Math.abs( q ); n.latch.rotation.z = - 0.10 * q; } ); await wait( 0.4 ); look( D9, 6 ); G.zoom = 1.3; await wait( 4.4 ); G.zoom = 1; }
	else { snd.play( 'knock_far', { p: D9, g: - 9, wet: 0.7 } ); say( '[one knock, from drawer 9]', 3 ); look( D9, 2 ); await wait( 3.4 ); }
	say( 'Pipes.', 2 ); await wait( 2.6 ); await push( 8 ); say( 'That’s all three. The exam room’s across the hall.', 3.6 ); clock( 744 );

	// ---------------------------------------------------------------- across the hall

	route( [ [ 7.62, 2.50 ], [ 6.4, 2.70 ], [ 4.4, 2.78 ], [ 2.9, 2.80 ], [ 1.85, 2.82 ], [ 1.24, 3.24 ], [ 1.09, 3.95 ], [ 1.12, 4.55 ], [ 1.50, 5.06 ], [ 2.6, 5.30 ], [ 3.7, 5.42 ], [ 4.35, 5.66 ], [ 4.62, 6.10 ], [ 4.66, 6.75 ], [ 4.72, 7.5 ], [ 4.76, 8.06 ] ] );
	HIM.position.set( 8.5, 0, 5.2 ); HIM.visible = true; G.hold = false; look( null ); G.pace = 1; await walkTo( s( 1.50, 5.06 ), 'Back to the hall' ); G.hold = true; look( [ 8.5, 1.34, 5.2 ], 1.5 ); await wait( 1.3 ); if ( ! soft() ) { snd.play( 'dread', { g: - 6, wet: 0 } ); jolt( 0.7 ); } G.zoom = 1.35; await wait( 1.6 ); say( 'There’s somebody down there.', 2.8 ); await wait( 2.6 ); say( 'That’s one of our coats.', 2.8 ); await wait( 1.6 ); await act( 'Call out' ); say( '“Ray? You still here?”', 3 ); await wait( 4.2 ); say( '', 0 ); await wait( 0.8 ); G.zoom = 1; G.hold = false;
	G.pace = 0.55; const go = walkTo( s( 4.36, 5.68 ), 'Walk to the exam room' ); look( [ 8.5, 1.34, 5.2 ] ); await A.until( () => P.base.x > 2.9 );
	if ( ! soft() ) { G.torch = 0.15; snd.play( 'torch_off', { wet: 0.2 } ); await wait( 0.22 ); G.torch = 0; tube( 6 ).level = 0; await wait( 1.0 ); HIM.visible = false; G.torch = 1; tube( 6 ).level = 1; snd.play( 'torch_on', { wet: 0.2 } ); jolt( 0.8 ); await wait( 1.5 ); } else { look( [ 6.0, 0.9, 4.74 ] ); await wait( 1.2 ); HIM.visible = false; }
	say( 'Nobody.', 2.2 ); await go; G.pace = 0.9; G.hold = true; look( [ 5.9, 0.85, 4.74 ] ); await wait( 1.0 ); say( 'The gurney’s moved. The floor isn’t level.', 3.8 ); await wait( 3.4 ); G.hold = false; clock( 746 );
	look( [ 4.70, 1.25, 6.25 ] ); await wait( 0.4 ); await act( 'Open the exam room' ); snd.play( 'door_wood', { p: V3( 4.7, 1.1, 6.25 ), wet: 0.4 } ); await tween( 1.3, k => W.setExam( k ) ); look( [ 5.35, 1.30, 8.5 ] ); await walkTo( s( 4.66, 6.78 ), 'Go in' );

	// ---- the switch. One flash, and a person in the corner
	await act( 'Flip the light switch' ); G.hold = true; EX.toggle.rotation.x = - 0.5; snd.play( 'switch', { p: V3( 5.36, 1.22, 6.35 ), wet: 0.3 } ); await wait( 0.45 ); const C = W.lamps.ceil;
	if ( ! soft() ) { snd.play( 'tube_fail', { p: V3( 5.4, 2.5, 7.9 ), wet: 0.4 } ); C.level = 0.8; await wait( 0.09 ); C.level = 0; await wait( 0.30 ); C.level = 1; snd.play( 'sting', { wet: 0 } ); snd.duck(); jolt( 1, 0.6 ); await wait( 0.20 ); C.level = 0; G.torch = 0.0; await wait( 1.5 ); G.torch = 1; look( EX.coat, 5 ); await wait( 1.5 ); }
	else { snd.play( 'tube_fail', { p: V3( 5.4, 2.5, 7.9 ), g: - 8, wet: 0.4 } ); C.level = 0.45; look( EX.coat, 2 ); await wait( 1.8 ); C.level = 0; await wait( 0.8 ); }
	say( 'It’s a coat. It’s Ray’s lab coat, on a stand.', 3.6 ); await wait( 3.4 ); look( [ 5.4, 2.5, 7.9 ], 2 ); say( 'And the light’s burned out.', 2.6 ); await wait( 2.2 ); G.hold = false; look( EX.at );
	await walkTo( s( 4.76, 8.06 ), 'Go to the bench' ); await act( 'Turn on the lamp' ); G.hold = true; snd.play( 'lamp_click', { p: V3( 5.4, 1.5, 9.0 ), wet: 0.2 } ); W.lamps.bench.level = 1; G.key = 'exam'; for ( const i of [ 7, 8 ] ) EX.rack[ i ].visible = true; await wait( 0.8 ); clock( 748 );

	// ---- the tooth
	look( [ 5.2, 1.14, 9.08 ] ); await act( 'Load the tooth' ); await run( 7, [ 'DRAWER 7', 'D-ASP / L-ASP', 'RUNNING' ] ); await wait( 1.1 ); look( EX.film, 1.6 ); say( 'Two minutes, it says.', 2.6 ); await wait( 2.4 ); hold( [ 6.42, 1.62, 9.44 ], 0.36, 0.30 ); await ask( Q.tooth ); clock( 750 );
	look( EX.at ); await wait( 0.8 ); snd.play( 'steps_stop', { p: V3( 5.4, 3.3, 7.4 ), wet: 0.35 } ); say( '[footsteps, overhead]', 2.6 ); jolt( 0.3 ); await wait( 0.6 ); G.key = null; look( [ 5.3, 2.6, 7.6 ], 1.5 ); await wait( 3.3 ); say( '[they stop, right above you]', 3 ); jolt( 0.6 ); await wait( 3.2 ); G.key = 'exam';
	await print( 7 ); hold( EX.card.toArray(), 0.40, 0.30 ); await ask( Q.age ); clock( 751 ); W.rows[ 7 ] = '68 years old'; OF.board( { 7: '68 y' } ); W.log(); EX.S[ 7 ].visible = false; look( EX.at ); say( 'Sixty-eight.', 2.2 ); await wait( 2.0 );

	// ---- the other telephone
	b = bell( EX.phone, { g: soft() ? - 8 : 2, wet: 0.5, lamp: true } ); if ( ! soft() ) { snd.duck( 0.2, 2 ); jolt( 1, 0.8 ); } say( '[the phone rings, right beside you]', 3 ); await wait( 0.3 ); G.key = null; look( EX.phone, soft() ? 2 : 6 ); await wait( 2.8 ); await act( 'Answer the phone' ); await pickUp( EX, b ); await wait( 0.4 );
	await line( 'd1', 'Hello? Is Edith there?' ); jolt( 0.6 ); await wait( 1.5 ); await choose( 'Who’s calling?', '(Say nothing)' ); await wait( 0.4 ); await line( 'd2', 'Edith Voss. I’m her daughter. I’m in New Zealand. I don’t even know what time it is there.' );
	look( [ 3.9, 1.35, 6.6 ], 0.8 ); await line( 'd3', 'They told me she’s with you.' ); await wait( 0.5 ); await line( 'd4', 'Is somebody with her? She doesn’t like to be by herself.' ); await choose( 'I’m here all night.', 'She isn’t by herself.' ); await wait( 0.3 );
	await line( 'd5', 'Oh. Good. That’s good.' ); await wait( 0.4 ); await line( 'd6', 'She turned sixty-eight in October. We all sang to her on the phone.' ); await wait( 0.9 ); look( EX.phone, 1 ); await line( 'd7', 'Thank you for sitting up with her.' ); await hangUp( EX ); await wait( 0.8 ); G.key = 'exam'; look( EX.film, 1.4 ); say( 'Sixty-eight. The tooth was right.', 3.4 ); await wait( 3.4 ); clock( 755 );

	// ---- the blood
	look( [ 5.2, 1.14, 9.08 ] ); await act( 'Load the blood' ); await run( 8, [ 'DRAWER 8', 'BLOOD  pH', 'RUNNING' ] ); await wait( 1.4 ); hold( [ 4.98, 1.16, 9.0 ], 0.55 ); await ask( Q.lactate ); clock( 757 ); look( EX.at ); await wait( 0.7 ); await print( 8 ); hold( [ 4.98, 1.16, 9.0 ], 0.55 ); await ask( Q.ph ); clock( 759 ); W.rows[ 8 ] = 'pH 6.20. a day'; W.log(); OF.board( { 8: '1 day' } );
	look( EX.at ); say( 'That’s the round.', 2.4 ); await wait( 1.8 ); await act( 'Turn off the lamp' ); snd.play( 'lamp_click', { p: V3( 5.4, 1.5, 9.0 ), wet: 0.2 } ); W.lamps.bench.level = 0; G.key = null; await wait( 0.6 ); for ( const i of [ 0, 1, 2, 3 ] ) tube( i ).level = 0; G.ticking = false; G.room = 0; clock( 761 );

	// ---- it prints when it feels like it
	route( [ [ 4.76, 8.06 ], [ 4.72, 7.5 ], [ 4.66, 6.75 ], [ 4.60, 6.10 ], [ 4.30, 5.66 ], [ 3.6, 5.42 ], [ 2.6, 5.30 ], [ 1.6, 5.12 ], [ 1.14, 4.62 ], [ 1.09, 3.95 ], [ 1.24, 3.24 ], [ 1.85, 2.82 ], [ 2.9, 2.80 ], [ 4.4, 2.78 ], [ 6.1, 2.74 ], [ 7.4, 2.68 ], [ 8.70, 2.72 ] ] );
	G.hold = false; look( null ); const out = walkTo( s( 4.55, 5.98 ), 'Back to the hall' ); await A.until( () => P.base.z < 7.2 ); G.hold = true; await wait( 0.9 ); EX.typeset( PRINT[ 9 ] ); EX.show( [ 'DRAWER 9', 'SAMPLE DUE' ] ); W.lamps.led.level = 1; snd.play( 'print_long', { p: EX.slip, g: soft() ? - 6 : 2, wet: 0.35 } ); jolt( soft() ? 0.3 : 0.85, soft() ? 0 : 0.4 ); say( '[behind you, the analyzer starts to print]', 3 );
	const paper = tween( 7.6, ( _, k ) => EX.feed( 1.86 * k ) ); await wait( 0.5 ); look( EX.slip, 3.4 ); await wait( 2.8 ); say( 'I didn’t load anything.', 2.8 ); G.zoom = 1.5; await paper; W.lamps.led.level = 0; await wait( 1.3 ); G.zoom = 1;
	await act( 'Read it' ); hold( [ 4.98, 1.16, 9.0 ], 0.5 ); await A.read( 'The printout', [ ...PRINT[ 9 ], ...PRINT[ 9 ], ...PRINT[ 9 ], 'DRAWER 9', 'SAMPLE DUE' ], 'It’s only a reminder. Somebody told the analyzer to ask for drawer 9, and it’s going to keep asking until it gets a sample.', 'Leave it' );
	look( EX.slip ); await wait( 0.4 ); say( 'It wants nine.', 2.6 ); await wait( 2.4 ); look( null ); G.hold = false; await out;

	// ---- nobody
	G.hold = true; look( [ 8.5, 1.34, 5.2 ], 2 ); await wait( 1.8 ); say( 'There’s nobody in the hall.', 2.8 ); await wait( 3.0 ); say( 'I looked twice.', 2.4 ); await wait( 2.0 ); G.hold = false; look( null ); clock( 762 );
	const home = walkTo( s( 1.22, 3.26 ), 'Go to the cold room' ); b = bell( OF.phone, { g: 8, wet: 1.0 } ); say( '[far off, the office phone is ringing]', 3.2 ); await wait( 4.4 ); say( 'He said he’d call back. I don’t have anything to tell him.', 4 ); await home; b.stop();

	// ---------------------------------------------------------------- drawer 9

	G.pace = 0.8; look( TIMER ); await walkTo( s( 2.0, 2.82 ), 'Find the light timer' ); await act( 'Wind the timer' ); G.hold = true; const once = windTimer( 10 ); clock( 763 ); G.windEnd = 773; await wait( 1.4 ); look( D9, 1.6 ); await once; await wait( 0.4 ); G.hold = false;
	look( [ 6.5, 0.98, 3.68 ] ); await walkTo( s( 6.0, 2.74 ), 'Go to the shelf' ); say( '“She hates the cold,” he said.', 3.4 ); await wait( 2.4 ); await act( 'Take a blanket' ); W.roll.visible = false; snd.play( 'blanket', { p: V3( 6.5, 1.0, 3.6 ), wet: 0.2 } ); await wait( 0.7 );
	G.pace = 0.62; look( D9, 1.4 ); await walkTo( s( 7.3, 2.68 ), 'Go to drawer 9' ); G.hold = true; look( [ 8.25, 0, 1.15 ], 1.6 ); await wait( 1.3 ); say( 'The footprints start here.', 3 ); await wait( 2.6 ); W.drip(); await wait( 0.69 ); snd.play( 'drip', { p: V3( 8.24, 0.05, 0.56 ), g: 4, wet: 0.7 } ); await wait( 0.9 ); look( [ 7.9, 2.42, 0.5 ], 2 ); await wait( 0.9 ); say( 'The fan’s leaking. It’s only water.', 3 ); await wait( 2.4 ); W.drip(); await wait( 0.69 ); snd.play( 'drip', { p: V3( 8.24, 0.05, 0.56 ), g: 2, wet: 0.7 } );
	look( [ 8.12, 0, 1.75 ], 2 ); G.zoom = 1.6; await wait( 1.4 ); say( 'That’s a boot. That’s my boot.', 3.2 ); await wait( 3.4 ); say( 'I ran.', 2.4 ); await wait( 2.4 ); G.zoom = 1; G.hold = false;
	look( D9, 1.6 ); await walkTo( s( 8.70, 2.72 ), 'Go to drawer 9' ); await act( 'Open drawer 9' ); G.hold = true; look( [ DX( 9 ), 0.98, 0.4 ], 2 ); await pull( 9, 1.7 ); if ( ! soft() ) snd.play( 'dread', { g: - 8, wet: 0 } ); jolt( 0.5 ); look( [ DX( 9 ) - 0.62, 1.02, 0.42 ], 1.8 ); G.zoom = 1.5; await wait( 1.7 ); say( 'It’s wet inside.', 2.6 ); await wait( 2.8 ); say( 'None of the others were.', 3 ); await wait( 2.8 ); G.zoom = 1;
	look( [ DX( 9 ), 0.9, 0.9 ], 2 ); await roll( 9, 1.35 ); await stand( 9.05, 1.80, 1.5 ); look( [ 8.70, 0.86, 0.50 ], 1.8 ); await wait( 1.4 ); look( [ 8.99, 0.60, 0.20 ], 1.4 ); tween( 2.1, k => { P.off.y = - 0.70 * k; } ); await stand( 9.16, 1.50, 2.1 ); G.zoom = 1.45; await wait( 0.9 ); say( 'Dark hair.', 2.4 ); await wait( 1.7 ); { const tip = W.drawers[ 9 ].tray.g.localToWorld( V3( 0.404, - 0.47, - 0.82 ) ); await wait( W.drip( tip ) ); snd.play( 'drip', { p: tip.setY( 0.05 ), g: 6, wet: 0.7 } ); } await wait( 1.8 ); G.zoom = 1; look( [ 8.62, 0.92, 0.55 ], 1.2 ); tween( 1.3, k => { P.off.y = - 0.70 * ( 1 - k ); } ); await stand( 9.05, 1.80, 1.3 ); say( 'I don’t know that you’re Nora.', 3.4 ); await wait( 3.4 );
	await act( 'Take the reading', 'From the line the paramedics left in her arm' ); look( [ 8.97, 0.82, 1.24 ], 3 ); snd.play( 'load', { p: V3( 8.97, 0.82, 1.24 ), g: - 6 } ); await wait( 0.8 ); await meter( 'UNKNOWN.   DRAWER 9', K.nine ); clock( 765 ); await wait( 1.0 ); hold( [ 8.62, 0.92, 0.7 ], - 0.5 ); await ask( Q.nine ); $( 'meter' ).hidden = true; W.rows[ 9 ] = '3.2 again'; W.log(); OF.board( { 9: '3.2 again' } );
	look( [ 8.62, 0.92, 0.55 ], 1.4 ); say( 'Seven hours, and it hasn’t moved. It’s the meter. It has to be the meter.', 4.6 ); await wait( 4.6 ); G.rest = { p: V3( 9.02, 1.10, 1.72 ), t: V3( 8.60, 0.86, 0.35 ) }; snd.play( 'latch_touch', { p: V3( 9.0, 0.85, 1.7 ), g: - 7, wet: 0.1 } );
	await act( 'Put the blanket on her' ); look( [ 8.60, 0.92, 1.0 ], 2 ); snd.play( 'blanket', { p: V3( 8.6, 0.9, 1.0 ), wet: 0.25 } ); await tween( 3.0, k => { W.unroll( k ); G.guide.z = lerp( 1.35, 0.55, k ); } ); await wait( 0.5 ); say( 'It’s all I’ve got.', 2.8 ); await wait( 3.0 ); clock( 771 );

	// ---- the timer
	G.quiet = true; b = bell( OF.phone, { g: 9, wet: 1.1 } ); await wait( 1.2 ); say( '[the office phone, a long way off]', 3 ); look( [ 2.6, 1.30, 3.1 ], 1.1 ); await wait( 4.2 ); say( '', 0 ); b.stop(); clock( 773 ); G.ticking = false; snd.play( 'ding', { p: TIMER, wet: 0.8, fall: 0.7 } ); say( '[the ticking stops]', 2.4 ); await wait( 1.7 );
	ME.position.set( 2.32, 0, 3.42 ); ME.rotation.y = - Math.PI / 4; const off = ( i, take ) => { tube( i ).level = soft() && i ? 0.45 : 0; snd.play( 'light_off', { p: V3( LAMP[ i ], 2.6, 2.35 ), take, wet: 0.8, fall: 0.8 } ); };
	off( 3, 1 ); await wait( 0.85 ); off( 2, 2 ); await wait( 0.85 ); off( 1, 3 ); tube( 0 ).level = 0; await wait( 0.30 ); ME.visible = true; tube( 0 ).level = 1; snd.play( 'tube_on', { p: V3( 1.35, 2.6, 2.35 ), take: 2 } ); G.room = 0.3; G.zoom = 1.75; look( [ 2.45, 1.20, 3.35 ], 2 ); if ( ! soft() ) { snd.play( 'sting', { delay: 0.05, g: 1, wet: 0 } ); snd.duck( 0.1, 4 ); jolt( 1, 0.6 ); } await wait( 0.8 ); say( '[somebody is at the timer]', 3 ); await wait( 2.7 );
	tube( 0 ).level = 0; tube( 6 ).level = 0; snd.play( 'light_off', { p: V3( 1.35, 2.6, 2.35 ), take: 4, wet: 0.8 } ); G.torch = 0; G.room = 0; blackout( 1, 7 ); say( '', 0 ); await wait( 3.2 );

	// ---- 17 minutes
	G.rest = null; G.held = false; G.zoom = G.zoomNow = 1; W.setDrawer( 9, 0, 0 ); W.setLatch( 9, 0 ); P.stand = { p: V3( 2.215, 0, 3.525 ) }; P.base.copy( P.stand.p ); look( [ 2.13, 1.36, 3.95 ] ); G.snapEye = true; clock( 790 ); W.reach( true );
	const back = windTimer( 15 ); await wait( 1.25 ); blackout( 0, 4 ); await back; tube( 6 ).level = 1; await wait( 1.4 ); say( 'I’m at the timer.', 2.8 ); await wait( 1.6 ); { const y = W.mine.position.y; await tween( 0.7, k => { W.mine.position.y = y - 0.62 * k; } ); W.reach( false ); } look( [ 7.6, 1.10, 0.9 ], 1.3 ); await wait( 3.0 ); say( 'I don’t remember walking over here.', 3.6 ); await wait( 4.2 );
	$( 'deck' ).hidden = true; G.black = G.blackTo = 1; $( 'black' ).style.opacity = 1; $( 'caption' ).classList.remove( 'on' ); W.reach( false ); ME.visible = false; G.ticking = false; await wait( 1.8 ); snd.play( 'knock_far', { p: V3( DX( 9 ), 1.0, 0.1 ), g: soft() ? - 12 : - 4, wet: 1 } ); await wait( 2.4 ); A.finish();

}
