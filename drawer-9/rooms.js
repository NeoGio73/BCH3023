// The two rooms across the hall. The office is warm. The exam room is not.
// Same metres as world.js: the hall's far wall is at z = 6.28, and both of these open off it.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { drawn, paper, rnd } from './tex.js';
import { makeCoat } from './body.js';

export const OFFICE = { x0: - 9, x1: - 5, z0: 6.34, z1: 9.3, h: 2.5 }, EXAM = { x0: 3.3, x1: 7.9, z0: 6.34, z1: 9.5, h: 2.6 };
const V3 = ( x = 0, y = 0, z = 0 ) => new THREE.Vector3( x, y, z );
const live = g => { g.userData.live = true; return g; }; // something that moves, or gets picked up

// everything that never moves is welded together by material, so a room full of small things costs a phone very little
export function fuse( root ) {

	root.updateWorldMatrix( true, true ); const inv = root.matrixWorld.clone().invert(), bins = new Map();
	const walk = o => { if ( o.userData.live && o !== root ) return; if ( o.isMesh && ! o.renderOrder && ! o.material.transparent && ! o.material.vertexColors ) { const k = [ o.material.uuid, o.castShadow, o.receiveShadow ].join(); if ( ! bins.has( k ) ) bins.set( k, [] ); bins.get( k ).push( o ); } for ( const c of o.children ) walk( c ); }; walk( root );
	for ( const list of bins.values() ) { if ( list.length < 2 ) continue; const gs = list.map( m => { const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); for ( const a of Object.keys( g.attributes ) ) if ( ! [ 'position', 'normal', 'uv' ].includes( a ) ) g.deleteAttribute( a ); g.morphAttributes = {}; return g.applyMatrix4( inv.clone().multiply( m.matrixWorld ) ); } ), one = new THREE.Mesh( mergeGeometries( gs ), list[ 0 ].material ); one.castShadow = list[ 0 ].castShadow; one.receiveShadow = list[ 0 ].receiveShadow; list.forEach( m => { m.parent.remove( m ); m.geometry.dispose(); } ); root.add( one ); }

}

// ---------------------------------------------------------------- shared pieces

function kit( k, room, box ) {

	const { ROOM, add, block, std, text } = k, R = ROOM[ room ];
	const wall = ( ax, a, b, at, dir, y0, y1, m ) => { const put = ( c, d, mat, e = 0, size = 2.2 ) => { const p = at - e * dir, q = at + 0.06 * dir, lo = Math.min( p, q ), hi = Math.max( p, q ); return ax === 'x' ? block( a, b, c, d, lo, hi, mat, size ) : block( lo, hi, c, d, a, b, mat, size ); }; if ( y0 < m.line ) put( y0, Math.min( y1, m.line ), m.lower, 0.004, m.tile || 2.2 ); if ( y1 > m.line ) put( Math.max( y0, m.line ), y1, m.upper ); if ( y0 < m.line && y1 > m.line ) put( m.line - 0.012, m.line + 0.028, m.trim, 0.012 ); if ( y0 < 0.02 ) put( 0, 0.10, m.trim, 0.012 ); };
	// a soft dark patch under a thing, where the light can't get
	const spot = drawn( 64, 64, ( g ) => { const q = g.createRadialGradient( 32, 32, 2, 32, 32, 32 ); q.addColorStop( 0, 'rgba(0,0,0,1)' ); q.addColorStop( 0.45, 'rgba(0,0,0,.62)' ); q.addColorStop( 1, 'rgba(0,0,0,0)' ); g.fillStyle = q; g.fillRect( 0, 0, 64, 64 ); } ), dark = new THREE.MeshBasicMaterial( { map: spot, transparent: true, depthWrite: false, opacity: 0.62, color: 0x000000 } );
	const shade = ( x, y, z, w, d, o = {} ) => { const m = add( new THREE.PlaneGeometry( w, d ), dark, x, y + 0.0016, z, { cast: false, to: o.to || R } ); m.receiveShadow = false; m.rotation.x = - Math.PI / 2; m.renderOrder = 2; return m; };
	// a curly cord
	const coil = ( pts, turns, rad, r, mat, to ) => { const c = new THREE.CatmullRomCurve3( pts.map( p => V3( ...p ) ) ), n = turns * 9, P = []; for ( let i = 0; i <= n; i ++ ) { const s = i / n, p = c.getPointAt( s ), t = c.getTangentAt( s ), a = V3( 0, 1, 0.01 ).cross( t ).normalize(), b = t.clone().cross( a ), q = s * turns * Math.PI * 2, e = Math.min( 1, s * 12, ( 1 - s ) * 12 ); P.push( p.addScaledVector( a, Math.cos( q ) * rad * e ).addScaledVector( b, Math.sin( q ) * rad * e ) ); } return add( new THREE.TubeGeometry( new THREE.CatmullRomCurve3( P ), n * 2, r, 5 ), mat, 0, 0, 0, { to } ); };
	const pipe = ( pts, r, mat, to, seg = 40 ) => add( new THREE.TubeGeometry( new THREE.CatmullRomCurve3( pts.map( p => V3( ...p ) ) ), seg, r, 12 ), mat, 0, 0, 0, { to } );
	const group = ( x, y, z, ry = 0, to = R ) => { const g = new THREE.Group(); g.position.set( x, y, z ); g.rotation.y = ry; to.add( g ); return g; };
	const glow = ( w, h, tex, x, y, z, ry, to = R, k_ = 1 ) => { const m = new THREE.MeshBasicMaterial( { map: tex, color: new THREE.Color( k_, k_, k_ ) } ), q = add( new THREE.PlaneGeometry( w, h ), m, x, y, z, { cast: false, to } ); q.receiveShadow = false; q.rotation.y = ry; return q; };
	return { R, wall, shade, coil, pipe, group, glow };

}

// a telephone with a dial. Front is +z, and it sits on y = 0
function phone( k, q, M, to, hang = false ) {

	const { add, round, rod } = k, body = add( new k.RoundedBoxGeometry( 0.205, 0.085, 0.225, 4, 0.022 ), M.ivory, 0, 0.0425, 0, { to } ), p = body.geometry.attributes.position; for ( let i = 0; i < p.count; i ++ ) { const y = p.getY( i ), z = p.getZ( i ); if ( y > 0 ) p.setY( i, y * ( 0.30 + 0.75 * THREE.MathUtils.smoothstep( - z, - 0.115, 0.06 ) ) ); p.setX( i, p.getX( i ) * ( 1 - 0.10 * ( y + 0.0425 ) / 0.085 ) ); } body.geometry.computeVertexNormals();
	const face = drawn( 256, 256, g => { g.fillStyle = '#1b1a18'; g.beginPath(); g.arc( 128, 128, 126, 0, 7 ); g.fill(); g.textAlign = 'center'; g.textBaseline = 'middle'; for ( let i = 0; i < 10; i ++ ) { const a = 1.05 - i * 0.50, x = 128 + Math.cos( a ) * 88, y = 128 - Math.sin( a ) * 88; g.fillStyle = '#d8ceb2'; g.beginPath(); g.arc( x, y, 23, 0, 7 ); g.fill(); g.strokeStyle = '#4a463c'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#26231d'; g.font = '700 25px Arial'; g.fillText( ( i + 1 ) % 10, x, y + 1 ); } g.fillStyle = '#cfc4a6'; g.beginPath(); g.arc( 128, 128, 44, 0, 7 ); g.fill(); g.fillStyle = '#5a2018'; g.font = '700 19px Arial'; g.fillText( hang ? 'EXT 2' : 'COUNTY', 128, 122 ); g.font = '16px Arial'; g.fillText( hang ? 'EXAM' : 'MORGUE', 128, 143 ); } );
	const dial = new THREE.Group(); dial.position.set( 0, 0.0735, 0.036 ); dial.rotation.x = - Math.PI / 2 + 0.262; to.add( dial ); const disc = add( new THREE.CylinderGeometry( 0.052, 0.055, 0.008, 40 ), M.black, 0, 0, 0, { to: dial } ); disc.rotation.x = Math.PI / 2; add( new THREE.CircleGeometry( 0.050, 40 ), k.std( q.room, { map: face, roughness: 0.32 } ), 0, 0, 0.0046, { to: dial, cast: false } ); rod( [ 0.044, - 0.034, 0.006 ], [ 0.030, - 0.024, 0.010 ], 0.0022, M.chrome, { to: dial } );
	for ( const x of [ - 0.062, 0.062 ] ) round( 0.030, 0.034, 0.060, 0.010, M.ivory, x, 0.092, - 0.058, { to } );
	const hs = live( new THREE.Group() ); hs.position.set( 0, 0.112, - 0.058 ); to.add( hs ); q.pipe( [ [ - 0.092, 0.004, 0 ], [ - 0.050, 0.026, 0 ], [ 0, 0.032, 0 ], [ 0.050, 0.026, 0 ], [ 0.092, 0.004, 0 ] ], 0.0125, M.ivory, hs, 26 ); for ( const s of [ - 1, 1 ] ) { const c = add( new THREE.CylinderGeometry( 0.024, 0.030, 0.034, 28 ), M.ivory, s * 0.092, - 0.008, 0, { to: hs } ); c.rotation.z = s * 0.10; }
	return hs;

}

// ---------------------------------------------------------------- the office

export function buildOffice( k ) {

	const { add, block, round, rod, card, std, text, T, FONT, HAND, L } = k, room = 'office', B = OFFICE, q = { ...kit( k, room, B ), room }, { R, wall, shade, coil, pipe, group, glow } = q;
	const M = { upper: std( room, { ...T.plaster, color: 0xf3ead6 }, { shine: false } ), lower: std( room, { ...T.door, color: 0x7f9684 } ), trim: std( room, { color: 0x1f2d27, roughness: 0.32 } ), floor: std( room, { ...T.lino } ), ceil: std( room, { ...T.ceil }, { shine: false } ), wood: std( room, { ...T.wood } ), dark: std( room, { ...T.wood, color: 0x8a6a50 } ), steel: std( room, { ...T.door, color: 0x6d786c } ), cream: std( room, { ...T.door, color: 0xeadfb8 } ), black: std( room, { color: 0x0a0a0a, roughness: 0.42 } ), chrome: std( room, { color: 0xb9bbb8, metalness: 1, roughness: 0.2 } ), ivory: std( room, { color: 0xa3967a, roughness: 0.30 } ), white: std( room, { color: 0xcfccc0, roughness: 0.4 } ), green: std( room, { color: 0x16382b, roughness: 0.30 } ), felt: std( room, { color: 0x1d3a2c, roughness: 0.95 }, { shine: false } ), brass: std( room, { color: 0xb08d4a, metalness: 1, roughness: 0.32 } ), pipe: std( room, { ...T.steelV, metalness: 0.75, color: 0x9a978c } ), line: 1.12 };
	block( B.x0 - 0.06, B.x1 + 0.06, - 0.1, 0, 6.28, B.z1 + 0.06, M.floor, 1.2, { cast: false } ); block( B.x0 - 0.06, B.x1 + 0.06, B.h, B.h + 0.1, 6.28, B.z1 + 0.06, M.ceil, 2.4, { cast: false } );
	wall( 'x', B.x0, - 7.55, B.z0, - 1, 0, B.h, M ); wall( 'x', - 6.65, B.x1, B.z0, - 1, 0, B.h, M ); wall( 'x', - 7.55, - 6.65, B.z0, - 1, 2.05, B.h, M ); wall( 'x', B.x0, B.x1, B.z1, 1, 0, B.h, M ); wall( 'z', B.z0, B.z1, B.x1, 1, 0, B.h, M );
	wall( 'z', B.z0, 7.35, B.x0, - 1, 0, B.h, M ); wall( 'z', 8.25, B.z1, B.x0, - 1, 0, B.h, M ); wall( 'z', 7.35, 8.25, B.x0, - 1, 0, 1.0, M ); wall( 'z', 7.35, 8.25, B.x0, - 1, 1.95, B.h, M );
	for ( const x of [ - 7.62, - 6.65 ] ) block( x, x + 0.07, 0, 2.12, 6.30, 6.365, M.trim ); block( - 7.62, - 6.58, 2.05, 2.12, 6.30, 6.365, M.trim );

	// the window: fog, one light a long way off, and wet glass. The room is damper than it should be
	const night = drawn( 320, 340, ( g, w, h ) => { g.fillStyle = '#0d1315'; g.fillRect( 0, 0, w, h ); let a = g.createRadialGradient( w * 0.70, h * 0.40, 2, w * 0.70, h * 0.40, w * 0.62 ); a.addColorStop( 0, 'rgba(232,170,92,.85)' ); a.addColorStop( 0.10, 'rgba(190,130,66,.50)' ); a.addColorStop( 0.45, 'rgba(110,92,66,.30)' ); a.addColorStop( 1, 'rgba(40,52,56,.10)' ); g.fillStyle = a; g.fillRect( 0, 0, w, h ); a = g.createLinearGradient( 0, 0, 0, h ); a.addColorStop( 0.3, 'rgba(120,140,144,0)' ); a.addColorStop( 1, 'rgba(120,140,144,.34)' ); g.fillStyle = a; g.fillRect( 0, 0, w, h ); for ( let i = 0; i < 520; i ++ ) { const y = h * ( 1 - rnd() ** 1.6 ), r = 0.8 + rnd() ** 3 * 3.2; g.fillStyle = `rgba(190,205,205,${ 0.10 + rnd() * 0.22 })`; g.beginPath(); g.arc( rnd() * w, y, r, 0, 7 ); g.fill(); } for ( let i = 0; i < 9; i ++ ) { let x = rnd() * w; const y0 = rnd() * h * 0.6; g.strokeStyle = 'rgba(10,16,18,.55)'; g.lineWidth = 2 + rnd() * 2; g.beginPath(); g.moveTo( x, y0 ); for ( let y = y0; y < h; y += 14 ) { x += ( rnd() - 0.5 ) * 4; g.lineTo( x, y ); } g.stroke(); } } );
	const pane = glow( 0.90, 0.95, night, B.x0 - 0.045, 1.475, 7.80, Math.PI / 2, R, 0.42 ); for ( const [ z0, z1, y0, y1 ] of [ [ 7.33, 7.40, 0.98, 1.97 ], [ 8.20, 8.27, 0.98, 1.97 ], [ 7.33, 8.27, 0.96, 1.03 ], [ 7.33, 8.27, 1.92, 1.99 ], [ 7.785, 7.815, 1.0, 1.95 ], [ 7.35, 8.25, 1.46, 1.485 ] ] ) block( B.x0 - 0.04, B.x0 + 0.018, y0, y1, z0, z1, M.white, 1 ); round( 0.13, 0.03, 1.04, 0.008, M.white, B.x0 + 0.05, 0.955, 7.80 );
	for ( let i = 0; i < 13; i ++ ) { const s = round( 0.026, 0.0022, 0.86, 0.0008, M.cream, B.x0 + 0.040, 1.93 - i * 0.040, 7.80 ); s.rotation.z = - 0.42; } round( 0.030, 0.026, 0.88, 0.006, M.cream, B.x0 + 0.040, 1.955, 7.80 ); round( 0.026, 0.014, 0.87, 0.004, M.cream, B.x0 + 0.040, 1.402, 7.80 ); rod( [ B.x0 + 0.062, 1.95, 8.16 ], [ B.x0 + 0.062, 1.22, 8.17 ], 0.0018, M.white, { cast: false } );

	// the desk
	round( 1.56, 0.036, 0.76, 0.007, M.wood, - 7.0, 0.742, 8.92 ); block( - 7.33, - 6.67, 0.12, 0.72, 9.20, 9.22, M.steel, 1 );
	for ( const x of [ - 7.545, - 6.455 ] ) { round( 0.42, 0.68, 0.68, 0.010, M.steel, x, 0.382, 8.94 ); for ( const y of [ 0.155, 0.365, 0.590 ] ) { round( 0.385, 0.195, 0.014, 0.005, M.steel, x, y, 8.594 ); round( 0.13, 0.014, 0.018, 0.005, M.chrome, x, y + 0.045, 8.580 ); } }
	round( 0.66, 0.005, 0.44, 0.002, M.felt, - 7.02, 0.7625, 8.80 ); shade( - 7.0, 0.7600, 8.92, 0.1, 0.1 );
	// the lamp: this is the light everything in here is seen by
	const LB = V3( - 6.60, 1.205, 8.90 ), axis = V3( - 0.30, - 0.94, - 0.10 ).normalize(); add( new THREE.CylinderGeometry( 0.082, 0.090, 0.022, 40 ), M.green, - 6.42, 0.771, 9.07 ); shade( - 6.42, 0.760, 9.06, 0.28, 0.26 ); pipe( [ [ - 6.42, 0.78, 9.07 ], [ - 6.395, 1.00, 9.09 ], [ - 6.425, 1.20, 9.05 ], [ - 6.53, 1.285, 8.965 ], LB.clone().addScaledVector( axis, - 0.055 ).toArray() ], 0.0072, M.brass, R );
	const hood = group( 0, 0, 0 ); hood.position.copy( LB ); hood.quaternion.setFromUnitVectors( V3( 0, - 1, 0 ), axis ); add( new THREE.CylinderGeometry( 0.028, 0.100, 0.120, 44, 1, true ), M.green, 0, 0, 0, { to: hood } ); add( new THREE.CylinderGeometry( 0.026, 0.028, 0.036, 24 ), M.green, 0, 0.072, 0, { to: hood } ); const inner = live( add( new THREE.CylinderGeometry( 0.0265, 0.098, 0.119, 44, 1, true ), new THREE.MeshBasicMaterial( { side: THREE.BackSide } ), 0, - 0.0005, 0, { to: hood, cast: false } ) ), bulb = live( add( new THREE.SphereGeometry( 0.024, 20, 14 ), new THREE.MeshBasicMaterial(), 0, - 0.010, 0, { to: hood, cast: false } ) );
	// the telephone
	const ph = group( - 7.44, 0.760, 8.86, Math.PI - 0.30 ), handset = phone( k, q, M, ph ), cord = live( coil( [ [ - 0.094, 0.105, - 0.058 ], [ - 0.150, 0.040, - 0.040 ], [ - 0.172, 0.012, 0.020 ], [ - 0.150, 0.012, 0.075 ], [ - 0.102, 0.018, 0.050 ] ], 26, 0.0075, 0.0018, M.ivory, ph ) ); shade( - 7.44, 0.760, 8.86, 0.40, 0.40 );
	// a mug, a flashlight, a pencil, papers
	const mug = group( - 6.68, 0.760, 8.66, 2.3 ); add( new THREE.LatheGeometry( [ [ 0, 0 ], [ 0.036, 0 ], [ 0.040, 0.004 ], [ 0.041, 0.090 ], [ 0.039, 0.092 ], [ 0.037, 0.088 ], [ 0.036, 0.010 ], [ 0, 0.008 ] ].map( p => new THREE.Vector2( ...p ) ), 36 ), M.white, 0, 0, 0, { to: mug } ); add( new THREE.CircleGeometry( 0.0365, 30 ), std( room, { color: 0x120a05, roughness: 0.08 } ), 0, 0.066, 0, { to: mug, cast: false } ).rotation.x = - Math.PI / 2; pipe( [ [ 0.039, 0.074, 0 ], [ 0.064, 0.070, 0 ], [ 0.067, 0.040, 0 ], [ 0.039, 0.022, 0 ] ], 0.0052, M.white, mug, 18 ); shade( - 6.68, 0.760, 8.66, 0.17, 0.17 );
	const torch = live( group( - 6.88, 0.788, 8.625, 0.20 ) ); { const a = add( new THREE.CylinderGeometry( 0.0165, 0.0165, 0.150, 26 ), M.black, 0.02, 0, 0, { to: torch } ), b = add( new THREE.CylinderGeometry( 0.028, 0.019, 0.050, 30 ), M.black, 0.118, 0, 0, { to: torch } ), c = add( new THREE.CylinderGeometry( 0.0245, 0.0245, 0.002, 26 ), M.chrome, 0.143, 0, 0, { to: torch } ); for ( const m of [ a, b, c ] ) m.rotation.z = - Math.PI / 2; for ( const x of [ - 0.03, - 0.015, 0 ] ) { const r = add( new THREE.TorusGeometry( 0.0168, 0.0012, 6, 24 ), M.black, x, 0, 0, { to: torch } ); r.rotation.y = Math.PI / 2; } round( 0.018, 0.006, 0.009, 0.002, M.chrome, 0.045, 0.017, 0, { to: torch } ); }
	const flat = ( w, h, tex, x, y, z, rz, o ) => { const m = card( w, h, tex, room, x, y, z, 0, o ); m.rotation.set( - Math.PI / 2, 0, rz ); return m; };
	const hand = ( g, lines, x, y, dy, size = 34, tone = '#22336e' ) => { g.fillStyle = tone; g.font = `${ size }px ${ HAND }`; g.textAlign = 'left'; lines.forEach( ( t, i ) => g.fillText( t, x, y + i * dy ) ); };
	flat( 0.135, 0.185, text( 420, 576, ( g, w, h ) => { paper( g, w, h, '#ead98c' ); g.strokeStyle = 'rgba(70,110,150,.35)'; g.lineWidth = 2; for ( let y = 96; y < h; y += 44 ) { g.beginPath(); g.moveTo( 0, y ); g.lineTo( w, y ); g.stroke(); } hand( g, [ 'Midnight:', '6  swab', '7  tooth', '8  blood', 'Take them across.', 'Then look at 9 again.', '   — R.' ], 26, 84, 62, 42 ); } ), - 7.13, 0.7665, 8.795, Math.PI + 0.10 );
	flat( 0.215, 0.285, text( 600, 796, ( g, w, h ) => { paper( g, w, h, '#efeadb' ); g.fillStyle = '#23232a'; g.font = `40px ${ FONT }`; g.textAlign = 'left'; g.fillText( 'VISITORS', 36, 70 ); g.strokeStyle = 'rgba(35,35,60,.5)'; g.lineWidth = 2; for ( let y = 104; y < h - 30; y += 52 ) { g.beginPath(); g.moveTo( 30, y ); g.lineTo( w - 30, y ); g.stroke(); } hand( g, [ 'Dr. Ames   out 5:10', 'Sheriff   in 5:31  out 5:50', 'Ray   out 10:00' ], 44, 146, 52, 36 ); } ), - 6.90, 0.7662, 8.825, Math.PI - 0.06 ); rod( [ - 6.99, 0.770, 8.70 ], [ - 6.83, 0.770, 8.672 ], 0.0036, std( room, { color: 0xc08a1c, roughness: 0.5 } ), { n: 6 } );

	// the board: nine drawers, and what is known
	const boardTex = drawn( 1380, 780, () => {} ), rows = {}; round( 1.47, 0.87, 0.028, 0.006, M.dark, - 7.0, 1.74, 9.290 ); card( 1.38, 0.78, boardTex, room, - 7.0, 1.74, 9.2745, Math.PI, { rough: 0.42 } ); round( 0.60, 0.018, 0.045, 0.005, M.dark, - 7.0, 1.312, 9.262 );
	const NAMES = [ null, [ 'LOCKED', '' ], [ 'DUNN', '10 h' ], [ 'CASTELL', '24 h +' ], [ 'REYES', '' ], [ 'empty', '' ], [ 'HALE', '' ], [ 'VOSS', '' ], [ 'OKAFOR', '' ], [ 'UNKNOWN', '3.2 ?' ] ];
	const board = ( got = {} ) => { Object.assign( rows, got ); boardTex.redraw( ( g, w, h ) => { g.fillStyle = '#16201c'; g.fillRect( 0, 0, w, h ); for ( let i = 0; i < 70; i ++ ) { g.fillStyle = `rgba(215,225,215,${ 0.008 + rnd() * 0.018 })`; g.beginPath(); g.ellipse( rnd() * w, rnd() * h, 60 + rnd() * 190, 12 + rnd() * 34, rnd() * 0.5 - 0.25, 0, 7 ); g.fill(); } g.strokeStyle = 'rgba(226,228,214,.72)'; g.lineWidth = 4; for ( let i = 1; i < 3; i ++ ) { g.beginPath(); g.moveTo( w / 3 * i, 24 ); g.lineTo( w / 3 * i, h - 24 ); g.moveTo( 24, h / 3 * i ); g.lineTo( w - 24, h / 3 * i ); g.stroke(); } for ( let i = 1; i <= 9; i ++ ) { const x = ( ( i - 1 ) % 3 ) * w / 3 + 30, y = Math.floor( ( i - 1 ) / 3 ) * h / 3; g.textAlign = 'left'; g.fillStyle = i === 9 ? '#f0b8a4' : '#e6e4d2'; g.font = `600 118px "Oswald", "Arial Narrow", sans-serif`; g.fillText( i, x, y + 164 ); g.font = `46px ${ FONT }`; g.fillText( NAMES[ i ][ 0 ], x + 100, y + 104, w / 3 - 150 ); g.font = `54px ${ HAND }`; g.fillStyle = i === 9 ? '#f3a48c' : '#bfe0cc'; g.fillText( rows[ i ] ?? NAMES[ i ][ 1 ], x + 102, y + 182, w / 3 - 150 ); } } ); }; board(); k.texts.push( () => board() );
	card( 0.28, 0.37, text( 300, 396, ( g, w, h ) => { paper( g, w, h, '#e9e3d0' ); g.fillStyle = '#7b1d14'; g.fillRect( 0, 0, w, 78 ); g.fillStyle = '#f4eedc'; g.font = '600 46px "Oswald", sans-serif'; g.textAlign = 'center'; g.fillText( 'JANUARY', w / 2, 57 ); g.fillStyle = '#2a2a30'; g.font = '700 24px Arial'; for ( let d = 1; d <= 31; d ++ ) { const c = ( d + 3 ) % 7, r = Math.floor( ( d + 3 ) / 7 ); g.fillText( d, 30 + c * 40, 128 + r * 54 ); if ( d < 19 ) { g.strokeStyle = 'rgba(123,29,20,.75)'; g.lineWidth = 3; g.beginPath(); g.moveTo( 18 + c * 40, 108 + r * 54 ); g.lineTo( 42 + c * 40, 134 + r * 54 ); g.stroke(); } } } ), room, - 5.62, 1.66, 9.2935, Math.PI );
	k.clock( room, - 8.16, 1.98, 9.279, Math.PI );

	// the gas heater. It is old, its flame is yellow, and its flue has slipped
	const H = group( B.x1, 0, 8.05, - Math.PI / 2 ); round( 0.66, 0.66, 0.22, 0.035, M.cream, 0, 0.42, 0.118, { to: H } ); round( 0.70, 0.035, 0.26, 0.012, M.cream, 0, 0.762, 0.128, { to: H } ); for ( const x of [ - 0.27, 0.27 ] ) for ( const z of [ 0.05, 0.19 ] ) rod( [ x, 0, z ], [ x, 0.10, z ], 0.014, M.black, { to: H } ); round( 0.54, 0.38, 0.016, 0.006, M.black, 0, 0.42, 0.226, { to: H } ); for ( let i = 0; i < 7; i ++ ) round( 0.46, 0.006, 0.006, 0.002, M.black, 0, 0.660 + i * 0.012, 0.2285, { to: H } );
	const brick = drawn( 96, 380, ( g, w, h ) => { const a = g.createLinearGradient( 0, h, 0, 0 ); a.addColorStop( 0, '#ffd27a' ); a.addColorStop( 0.22, '#ff8f2e' ); a.addColorStop( 0.60, '#d8430f' ); a.addColorStop( 1, '#4a1206' ); g.fillStyle = a; g.fillRect( 0, 0, w, h ); g.fillStyle = 'rgba(40,8,0,.62)'; for ( let y = 0; y < 26; y ++ ) for ( let x = 0; x < 6; x ++ ) { g.beginPath(); g.ellipse( 10 + x * 16 + ( y % 2 ) * 8, 9 + y * 14.6, 4.6, 5.6, 0, 0, 7 ); g.fill(); } } ), hot = new THREE.MeshBasicMaterial( { map: brick } ), fire = new THREE.ShaderMaterial( { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: k.shared.uTime }, vertexShader: 'varying vec2 v; varying float s; void main() { v = uv; vec4 p = modelMatrix * vec4( position, 1. ); s = floor( ( modelMatrix * vec4( 0., 0., 0., 1. ) ).z * 40. ); gl_Position = projectionMatrix * viewMatrix * p; }', fragmentShader: 'uniform float uT; varying vec2 v; varying float s; void main() { float h = v.y, t = uT * 5. + s * 1.7, top = .62 + .20 * sin( t ) + .12 * sin( t * 2.3 + s ), k = h / top, x = v.x - .5 + .10 * h * sin( h * 6. - t * 1.6 ), w = .36 * ( 1. - k * k ) * smoothstep( 0., .08, h + .03 ), a = smoothstep( w, w * .35, abs( x ) ) * step( k, 1. ) * smoothstep( 1., .35, k ); vec3 c = mix( vec3( .10, .22, .85 ), vec3( 1., .56, .10 ), smoothstep( .02, .20, h ) ); gl_FragColor = vec4( c * a * 1.25, 1. ); }' } );
	for ( let i = 0; i < 5; i ++ ) { const x = - 0.2 + i * 0.1, m = add( new THREE.PlaneGeometry( 0.082, 0.31 ), hot, x, 0.425, 0.2365, { to: H, cast: false } ); m.receiveShadow = false; m.rotation.x = - 0.03; const f = live( add( new THREE.PlaneGeometry( 0.085, 0.17 ), fire, x, 0.335, 0.246, { to: H, cast: false } ) ); f.receiveShadow = false; f.renderOrder = 3; } for ( const y of [ 0.29, 0.37, 0.45, 0.53 ] ) rod( [ - 0.27, y, 0.262 ], [ 0.27, y, 0.262 ], 0.0038, M.chrome, { to: H, n: 6 } ); for ( const x of [ - 0.27, 0, 0.27 ] ) rod( [ x, 0.25, 0.258 ], [ x, 0.60, 0.258 ], 0.0045, M.chrome, { to: H, n: 6 } );
	for ( const [ a, b, r ] of [ [ [ 0.10, 0.78, 0.075 ], [ 0.10, 1.335, 0.075 ], 0.050 ], [ [ 0.113, 1.352, 0.082 ], [ 0.118, 1.86, 0.084 ], 0.050 ] ] ) rod( a, b, r, M.pipe, { to: H, n: 24 } ); { const e = add( new THREE.CylinderGeometry( 0.056, 0.056, 0.05, 24 ), M.pipe, 0.10, 1.312, 0.075, { to: H } ); e.castShadow = true; pipe( [ [ 0.118, 1.84, 0.084 ], [ 0.118, 1.93, 0.080 ], [ 0.118, 1.965, 0.040 ], [ 0.118, 1.97, - 0.01 ] ], 0.050, M.pipe, H, 16 ); add( new THREE.TorusGeometry( 0.062, 0.012, 8, 28 ), M.pipe, 0.118, 1.97, 0.008, { to: H } ); } rod( [ - 0.33, 0.20, 0.10 ], [ - 0.43, 0.20, 0.10 ], 0.010, M.brass, { to: H } ); rod( [ - 0.43, 0.0, 0.10 ], [ - 0.43, 0.205, 0.10 ], 0.010, M.brass, { to: H } ); add( new THREE.CylinderGeometry( 0.020, 0.020, 0.03, 16 ), M.black, - 0.385, 0.225, 0.10, { to: H } );
	const soot = drawn( 256, 330, ( g, w, h ) => { for ( let i = 0; i < 240; i ++ ) { const y = h * rnd(), s = 0.25 + 0.75 * ( 1 - y / h ), x = w / 2 + ( rnd() - 0.5 ) * w * 0.62 * s, r = 14 + rnd() * 44, a = 0.045 * ( 1 - Math.abs( y / h - 0.55 ) ), q_ = g.createRadialGradient( x, y, 0, x, y, r ); q_.addColorStop( 0, `rgba(8,6,4,${ a })` ); q_.addColorStop( 1, 'rgba(8,6,4,0)' ); g.fillStyle = q_; g.fillRect( x - r, y - r, r * 2, r * 2 ); } } ); { const s = add( new THREE.PlaneGeometry( 0.80, 1.05 ), new THREE.MeshBasicMaterial( { map: soot, transparent: true, depthWrite: false } ), 0.12, 1.72, 0.006, { to: H, cast: false } ); s.receiveShadow = false; s.renderOrder = 2; } shade( B.x1 - 0.14, 0, 8.05, 0.5, 1.0 );
	// the chair you sat in
	{ const c = group( - 5.98, 0, 7.42, 0.95 ); round( 0.42, 0.030, 0.42, 0.010, M.dark, 0, 0.45, 0, { to: c } ); for ( const x of [ - 0.18, 0.18 ] ) { rod( [ x, 0, 0.18 ], [ x, 0.45, 0.17 ], 0.017, M.dark, { to: c } ); rod( [ x, 0, - 0.20 ], [ x * 0.98, 0.92, - 0.235 ], 0.017, M.dark, { to: c } ); rod( [ x, 0.20, 0.18 ], [ x, 0.20, - 0.20 ], 0.010, M.dark, { to: c } ); } for ( const y of [ 0.60, 0.73, 0.87 ] ) round( 0.37, 0.060, 0.016, 0.006, M.dark, 0, y, - 0.222, { to: c } ); shade( 0, 0, 0, 0.62, 0.62, { to: c } ); }
	// filing cabinet, bin
	round( 0.47, 1.32, 0.60, 0.012, M.steel, - 8.73, 0.665, 8.975 ); for ( let i = 0; i < 4; i ++ ) { const y = 0.18 + i * 0.32; round( 0.43, 0.295, 0.014, 0.005, M.steel, - 8.73, y, 8.668 ); round( 0.11, 0.012, 0.022, 0.004, M.chrome, - 8.73, y + 0.02, 8.652 ); round( 0.085, 0.038, 0.004, 0.001, M.white, - 8.73, y + 0.085, 8.659 ); } round( 0.30, 0.09, 0.24, 0.004, M.dark, - 8.75, 1.372, 8.99 ).rotation.y = 0.12; shade( - 8.7, 0, 8.9, 0.8, 0.95 );
	add( new THREE.CylinderGeometry( 0.13, 0.105, 0.30, 26, 1, true ), std( room, { color: 0x2c3330, roughness: 0.4, side: THREE.DoubleSide } ), - 7.96, 0.15, 8.72 ); shade( - 7.96, 0, 8.72, 0.36, 0.36 );
	// hooks by the door, and your coat
	round( 0.86, 0.085, 0.022, 0.006, M.dark, - 5.98, 1.735, 6.354 ); for ( const x of [ - 6.32, - 6.10, - 5.86, - 5.64 ] ) { rod( [ x, 1.735, 6.36 ], [ x, 1.722, 6.425 ], 0.0055, M.brass ); add( new THREE.SphereGeometry( 0.010, 12, 10 ), M.brass, x, 1.728, 6.428 ); }
	const coat = live( group( - 6.10, 0.10, 6.425, 0 ) ); makeCoat( k, room, coat ); shade( - 6.1, 0, 6.5, 0.6, 0.3 );
	// a bulb nobody has replaced
	rod( [ - 7.1, 2.5, 7.6 ], [ - 7.1, 2.30, 7.6 ], 0.003, M.black, { cast: false } ); add( new THREE.CylinderGeometry( 0.030, 0.15, 0.09, 30, 1, true ), std( room, { color: 0x22332b, roughness: 0.3, side: THREE.DoubleSide } ), - 7.1, 2.27, 7.6, { cast: false } );

	const U = L.office; U.uA.value[ 0 ].copy( LB ).addScaledVector( axis, 0.02 ).add( V3( - 0.012 ) ); U.uB.value[ 0 ].copy( LB ).addScaledVector( axis, 0.02 ).add( V3( 0.012 ) ); U.uD.value[ 0 ].set( axis.x, axis.y, axis.z, 0.40 );
	U.uA.value[ 1 ].set( - 5.27, 0.42, 7.86 ); U.uB.value[ 1 ].set( - 5.27, 0.42, 8.24 ); U.uD.value[ 1 ].set( - 0.98, 0.2, 0, - 0.25 ); U.uA.value[ 2 ].set( - 8.93, 1.35, 7.55 ); U.uB.value[ 2 ].set( - 8.93, 1.35, 8.05 ); U.uD.value[ 2 ].set( 1, - 0.1, 0, - 0.2 ); U.uA.value[ 3 ].set( - 7.4, 1.5, 6.10 ); U.uB.value[ 3 ].set( - 6.8, 1.5, 6.10 ); U.uD.value[ 3 ].set( 0, - 0.1, 1, 0.1 );
	U.uA.value[ 4 ].set( - 7.25, 0.80, 8.78 ); U.uB.value[ 4 ].set( - 6.80, 0.80, 8.78 ); U.uD.value[ 4 ].set( 0, 1, - 0.1, - 0.2 ); // what the lit desktop throws back at the ceiling and the board
	U.uBox.value[ 0 ].set( - 7.78, 8.54, - 6.22, 9.31 ); U.uTop.value[ 0 ] = 0.725; U.uBox.value[ 1 ].set( - 6.19, 7.21, - 5.77, 7.63 ); U.uTop.value[ 1 ] = 0.435;
	fuse( R ); return { M, inner, bulb, LB, axis, handset, cord, torch, coat, board, hot, pane, desk: V3( - 7.0, 0.76, 8.8 ), phone: V3( - 7.44, 0.86, 8.86 ), heater: V3( - 5.25, 0.45, 8.05 ) };

}

// ---------------------------------------------------------------- the exam room

export function buildExam( k ) {

	const { add, block, round, rod, card, std, text, T, FONT, HAND, L } = k, room = 'exam', B = EXAM, q = { ...kit( k, room, B ), room }, { R, wall, shade, coil, pipe, group, glow } = q;
	const M = { upper: std( room, { ...T.plaster, color: 0xdfe4de }, { shine: false } ), lower: std( room, { ...T.wall } ), tile: 1.2, line: 1.62, trim: std( room, { color: 0x24342e, roughness: 0.30 } ), floor: std( room, { ...T.quarry } ), ceil: std( room, { ...T.ceil }, { shine: false } ), steel: std( room, { ...T.steel, metalness: 0.84 } ), steelV: std( room, { ...T.steelV, metalness: 0.84 } ), enamel: std( room, { ...T.door } ), beige: std( room, { ...T.door, color: 0xd9cfb4 } ), putty: std( room, { color: 0x8d846c, roughness: 0.45 } ), black: std( room, { color: 0x0b0b0b, roughness: 0.38 } ), chrome: std( room, { color: 0xc6c9ca, metalness: 1, roughness: 0.14 } ), ivory: std( room, { color: 0xa3967a, roughness: 0.30 } ), white: std( room, { color: 0xd6d6d0, roughness: 0.4 } ), rubber: std( room, { color: 0x131313, roughness: 0.75 }, { shine: false } ), cloth: std( room, { ...T.cloth, side: THREE.DoubleSide, color: 0xd9d9d9 }, { shine: false } ) };
	block( B.x0 - 0.06, B.x1 + 0.06, - 0.1, 0, 6.28, B.z1 + 0.06, M.floor, 1.2, { cast: false } ); block( B.x0 - 0.06, B.x1 + 0.06, B.h, B.h + 0.1, 6.28, B.z1 + 0.06, M.ceil, 2.4, { cast: false } );
	wall( 'x', B.x0, 4.2, B.z0, - 1, 0, B.h, M ); wall( 'x', 5.1, B.x1, B.z0, - 1, 0, B.h, M ); wall( 'x', 4.2, 5.1, B.z0, - 1, 2.05, B.h, M ); wall( 'x', B.x0, B.x1, B.z1, 1, 0, B.h, M ); wall( 'z', B.z0, B.z1, B.x0, - 1, 0, B.h, M ); wall( 'z', B.z0, B.z1, B.x1, 1, 0, B.h, M );
	for ( const x of [ 4.13, 5.10 ] ) block( x, x + 0.07, 0, 2.12, 6.30, 6.365, M.trim ); block( 4.13, 5.17, 2.05, 2.12, 6.30, 6.365, M.trim );

	// the bench, and what is under it
	const top = 0.90, F = 8.84; round( 3.72, 0.045, 0.66, 0.008, M.steel, 5.44, top - 0.0225, 9.17 ); block( 3.60, 7.28, top, top + 0.09, 9.46, 9.495, M.steel, 1.4 ); block( 3.62, 7.26, 0.10, top - 0.046, 8.92, 9.48, M.enamel, 1.2 ); block( 3.64, 7.24, 0, 0.10, 8.98, 9.48, M.rubber );
	for ( let i = 0; i < 6; i ++ ) { const x = 3.93 + i * 0.603; round( 0.575, 0.70, 0.020, 0.006, M.enamel, x, 0.475, 8.914 ); round( 0.014, 0.13, 0.022, 0.005, M.chrome, x + ( i % 2 ? - 0.235 : 0.235 ), 0.66, 8.896 ); }
	// a sink
	round( 0.46, 0.012, 0.38, 0.005, M.steelV, 3.94, top + 0.002, 9.15 ); round( 0.38, 0.006, 0.30, 0.004, M.black, 3.94, top + 0.0085, 9.15 ); pipe( [ [ 3.94, top, 9.40 ], [ 3.94, 1.14, 9.40 ], [ 3.94, 1.235, 9.35 ], [ 3.94, 1.235, 9.25 ], [ 3.94, 1.16, 9.21 ] ], 0.011, M.chrome, R, 30 ); for ( const x of [ 3.84, 4.04 ] ) { rod( [ x, top, 9.40 ], [ x, 0.965, 9.40 ], 0.012, M.chrome ); round( 0.070, 0.012, 0.016, 0.005, M.chrome, x, 0.972, 9.40 ); }

	// ---- the analyzer. In its own frame the front is +z, so it is turned to face the door
	const AX = 4.98, AZ = 9.17, A = group( AX, top, AZ, Math.PI ), to = { to: A }; shade( AX, top, AZ, 1.12, 0.74 );
	round( 0.88, 0.255, 0.52, 0.030, M.beige, 0, 0.145, 0, to ); for ( const x of [ - 0.36, 0.36 ] ) for ( const z of [ - 0.18, 0.18 ] ) add( new THREE.CylinderGeometry( 0.022, 0.026, 0.02, 16 ), M.rubber, x, 0.010, z, to ); round( 0.876, 0.010, 0.524, 0.004, M.putty, 0, 0.082, 0, to ); for ( let i = 0; i < 9; i ++ ) block( - 0.40 + i * 0.020, - 0.392 + i * 0.020, 0.115, 0.235, 0.258, 0.2625, M.black, 1, to );
	round( 0.44, 0.235, 0.34, 0.026, M.beige, 0.215, 0.375, - 0.055, to ); round( 0.275, 0.170, 0.030, 0.014, M.black, 0.268, 0.388, 0.114, to );
	const screen = drawn( 520, 300, () => {} ), CRT = new THREE.MeshBasicMaterial( { map: screen, color: new THREE.Color( 1.7, 1.7, 1.7 ) } ), lcd = live( add( new THREE.PlaneGeometry( 0.236, 0.136 ), CRT, 0.268, 0.390, 0.1302, { ...to, cast: false } ) ); lcd.receiveShadow = false;
	let shown = [ '' ]; const show = lines => { shown = lines; screen.redraw( ( g, w, h ) => { g.fillStyle = '#04110a'; g.fillRect( 0, 0, w, h ); const a = g.createRadialGradient( w / 2, h / 2, 20, w / 2, h / 2, w * 0.62 ); a.addColorStop( 0, 'rgba(40,130,70,.30)' ); a.addColorStop( 1, 'rgba(10,40,20,0)' ); g.fillStyle = a; g.fillRect( 0, 0, w, h ); g.fillStyle = '#8dffb4'; g.shadowColor = '#3dff86'; g.shadowBlur = 10; g.font = '700 46px "Courier New", monospace'; g.textAlign = 'left'; shown.forEach( ( t, i ) => g.fillText( t, 28, 72 + i * 60, w - 50 ) ); g.shadowBlur = 0; g.fillStyle = 'rgba(0,0,0,.20)'; for ( let y = 0; y < h; y += 5 ) g.fillRect( 0, y, w, 2 ); } ); }; show( [ 'READY' ] );
	card( 0.150, 0.110, drawn( 300, 220, ( g, w, h ) => { g.fillStyle = '#b9ae91'; g.fillRect( 0, 0, w, h ); '789456123C0.'.split( '' ).forEach( ( c, i ) => { const x = 14 + ( i % 3 ) * 62, y = 12 + Math.floor( i / 3 ) * 51; g.fillStyle = '#26241f'; g.fillRect( x + 2, y + 3, 52, 42 ); g.fillStyle = '#e2dac2'; g.fillRect( x, y, 52, 41 ); g.fillStyle = '#26241f'; g.font = '700 27px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText( c, x + 26, y + 22 ); } ); for ( const [ y, c, t ] of [ [ 12, '#2f7d4d', 'RUN' ], [ 114, '#8f2a1c', 'STOP' ] ] ) { g.fillStyle = '#26241f'; g.fillRect( 212, y + 4, 76, 92 ); g.fillStyle = c; g.fillRect( 210, y, 76, 91 ); g.fillStyle = '#f2ecdc'; g.font = '700 22px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText( t, 248, y + 47 ); } } ), room, 0.290, 0.172, 0.2615, 0, { ...to, rough: 0.4 } );
	card( 0.235, 0.050, drawn( 470, 100, ( g, w, h ) => { g.fillStyle = '#2c2a24'; g.fillRect( 0, 0, w, h ); g.fillStyle = '#d9cfb2'; g.font = '700 38px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText( 'ANALYZER 2', w / 2, 34 ); g.font = '22px Arial'; g.fillText( 'COUNTY PROPERTY', w / 2, 74 ); } ), room, - 0.085, 0.190, 0.2612, 0, { ...to, rough: 0.35 } );
	const led = live( add( new THREE.SphereGeometry( 0.0065, 14, 10 ), new THREE.MeshBasicMaterial( { color: new THREE.Color( 0.3, 0.12, 0.02 ) } ), 0.408, 0.316, 0.117, { ...to, cast: false } ) );
	// the carousel, under a smoked dome
	add( new THREE.CylinderGeometry( 0.185, 0.185, 0.014, 56 ), M.putty, - 0.215, 0.276, 0.02, to ); add( new THREE.CylinderGeometry( 0.166, 0.166, 0.006, 56 ), M.black, - 0.215, 0.284, 0.02, to ); const wheel = live( new THREE.Group() ); wheel.position.set( - 0.215, 0.288, 0.02 ); A.add( wheel ); add( new THREE.CylinderGeometry( 0.150, 0.150, 0.010, 48 ), M.enamel, 0, 0.012, 0, { to: wheel } ); add( new THREE.CylinderGeometry( 0.020, 0.028, 0.030, 20 ), M.chrome, 0, 0.026, 0, { to: wheel } );
	const tube = ( cap, fill, h = 0.075 ) => { const g = new THREE.Group(), r = 0.0078; add( new THREE.CylinderGeometry( r, r, h, 16 ), std( room, { color: 0xb8c4c0, roughness: 0.06, transparent: true, opacity: 0.42 } ), 0, 0, 0, { to: g } ); add( new THREE.CylinderGeometry( r * 0.86, r * 0.86, h * 0.62, 16 ), std( room, { color: fill, roughness: 0.25 } ), 0, - h * 0.17, 0, { to: g } ); add( new THREE.CylinderGeometry( r * 1.22, r * 1.22, 0.018, 16 ), std( room, { color: cap, roughness: 0.4 } ), 0, h / 2 + 0.004, 0, { to: g } ); return live( g ); };
	const slot = i => V3( Math.cos( i * Math.PI / 6 ) * 0.118, 0.040, Math.sin( i * Math.PI / 6 ) * 0.118 ); for ( let i = 0; i < 12; i ++ ) { const p = slot( i ), c = add( new THREE.CylinderGeometry( 0.0135, 0.0135, 0.004, 14 ), M.black, p.x, 0.0185, p.z, { to: wheel } ); c.castShadow = false; }
	const dome = live( add( new THREE.SphereGeometry( 0.176, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2 ), std( room, { color: 0x1c1712, roughness: 0.05, transparent: true, opacity: 0.30 } ), - 0.215, 0.285, 0.02, { ...to, cast: false } ) ); dome.scale.y = 0.62; dome.renderOrder = 4; const S = { 4: tube( 0xc0392b, 0xd4321f ), 5: tube( 0xc0392b, 0x3a0d10 ), 7: tube( 0xd9d3bd, 0xd9cfae, 0.050 ), 8: tube( 0x7a55a8, 0x2c0a0c ), 9: tube( 0x7a55a8, 0x4c0f12 ) }; for ( const i of [ 4, 5, 7, 8, 9 ] ) { S[ i ].position.copy( slot( { 4: 5, 5: 6, 7: 2, 8: 3, 9: 8 }[ i ] ) ); S[ i ].visible = i === 9; wheel.add( S[ i ] ); }
	// the paper. It comes up out of the slot, bends over the front, and keeps going: down the case, over the bench, onto the floor
	round( 0.110, 0.010, 0.030, 0.003, M.black, 0.075, 0.494, 0.02, to ); round( 0.104, 0.026, 0.004, 0.001, std( room, { color: 0x9aa29f, roughness: 0.1, transparent: true, opacity: 0.45 } ), 0.075, 0.507, 0.036, to );
	const PW = 0.076, path = [ [ 0.492, 0.024 ], [ 0.522, 0.030 ], [ 0.534, 0.058 ], [ 0.520, 0.094 ], [ 0.470, 0.128 ], [ 0.340, 0.142 ], [ 0.292, 0.166 ], [ 0.279, 0.215 ], [ 0.270, 0.262 ], [ 0.225, 0.284 ], [ 0.060, 0.290 ], [ 0.012, 0.306 ], [ 0.006, 0.330 ], [ - 0.030, 0.352 ], [ - 0.100, 0.362 ], [ - 0.70, 0.370 ], [ - 0.865, 0.385 ], [ - 0.888, 0.43 ], [ - 0.890, 0.62 ], [ - 0.888, 0.86 ] ].map( ( [ y, z ] ) => V3( 0, y, z ) ), PC = new THREE.CatmullRomCurve3( path, false, 'centripetal' ), PL = PC.getLength(), PN = 150, PMAX = 1.9;
	const strip = drawn( 256, 2048, () => {} ); strip.wrapT = THREE.RepeatWrapping; let printed = []; const typeset = lines => { printed = lines; strip.redraw( ( g, w, h ) => { g.fillStyle = '#efece0'; g.fillRect( 0, 0, w, h ); for ( let i = 0; i < 400; i ++ ) { g.fillStyle = `rgba(90,80,60,${ rnd() * 0.05 })`; g.fillRect( rnd() * w, rnd() * h, 2 + rnd() * 6, 1 ); } g.fillStyle = '#2a2a44'; g.font = '700 27px "Courier New", monospace'; g.textAlign = 'left'; const n = Math.floor( h / 34 ); for ( let i = 0; i < n; i ++ ) g.fillText( printed[ i % printed.length ] || '', 16, 28 + i * 34, w - 28 ); g.fillStyle = 'rgba(60,60,60,.35)'; for ( let y = 8; y < h; y += 20 ) { g.beginPath(); g.arc( 5, y, 2.4, 0, 7 ); g.arc( w - 5, y, 2.4, 0, 7 ); g.fill(); } } ); }; typeset( [ '' ] );
	const pg = new THREE.BufferGeometry(), pp = new Float32Array( ( PN + 1 ) * 6 ), pu = new Float32Array( ( PN + 1 ) * 4 ), pi_ = []; for ( let i = 0; i < PN; i ++ ) { const a = i * 2; pi_.push( a, a + 2, a + 1, a + 1, a + 2, a + 3 ); } pg.setAttribute( 'position', new THREE.BufferAttribute( pp, 3 ) ); pg.setAttribute( 'uv', new THREE.BufferAttribute( pu, 2 ) ); pg.setIndex( pi_ ); pg.computeVertexNormals(); const sheet = live( new THREE.Mesh( pg, std( room, { map: strip, roughness: 0.85, side: THREE.DoubleSide }, { through: 0.12, shine: false } ) ) ); sheet.castShadow = sheet.receiveShadow = true; sheet.frustumCulled = false; A.add( sheet );
	let paperLen = 0; const LUT = Array.from( { length: 401 }, ( _, i ) => PC.getPointAt( i / 400 ) ), feed = len => { paperLen = Math.min( PMAX, len ); const over = Math.max( 0, len - PMAX ); sheet.visible = len > 0.004; for ( let i = 0; i <= PN; i ++ ) { const s = paperLen * i / PN, f = Math.min( 1, s / PL ) * 400, a = LUT[ Math.floor( f ) ], b = LUT[ Math.min( 400, Math.floor( f ) + 1 ) ], t = f - Math.floor( f ), curl = 0.004 * Math.sin( s * 13 + 1 ) * Math.min( 1, s * 6 ), y = a.y + ( b.y - a.y ) * t, z = a.z + ( b.z - a.z ) * t, wob = s > 1.45 ? 0.016 * Math.sin( ( s - 1.45 ) * 26 ) : 0; for ( const e of [ 0, 1 ] ) { const j = ( i * 2 + e ) * 3; pp[ j ] = 0.075 + ( e - 0.5 ) * PW + curl + wob; pp[ j + 1 ] = y; pp[ j + 2 ] = z; pu[ ( i * 2 + e ) * 2 ] = e; pu[ ( i * 2 + e ) * 2 + 1 ] = 1 - ( len - s ) / 0.61; } } pg.attributes.position.needsUpdate = pg.attributes.uv.needsUpdate = true; pg.computeVertexNormals(); return over; }; feed( 0 );

	// samples waiting in a rack
	const rack = group( 5.60, top, 8.985, 0.12 ); round( 0.17, 0.012, 0.060, 0.003, M.white, 0, 0.006, 0, { to: rack } ); round( 0.17, 0.008, 0.060, 0.003, M.white, 0, 0.044, 0, { to: rack } ); for ( const x of [ - 0.08, 0.08 ] ) round( 0.008, 0.050, 0.056, 0.002, M.white, x, 0.025, 0, { to: rack } ); shade( 5.60, top, 8.985, 0.26, 0.14 ); const W8 = { 4: tube( 0xc0392b, 0xd4321f ), 5: tube( 0xc0392b, 0x3a0d10 ), 6: tube( 0x3b7d8c, 0xd8d8cc ), 7: tube( 0xd9d3bd, 0xd9cfae, 0.050 ), 8: tube( 0x7a55a8, 0x2c0a0c ) }; [ 4, 5, 6, 7, 8 ].forEach( ( i, j ) => { W8[ i ].position.set( - 0.062 + j * 0.031, i === 7 ? 0.044 : 0.052, 0 ); W8[ i ].visible = false; rack.add( W8[ i ] ); } );
	// the lamp over the bench
	const LB = V3( 5.36, 1.46, 9.02 ), axis = V3( - 0.60, - 0.78, - 0.10 ).normalize(); add( new THREE.CylinderGeometry( 0.055, 0.065, 0.03, 30 ), M.black, 5.80, top + 0.015, 9.33 ); shade( 5.80, top, 9.33, 0.22, 0.2 ); rod( [ 5.80, top + 0.02, 9.33 ], [ 5.94, 1.26, 9.30 ], 0.010, M.chrome ); rod( [ 5.94, 1.26, 9.30 ], [ 5.45, 1.57, 9.05 ], 0.010, M.chrome ); add( new THREE.SphereGeometry( 0.018, 16, 12 ), M.black, 5.94, 1.26, 9.30 );
	const hood = group( 0, 0, 0 ); hood.position.copy( LB ); hood.quaternion.setFromUnitVectors( V3( 0, - 1, 0 ), axis ); add( new THREE.CylinderGeometry( 0.036, 0.095, 0.115, 40, 1, true ), M.enamel, 0, 0, 0, { to: hood } ); add( new THREE.CylinderGeometry( 0.030, 0.036, 0.05, 24 ), M.black, 0, 0.080, 0, { to: hood } ); const inner = live( add( new THREE.CylinderGeometry( 0.034, 0.093, 0.114, 40, 1, true ), new THREE.MeshBasicMaterial( { side: THREE.BackSide } ), 0, - 0.0005, 0, { to: hood, cast: false } ) ), bulb = live( add( new THREE.SphereGeometry( 0.026, 20, 14 ), new THREE.MeshBasicMaterial(), 0, - 0.006, 0, { to: hood, cast: false } ) );
	// a film on the light box: one tooth
	const film = drawn( 460, 360, ( g, w, h ) => { g.fillStyle = '#dfeaf2'; g.fillRect( 0, 0, w, h ); g.fillStyle = '#0c1016'; g.fillRect( 62, 40, w - 124, h - 84 ); g.save(); g.beginPath(); g.rect( 62, 40, w - 124, h - 84 ); g.clip(); const bone = g.createLinearGradient( 0, 170, 0, 320 ); bone.addColorStop( 0, 'rgba(120,140,155,.25)' ); bone.addColorStop( 1, 'rgba(120,140,155,.62)' ); g.fillStyle = bone; g.beginPath(); g.moveTo( 62, 206 ); g.quadraticCurveTo( 150, 180, 196, 214 ); g.lineTo( 264, 214 ); g.quadraticCurveTo( 320, 180, 398, 206 ); g.lineTo( 398, 330 ); g.lineTo( 62, 330 ); g.fill(); for ( const [ x, s, a ] of [ [ 92, 0.95, 0.50 ], [ 230, 1, 1 ], [ 368, 0.95, 0.50 ] ] ) { g.save(); g.translate( x, 62 ); g.scale( s, 1 ); g.globalAlpha = a; g.filter = 'blur(1.4px)'; const body = () => { g.beginPath(); g.moveTo( - 33, 2 ); g.lineTo( 33, 0 ); g.quadraticCurveTo( 42, 44, 31, 92 ); g.quadraticCurveTo( 30, 150, 13, 218 ); g.quadraticCurveTo( 0, 240, - 13, 218 ); g.quadraticCurveTo( - 30, 150, - 31, 92 ); g.quadraticCurveTo( - 42, 44, - 33, 2 ); }; const tone = g.createLinearGradient( - 36, 0, 36, 0 ); tone.addColorStop( 0, '#cfdbe3' ); tone.addColorStop( 0.5, '#93a6b4' ); tone.addColorStop( 1, '#cfdbe3' ); g.fillStyle = tone; body(); g.fill(); g.fillStyle = '#f6fbfd'; g.beginPath(); g.moveTo( - 33, 2 ); g.lineTo( 33, 0 ); g.quadraticCurveTo( 42, 44, 31, 92 ); g.quadraticCurveTo( 30, 52, 17, 20 ); g.lineTo( - 17, 20 ); g.quadraticCurveTo( - 30, 52, - 31, 92 ); g.quadraticCurveTo( - 42, 44, - 33, 2 ); g.fill(); g.fillStyle = 'rgba(26,34,42,.84)'; g.beginPath(); g.moveTo( - 9, 46 ); g.quadraticCurveTo( 0, 38, 9, 46 ); g.quadraticCurveTo( 7, 120, 2.5, 214 ); g.lineTo( - 2.5, 214 ); g.quadraticCurveTo( - 7, 120, - 9, 46 ); g.fill(); g.restore(); } g.restore(); g.fillStyle = '#1b2430'; g.font = '700 20px Arial'; g.textAlign = 'left'; g.fillText( 'VOSS, E.   7', 66, 342 ); } );
	round( 0.52, 0.42, 0.055, 0.010, M.enamel, 6.42, 1.62, 9.470 ); const box = live( glow( 0.46, 0.36, film, 6.42, 1.62, 9.4415, Math.PI, R, 1.5 ) );
	// the telephone on the wall
	const wp = group( B.x0 + 0.012, 1.42, 8.42, Math.PI / 2 ), hold = group( 0, 0, 0, 0, wp ); round( 0.24, 0.32, 0.020, 0.008, M.black, 0, 0.045, 0.004, { to: wp } ); hold.rotation.x = Math.PI / 2; hold.position.set( 0, - 0.02, 0.012 ); const handset = phone( k, q, M, hold, true ), cord = live( coil( [ [ - 0.094, 0.098, 0.105 ], [ - 0.13, - 0.02, 0.10 ], [ - 0.12, - 0.30, 0.075 ], [ - 0.05, - 0.42, 0.065 ], [ 0.01, - 0.32, 0.055 ], [ 0.015, - 0.10, 0.045 ] ], 46, 0.0075, 0.0018, M.ivory, wp ) ), lamp = live( add( new THREE.SphereGeometry( 0.0115, 16, 12 ), new THREE.MeshBasicMaterial( { color: new THREE.Color( 0.10, 0.006, 0.004 ) } ), 0, 0.182, 0.014, { to: wp, cast: false } ) );
	// a cupboard with glass doors, a stool, a steel table, wiped down
	round( 0.90, 0.72, 0.30, 0.012, M.enamel, 7.42, 1.86, 9.34 ); for ( const x of [ 7.205, 7.635 ] ) { round( 0.405, 0.66, 0.012, 0.005, std( room, { color: 0x0e1514, roughness: 0.04 } ), x, 1.86, 9.186 ); for ( let j = 0; j < 5; j ++ ) add( new THREE.CylinderGeometry( 0.026, 0.026, 0.09 + rnd() * 0.05, 16 ), std( room, { color: [ 0x5a3a1c, 0xb9b7a6, 0x2f4d47 ][ j % 3 ], roughness: 0.2 } ), x - 0.15 + j * 0.075, 1.62 + 0.06, 9.176, { cast: false } ).visible = false; }
	add( new THREE.CylinderGeometry( 0.165, 0.165, 0.045, 36 ), M.black, 3.98, 0.62, 8.42 ); rod( [ 3.98, 0.10, 8.42 ], [ 3.98, 0.60, 8.42 ], 0.020, M.chrome ); for ( let i = 0; i < 5; i ++ ) { const a = i * 1.2566; rod( [ 3.98, 0.11, 8.42 ], [ 3.98 + Math.cos( a ) * 0.24, 0.05, 8.42 + Math.sin( a ) * 0.24 ], 0.013, M.chrome ); add( new THREE.SphereGeometry( 0.024, 12, 10 ), M.rubber, 3.98 + Math.cos( a ) * 0.24, 0.026, 8.42 + Math.sin( a ) * 0.24 ); } shade( 3.98, 0, 8.42, 0.66, 0.66 );
	{ const g = group( 7.02, 0, 7.52 ), t = { to: g }; round( 0.74, 0.030, 2.02, 0.012, M.steelV, 0, 0.87, 0, t ); for ( const s of [ - 1, 1 ] ) { round( 0.030, 0.050, 2.02, 0.010, M.steelV, s * 0.36, 0.895, 0, t ); round( 0.74, 0.050, 0.030, 0.010, M.steelV, 0, 0.895, s * 0.995, t ); } round( 0.24, 0.80, 0.52, 0.03, M.steelV, 0, 0.44, 0.1, t ); round( 0.46, 0.04, 0.80, 0.012, M.steelV, 0, 0.03, 0.1, t ); for ( let j = 0; j < 3; j ++ ) round( 0.44, 0.045, 0.34, 0.018, M.cloth, 0.03 + rnd() * 0.02, 0.913 + j * 0.044, - 0.58, t ).rotation.y = ( rnd() - 0.5 ) * 0.10; shade( 0, 0, 0.1, 1.1, 2.4, t ); }
	add( new THREE.CylinderGeometry( 0.10, 0.10, 0.006, 32 ), M.black, 5.55, 0.003, 7.45, { cast: false } ); for ( let j = - 3; j <= 3; j ++ ) block( 5.46, 5.64, 0.006, 0.009, 7.45 + j * 0.026 - 0.004, 7.45 + j * 0.026 + 0.004, M.chrome, 1, { cast: false } );
	// Ray's lab coat and cap, on a stand. In the dark, in the corner of your eye, it is not a coat
	const stand = group( 5.98, 0, 8.32, - 2.62 ); rod( [ 0, 0.02, 0 ], [ 0, 1.70, 0 ], 0.014, M.chrome, { to: stand } ); for ( let i = 0; i < 4; i ++ ) { const a = i * Math.PI / 2 + 0.5; rod( [ 0, 0.10, 0 ], [ Math.cos( a ) * 0.23, 0.02, Math.sin( a ) * 0.23 ], 0.011, M.chrome, { to: stand } ); rod( [ 0, 1.62, 0 ], [ Math.cos( a ) * 0.085, 1.675, Math.sin( a ) * 0.085 ], 0.006, M.chrome, { to: stand } ); } makeCoat( k, room, stand, { white: true } ); shade( 0, 0, 0, 0.62, 0.62, { to: stand } );
	// the switch, and a tube that has had enough
	round( 0.078, 0.120, 0.008, 0.004, M.ivory, 5.36, 1.22, 6.345 ); const toggle = live( round( 0.011, 0.026, 0.020, 0.004, M.ivory, 5.36, 1.22, 6.352 ) ); toggle.rotation.x = 0.5;
	round( 1.28, 0.055, 0.20, 0.012, M.enamel, 5.40, 2.555, 7.90, { cast: false } ); const strike = new THREE.MeshBasicMaterial( { color: 0x000000 } ); for ( const z of [ - 0.045, 0.045 ] ) { const t = live( add( new THREE.CylinderGeometry( 0.0135, 0.0135, 1.17, 10 ), strike, 5.40, 2.512, 7.90 + z, { cast: false } ) ); t.rotation.z = Math.PI / 2; }
	// the card for teeth, by the light box
	card( 0.40, 0.33, text( 760, 627, ( g, w, h ) => { paper( g, w, h, '#ece6d3' ); g.fillStyle = '#7b1d14'; g.fillRect( 0, 0, w, 88 ); g.fillStyle = '#f2ecda'; g.font = `46px ${ FONT }`; g.textAlign = 'center'; g.fillText( 'AGE FROM A TOOTH', w / 2, 60 ); g.fillStyle = '#23232a'; g.font = `32px ${ FONT }`; g.fillText( 'lower front tooth, root dentin only', w / 2, 138 ); g.strokeStyle = '#23232a'; g.lineWidth = 3; g.strokeRect( 46, 170, w - 92, 128 ); g.font = `52px ${ FONT }`; g.fillText( 'age = 964 y × X − 12.7 y', w / 2, 252, w - 130 ); g.font = `38px ${ FONT }`; g.fillText( 'X = ln[ (1 + D/L) / (1 − D/L) ]', w / 2, 366, w - 100 ); g.fillStyle = '#2a3a78'; g.font = `42px ${ HAND }`; g.save(); g.translate( w / 2, 462 ); g.rotate( - 0.03 ); g.fillText( 'The analyzer does the ln', 0, 0 ); g.fillText( 'for you. Good to about 3 years.  R.', 0, 58, w - 90 ); g.restore(); } ), room, 5.86, 1.60, 9.494, Math.PI, { rough: 0.5 } );

	const U = L.exam; U.uA.value[ 0 ].set( 4.85, 2.50, 7.90 ); U.uB.value[ 0 ].set( 5.95, 2.50, 7.90 ); U.uD.value[ 0 ].set( 0, - 1, 0, - 0.3 ); U.uA.value[ 1 ].copy( LB ).addScaledVector( axis, 0.02 ).add( V3( - 0.012 ) ); U.uB.value[ 1 ].copy( LB ).addScaledVector( axis, 0.02 ).add( V3( 0.012 ) ); U.uD.value[ 1 ].set( axis.x, axis.y, axis.z, 0.42 );
	U.uA.value[ 2 ].set( 6.27, 1.62, 9.42 ); U.uB.value[ 2 ].set( 6.57, 1.62, 9.42 ); U.uD.value[ 2 ].set( 0, 0, - 1, - 0.1 ); U.uA.value[ 3 ].set( 4.64, 1.29, 9.02 ); U.uB.value[ 3 ].set( 4.78, 1.29, 9.02 ); U.uD.value[ 3 ].set( 0, 0, - 1, - 0.15 ); U.uA.value[ 4 ].set( 4.35, 1.5, 6.10 ); U.uB.value[ 4 ].set( 4.95, 1.5, 6.10 ); U.uD.value[ 4 ].set( 0, - 0.1, 1, 0.1 ); U.uA.value[ 5 ].set( 3.35, 1.60, 8.40 ); U.uB.value[ 5 ].set( 3.35, 1.60, 8.44 ); U.uD.value[ 5 ].set( 1, 0, 0, - 0.2 );
	U.uBox.value[ 0 ].set( 3.58, 8.84, 7.30, 9.50 ); U.uTop.value[ 0 ] = top - 0.05; U.uBox.value[ 1 ].set( 6.65, 6.51, 7.39, 8.53 ); U.uTop.value[ 1 ] = 0.85;
	fuse( R ); return { M, LB, axis, inner, bulb, box, lcd, CRT, show, led, wheel, S, rack: W8, typeset, feed, handset, cord, lamp, toggle, strike, stand, at: V3( AX, 1.25, 8.95 ), slip: V3( AX - 0.075, 1.36, 9.05 ), phone: V3( 3.36, 1.46, 8.42 ), film: V3( 6.42, 1.62, 9.44 ), card: V3( 5.86, 1.60, 9.49 ), coat: V3( 5.98, 1.35, 8.32 ) };

}

// ---------------------------------------------------------------- the loading bay

// Out the far end of the cold room: a covered dock, open to the night, with one sodium lamp over the door.
// It is the only fresh air in the building, and in round four the ambulance backs up to it.
export const BAY = { x0: 9.5, x1: 15.8, z0: - 0.3, z1: 4.7, h: 3.5 };

export function buildBay( k ) {

	const { add, block, round, rod, card, std, text, T, FONT, L } = k, room = 'bay', B = BAY, q = { ...kit( k, room, B ), room }, { R, shade, coil, pipe, group, glow } = q;
	const M = {
		conc: std( room, { ...T.plaster, color: 0x8d8f86 }, { shine: false } ), floor: std( room, { ...T.quarry, color: 0x9aa09c } ), ceil: std( room, { ...T.ceil, color: 0x9a9c92 }, { shine: false } ),
		steel: std( room, { ...T.steel, metalness: 0.82 } ), dark: std( room, { ...T.steel, metalness: 0.8, color: 0x363a39 } ), chrome: std( room, { color: 0xc9cccd, metalness: 1, roughness: 0.16 } ),
		rubber: std( room, { color: 0x121312, roughness: 0.72 }, { shine: false } ), paint: std( room, { ...T.door, color: 0x7f9684 } ), rust: std( room, { color: 0x6b4a33, roughness: 0.78 } ),
		yellow: std( room, { color: 0xb8921f, roughness: 0.52 } ), white: std( room, { ...T.door } ), ivory: std( room, { color: 0xcfc7ae, roughness: 0.42 } ), black: std( room, { color: 0x15181a, roughness: 0.45 } ), night: new THREE.MeshBasicMaterial( { color: 0x05070a } )
	};
	const DOCK = 1.15; // how far the dock floor stands above the yard

	// shell: floor, roof, three walls. The fourth side is the night
	block( B.x0 - 0.2, B.x1, - 0.12, 0, B.z0, B.z1, M.floor, 3.6, { cast: false } ); block( B.x0 - 0.2, B.x1 + 0.3, B.h, B.h + 0.14, B.z0 - 0.2, B.z1 + 0.2, M.ceil, 2.4, { cast: false } );
	block( B.x0 - 0.2, B.x1 + 0.3, 0, B.h, B.z0 - 0.2, B.z0, M.conc, 2.2 ); block( B.x0 - 0.2, B.x1 + 0.3, 0, B.h, B.z1, B.z1 + 0.2, M.conc, 2.2 );
	// the morgue wall, with the doorway cut out of it
	for ( const [ a, b ] of [ [ B.z0, 1.42 ], [ 2.98, B.z1 ] ] ) block( B.x0 - 0.1, B.x0, 0, B.h, a, b, M.conc, 2.2 ); block( B.x0 - 0.1, B.x0, 2.22, B.h, 1.42, 2.98, M.conc, 2.2 );
	for ( const z of [ 1.36, 2.98 ] ) block( B.x0 - 0.02, B.x0 + 0.04, 0, 2.28, z, z + 0.06, M.steel, 1 ); block( B.x0 - 0.02, B.x0 + 0.04, 2.22, 2.28, 1.36, 3.04, M.steel, 1 );
	// a painted line along the dock, and the drop to the yard
	block( B.x1 - 0.30, B.x1, 0, 0.004, B.z0, B.z1, M.yellow, 1, { cast: false } ); block( B.x1, B.x1 + 0.16, - DOCK, 0, B.z0 - 0.2, B.z1 + 0.2, M.conc, 1.6 );
	for ( const z of [ 0.35, 1.25, 3.55, 4.45 ] ) round( 0.17, 0.30, 0.22, 0.03, M.rubber, B.x1 + 0.10, - 0.42, z ); // bumpers
	block( B.x1 + 0.16, B.x1 + 11, - DOCK - 0.12, - DOCK, B.z0 - 6, B.z1 + 6, M.conc, 3.0, { cast: false } ); // the yard, far enough to vanish in the fog
	{ const n = add( new THREE.PlaneGeometry( 40, 14 ), M.night, B.x1 + 11, 4, 2.2, { cast: false } ); n.rotation.y = - Math.PI / 2; n.receiveShadow = false; n.renderOrder = 1; }

	// steps down to the yard, and a rail
	for ( let i = 0; i < 4; i ++ ) { const y = - 0.26 * ( i + 1 ); block( B.x1 - 0.02, B.x1 + 0.34, y, y + 0.26, 4.02 + i * 0.30, 4.62, M.conc, 1.2 ); }
	for ( const z of [ 3.98, 4.64 ] ) { rod( [ B.x1 + 0.05, 0, z ], [ B.x1 + 0.05, 1.04, z ], 0.021, M.steel ); rod( [ B.x1 + 1.22, - DOCK, z ], [ B.x1 + 1.22, - DOCK + 1.04, z ], 0.021, M.steel ); rod( [ B.x1 + 0.05, 1.02, z ], [ B.x1 + 1.22, - DOCK + 1.02, z ], 0.019, M.steel, { n: 10 } ); }
	rod( [ B.x1 - 0.02, 1.02, 3.98 ], [ B.x1 - 0.02, 1.02, 0.1 ], 0.019, M.steel, { n: 10 } ); for ( const z of [ 0.2, 1.4, 2.6, 3.9 ] ) rod( [ B.x1 - 0.02, 0, z ], [ B.x1 - 0.02, 1.04, z ], 0.021, M.steel );

	// the sodium lamp over the door: a wire cage, warm and buzzing. And a second one down the bay that died years ago
	const lampAt = ( x, z, dead ) => {
		const g = group( x, 2.72, z ); round( 0.26, 0.10, 0.22, 0.03, M.rust, 0, 0.09, 0, { to: g } ); rod( [ 0, 0.14, 0 ], [ 0, 0.02, - 0.10 ], 0.016, M.rust, { to: g } );
		const bowl = add( new THREE.CylinderGeometry( 0.055, 0.16, 0.14, 26, 1, true ), M.rust, 0, - 0.03, 0, { to: g } ); bowl.material.side = THREE.DoubleSide;
		for ( let i = 0; i < 9; i ++ ) { const a = i / 9 * Math.PI * 2; rod( [ Math.cos( a ) * 0.055, - 0.03, Math.sin( a ) * 0.055 ], [ Math.cos( a ) * 0.165, - 0.17, Math.sin( a ) * 0.165 ], 0.0045, M.dark, { to: g, n: 6 } ); }
		add( new THREE.TorusGeometry( 0.165, 0.005, 6, 26 ), M.dark, 0, - 0.17, 0, { to: g } ).rotation.x = Math.PI / 2;
		const bulb = add( new THREE.SphereGeometry( 0.055, 18, 14 ), new THREE.MeshBasicMaterial( { color: 0x000000 } ), 0, - 0.10, 0, { to: g, cast: false } ); bulb.scale.y = 1.5; bulb.userData.live = true; return { bulb, dead };
	};
	const sodium = lampAt( B.x0 + 0.42, 2.2, false ), far = lampAt( 13.6, 1.1, true );

	// the telephone by the door: a steel box with a handset on a hook
	const P = group( B.x0 + 0.10, 1.38, 3.42, Math.PI / 2 ); round( 0.22, 0.34, 0.11, 0.012, M.ivory, 0, 0, 0, { to: P } ); round( 0.18, 0.045, 0.012, 0.004, M.black, 0, 0.11, 0.058, { to: P } );
	card( 0.145, 0.090, text( 300, 190, ( g, w, h ) => { g.fillStyle = '#d8d2bc'; g.fillRect( 0, 0, w, h ); g.fillStyle = '#23232a'; g.font = `30px ${ FONT }`; g.textAlign = 'center'; g.fillText( 'DIAL 9 FIRST', w / 2, 46 ); g.font = `26px ${ FONT }`; g.fillText( 'COUNTY LINE', w / 2, 92 ); g.fillStyle = '#7b1d14'; g.font = `34px ${ FONT }`; g.fillText( 'EMERGENCY 911', w / 2, 148 ); } ), room, 0, - 0.055, 0.057, 0, { to: P, rough: 0.4 } );
	const hook = group( - 0.145, 0.055, 0.02, 0, P ); const handset = live( new THREE.Group() ); handset.position.set( - 0.155, 0.02, 0.035 ); P.add( handset );
	pipe( [ [ 0, 0.14, 0 ], [ 0.012, 0.075, 0 ], [ 0.012, - 0.075, 0 ], [ 0, - 0.14, 0 ] ], 0.0135, M.black, handset, 20 ); for ( const s of [ - 1, 1 ] ) { const c = add( new THREE.CylinderGeometry( 0.026, 0.032, 0.036, 24 ), M.black, 0.026, s * 0.148, 0, { to: handset } ); c.rotation.z = - s * 0.12; }
	const cord = live( coil( [ [ - 0.02, - 0.16, 0 ], [ - 0.07, - 0.26, 0.02 ], [ - 0.03, - 0.34, 0.04 ], [ 0.03, - 0.26, 0.02 ] ], 16, 0.010, 0.0022, M.black, P ) );
	for ( const y of [ 0.10, - 0.10 ] ) rod( [ - 0.118, y, 0.055 ], [ - 0.085, y, 0.055 ], 0.008, M.chrome, { to: P } );

	// the things a bay collects
	const reel = group( B.x0 + 0.30, 1.52, 0.42 ); { const c = add( new THREE.CylinderGeometry( 0.30, 0.30, 0.20, 28, 1, true ), M.rust, 0, 0, 0, { to: reel } ); c.rotation.z = Math.PI / 2; for ( const x of [ - 0.11, 0.11 ] ) add( new THREE.CylinderGeometry( 0.34, 0.34, 0.012, 28 ), M.rust, x, 0, 0, { to: reel } ).rotation.z = Math.PI / 2; }
	for ( let i = 0; i < 5; i ++ ) { const t_ = add( new THREE.TorusGeometry( 0.31 + i * 0.012, 0.016, 7, 26 ), M.dark, B.x0 + 0.30, 1.52, 0.42 + ( i - 2 ) * 0.035 ); t_.rotation.y = Math.PI / 2; }
	for ( let i = 0; i < 6; i ++ ) { const x = 11.1 + ( i % 3 ) * 0.04, z = 3.72 + Math.floor( i / 3 ) * 1.18; round( 1.12, 0.145, 0.96, 0.012, M.rust, x, 0.075 + ( i % 3 ) * 0.145, z ); } // pallets
	round( 0.60, 1.02, 0.60, 0.03, M.dark, 12.5, 0.51, 0.38 ); shade( 12.5, 0, 0.38, 1.1, 1.1 ); // a skip
	for ( const x of [ 10.6, 14.2 ] ) { round( 0.16, 0.86, 0.16, 0.03, M.yellow, x, 0.43, 0.14 ); shade( x, 0, 0.14, 0.4, 0.4 ); } // bollards
	{ const d = add( new THREE.CylinderGeometry( 0.13, 0.13, 0.006, 28 ), M.dark, 12.2, 0.003, 2.3, { cast: false } ); for ( let j = - 3; j <= 3; j ++ ) block( 12.11, 12.29, 0.006, 0.009, 2.3 + j * 0.030 - 0.004, 2.3 + j * 0.030 + 0.004, M.chrome, 1, { cast: false } ); }
	// the bay number, painted big on the back wall, and a sign
	card( 1.5, 1.5, text( 300, 300, ( g, w, h ) => { g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect( 0, 0, w, h ); g.fillStyle = '#c9c3a8'; g.font = '700 260px "Oswald", "Arial Narrow", Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.globalAlpha = 0.5; g.fillText( '2', w / 2, h / 2 + 10 ); } ), room, 12.8, 1.9, B.z0 + 0.012, 0, { rough: 0.9, transparent: true } );
	card( 0.76, 0.26, text( 600, 200, ( g, w, h ) => { g.fillStyle = '#17241f'; g.fillRect( 0, 0, w, h ); g.strokeStyle = '#e4dfca'; g.lineWidth = 6; g.strokeRect( 14, 14, w - 28, h - 28 ); g.fillStyle = '#e4dfca'; g.font = '600 58px "Oswald", "Arial Narrow", sans-serif'; g.textAlign = 'center'; g.fillText( 'NO IDLING', w / 2, 82 ); g.font = '600 40px "Oswald", sans-serif'; g.fillText( 'ENGINES OFF', w / 2, 142 ); } ), room, 11.4, 2.18, B.z1 - 0.012, Math.PI, { rough: 0.5 } );

	// what the shader lights the bay with
	const U = L.bay;
	U.uA.value[ 0 ].set( B.x0 + 0.40, 2.56, 2.10 ); U.uB.value[ 0 ].set( B.x0 + 0.44, 2.56, 2.30 ); U.uD.value[ 0 ].set( 0.34, - 0.94, 0, - 0.78 ); // the sodium lamp, tipped down the bay
	U.uA.value[ 1 ].set( 10.2, 3.42, 1.2 ); U.uB.value[ 1 ].set( 11.4, 3.42, 3.2 ); U.uD.value[ 1 ].set( 0, - 1, 0, - 0.4 ); // what the roof throws back down
	U.uA.value[ 2 ].set( B.x0 - 0.1, 1.5, 1.6 ); U.uB.value[ 2 ].set( B.x0 - 0.1, 1.5, 2.8 ); U.uD.value[ 2 ].set( 1, 0, 0, - 0.3 ); // light out of the cold room
	U.uA.value[ 3 ].set( B.x1 + 9, 5.2, - 4 ); U.uB.value[ 3 ].set( B.x1 + 9, 5.2, 9 ); U.uD.value[ 3 ].set( - 1, - 0.2, 0, - 0.9 ); // a light somewhere out in the yard
	U.uBox.value[ 0 ].set( 10.9, 3.4, 11.6, 5.0 ); U.uTop.value[ 0 ] = 0.46;
	fuse( R );
	return { M, sodium, far, handset, cord, phone: V3( B.x0 + 0.16, 1.44, 3.42 ), door: V3( B.x0, 1.1, 2.2 ), edge: V3( B.x1 - 0.5, 0, 2.2 ), DOCK };

}

// ---------------------------------------------------------------- the capnograph
// A hand-held end-tidal CO2 monitor off the crash cart in the exam room: a grey
// brick with a green trace and a sampling line you put at somebody's mouth.
// It lives in the cold room from four o'clock, and it is the last instrument
// in the building that gets a reading nobody wants to believe.

export function buildCapno( k, to ) {

	const { add, block, round, rod, std } = k;
	const g = new THREE.Group(); g.visible = false; live( g ); to.add( g );
	const shell = std( 'cold', { color: 0x4a4e4c, roughness: 0.62 } ), dark = std( 'cold', { color: 0x1b1d1c, roughness: 0.5 } ), rubber = std( 'cold', { color: 0x23241f, roughness: 0.9 } );
	// the body: 150 x 95 x 42 mm, with a rubber bumper down each long side
	round( 0.180, 0.046, 0.116, 0.009, shell, 0, 0.023, 0, { to: g } );
	for ( const x of [ - 0.092, 0.092 ] ) round( 0.010, 0.040, 0.118, 0.004, rubber, x, 0.022, 0, { to: g } );
	// the screen, and the trace on it
	const face = drawn( 300, 190, () => {} ), lit = new THREE.MeshBasicMaterial( { map: face, color: new THREE.Color( 2.6, 2.9, 2.6 ), side: THREE.DoubleSide } );
	block( - 0.086, 0.086, 0.040, 0.0475, - 0.056, 0.056, dark, 1, { to: g } );
	const scr = live( add( new THREE.PlaneGeometry( 0.150, 0.094 ), lit, 0, 0.0492, 0.004, { to: g, cast: false } ) ); scr.receiveShadow = false; scr.rotation.x = - Math.PI / 2; scr.renderOrder = 3;
	let wave = [], et = 0, ticks = 0;
	const paint = () => face.redraw( ( c, w, h ) => {
		c.fillStyle = '#0a2416'; c.fillRect( 0, 0, w, h ); { const q = c.createRadialGradient( w / 2, h / 2, 10, w / 2, h / 2, w * 0.6 ); q.addColorStop( 0, 'rgba(60,190,110,.34)' ); q.addColorStop( 1, 'rgba(20,70,40,0)' ); c.fillStyle = q; c.fillRect( 0, 0, w, h ); }
		c.strokeStyle = 'rgba(120,230,160,.26)'; c.lineWidth = 1; for ( let y = 28; y < h; y += 26 ) { c.beginPath(); c.moveTo( 0, y ); c.lineTo( w, y ); c.stroke(); }
		c.fillStyle = '#c8ffdc'; c.shadowColor = '#5dff96'; c.shadowBlur = 8; c.font = '700 22px "Courier New", monospace'; c.textAlign = 'left'; c.fillText( 'EtCO\u2082', 8, 22 );
		c.textAlign = 'right'; c.font = '700 30px "Courier New", monospace'; c.fillText( et ? String( et ) : '--', w - 44, 26 ); c.font = '700 16px "Courier New", monospace'; c.fillText( 'mmHg', w - 6, 24 );
		c.textAlign = 'left'; c.font = '700 19px "Courier New", monospace'; c.fillText( String( ticks ).padStart( 2, '0' ) + ' s', 8, h - 8 ); c.shadowBlur = 0;
		c.strokeStyle = '#b6ffd0'; c.shadowColor = '#5dff96'; c.shadowBlur = 12; c.lineWidth = 3.6; c.beginPath();
		const y0 = h - 22, span = h - 70; for ( let i = 0; i < wave.length; i ++ ) { const x = 8 + i / 119 * ( w - 16 ), y = y0 - wave[ i ] * span; i ? c.lineTo( x, y ) : c.moveTo( x, y ); }
		c.stroke(); c.shadowBlur = 0;
	} );
	for ( let i = 0; i < 120; i ++ ) wave.push( 0 ); paint();
	// the sampling line: a thin clear tube on the end of it
	const line = std( 'cold', { color: 0xc9cdc6, roughness: 0.3, transparent: true, opacity: 0.6 } );
	const tip = new THREE.Group(); live( tip ); g.add( tip );
	rod( [ 0, 0.023, 0.058 ], [ - 0.01, 0.014, 0.125 ], 0.0035, line, { to: tip } );
	return Object.assign( g, {
		// k = 0..1 along a breath; call it every frame while counting
		breath( k ) { const v = k <= 0 ? 0 : Math.max( 0, Math.sin( Math.PI * Math.min( 1, k ) ) ** 0.55 ); wave.shift(); wave.push( v ); et = Math.round( v * 4 ); paint(); },
		idle() { wave.shift(); wave.push( 0 ); paint(); },
		count( s ) { ticks = s; paint(); },
		clear() { wave = new Array( 120 ).fill( 0 ); et = 0; ticks = 0; paint(); }
	} );

}
