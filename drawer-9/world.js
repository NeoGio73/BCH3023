// The county morgue: the hallway, the cold room, and (in rooms.js) the office and the exam room. Metres; x runs along the row of drawers, z = 0 is the drawer wall.
// Tubes are lit in the shader, so each one can be switched on its own. The flashlight is a real shadow-casting light.

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { paint, tiles, plaster, steel, painted, cotton, wood, fogged, drawn, paper, rnd } from './tex.js';
import { makeSheet, makeHand, makeFigure } from './body.js';
import { buildOffice, buildExam, buildBay, buildCapno, fuse, OFFICE, EXAM, BAY } from './rooms.js';
import { createPost } from './post.js';

export const TIERS = {
	ultra: { label: 'Ultra', h: 1080, aa: 4, shadow: 2048, fog: 1.5, steps: 18, dpr: 2, bloom: 5 },
	high: { label: 'High', h: 800, aa: 4, shadow: 1024, fog: 2, steps: 14, dpr: 2, bloom: 5 },
	medium: { label: 'Medium', h: 600, aa: 2, shadow: 1024, fog: 2, steps: 9, dpr: 1.5, bloom: 4 },
	low: { label: 'Low', h: 420, aa: 0, shadow: 512, fog: 3, steps: 7, dpr: 1, bloom: 3 }
};

const V3 = ( x = 0, y = 0, z = 0 ) => new THREE.Vector3( x, y, z ), NL = 6;
export const DX = i => 1.0 + ( i - 1 ) * 0.95; // the middle of drawer i
export const COLD = { x0: 0.3, x1: 9.4, z0: 0, z1: 4.0, h: 2.85 }, HALL = { x0: - 9, x1: 9.6, z0: 4.2, z1: 6.2, h: 2.6 };
const OPEN = { x0: 0.5, x1: 1.6, h: 2.1 }; // the doorway between them
export { OFFICE, EXAM, BAY }; export const zone = p => p.z < 4.1 ? ( p.x > 9.45 ? 'bay' : 'cold' ) : p.z < 6.27 ? 'hall' : p.x < 0 ? 'office' : 'exam'; // which room a point is in
const TRAY_Y = 0.80, OUT = 1.13, IN = - 1.02;

export function createWorld( canvas ) {

	const renderer = new THREE.WebGLRenderer( { canvas, antialias: false, powerPreference: 'high-performance' } );
	renderer.autoClear = true; renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.setClearColor( 0x000000, 1 );
	renderer.setOpaqueSort( ( p, q ) => p.renderOrder - q.renderOrder || p.z - q.z ); // nearest first, walls and floors last: less is painted twice
	const scene = new THREE.Scene(), ROOM = { cold: new THREE.Group(), hall: new THREE.Group(), office: new THREE.Group(), exam: new THREE.Group(), bay: new THREE.Group() }, camera = new THREE.PerspectiveCamera( 60, 1.6, 0.05, 40 ); scene.add( camera, ...Object.values( ROOM ) );

	// ---------------------------------------------------------------- light

	const group = ( box, probe ) => ( { uA: { value: Array.from( { length: NL }, () => V3() ) }, uB: { value: Array.from( { length: NL }, () => V3() ) }, uC: { value: Array.from( { length: NL }, () => V3() ) },
		uMin: { value: V3( box.x0, 0, box.z0 ) }, uMax: { value: V3( box.x1, box.h, box.z1 ) }, uProbe: { value: probe }, uAmb: { value: V3() }, uEnv: { value: 0 } } );
	const shaped = ( box, probe ) => Object.assign( group( box, probe ), { uD: { value: Array.from( { length: NL }, () => new THREE.Vector4( 0, - 1, 0, - 2 ) ) }, uBox: { value: Array.from( { length: 3 }, () => new THREE.Vector4( 99, 99, 99, 99 ) ) }, uTop: { value: [ 0, 0, 0 ] } } ); // the small rooms: each light can be aimed, and a desk or a bench keeps it off the floor
	const L = { cold: group( COLD, V3( 4.4, 1.45, 2.3 ) ), hall: group( HALL, V3( - 1.2, 1.35, 5.2 ) ), office: shaped( OFFICE, V3( - 7.0, 1.30, 7.70 ) ), exam: shaped( EXAM, V3( 5.0, 1.35, 7.90 ) ), bay: shaped( BAY, V3( 11.5, 1.50, 2.20 ) ) }, shared = { uTray: { value: [ new THREE.Vector4( DX( 2 ), IN, 0, 0 ), new THREE.Vector4( DX( 3 ), IN, 0, 0 ) ] }, uTime: { value: 0 } };
	const TUBES = [ [ 1.35, 'cold' ], [ 3.65, 'cold' ], [ 5.95, 'cold' ], [ 8.25, 'cold' ], [ - 6.0, 'hall' ], [ - 2.6, 'hall' ], [ 1.0, 'hall' ], [ 4.6, 'hall' ], [ 8.0, 'hall' ] ].map( ( [ x, room ], i ) => ( { x, room, i, level: 0, now: 0, dead: i > 6 } ) );
	const WHITE = V3( 0.90, 1.0, 0.93 ), WARM = V3( 1.0, 0.58, 0.24 ), RED = V3( 1.0, 0.07, 0.03 );
	TUBES.forEach( t => { const cold = t.room === 'cold', k = cold ? t.i : t.i - 4, y = cold ? 2.60 : 2.46, z = cold ? 2.35 : 5.2; if ( k > 2 && ! cold ) return; L[ t.room ].uA.value[ k ].set( t.x - 0.55, y, z ); L[ t.room ].uB.value[ k ].set( t.x + 0.55, y, z ); } );
	L.hall.uA.value[ 3 ].set( 9.35, 2.25, 5.0 ); L.hall.uB.value[ 3 ].set( 9.35, 2.25, 5.4 ); // exit sign
	L.hall.uA.value[ 4 ].set( - 7.35, 1.5, 6.32 ); L.hall.uB.value[ 4 ].set( - 6.95, 1.5, 6.32 ); // the office lamp, through its door
	L.hall.uA.value[ 5 ].set( 0.7, 1.4, 3.95 ); L.hall.uB.value[ 5 ].set( 1.4, 1.4, 3.95 ); // the cold room's light, coming out through its door
	L.cold.uA.value[ 4 ].set( 0.7, 1.5, 4.3 ); L.cold.uB.value[ 4 ].set( 1.4, 1.5, 4.3 ); // and the hallway's, going in
	L.cold.uA.value[ 5 ].set( 4.70, 2.05, 0.10 ); L.cold.uB.value[ 5 ].set( 4.76, 2.05, 0.10 ); // the pilot lamp

	const torch = new THREE.SpotLight( 0xfff1dc, 60, 16, 0.42, 0.75, 1.7 ); torch.castShadow = true; torch.shadow.mapSize.set( 1024, 1024 ); torch.shadow.camera.near = 0.15; torch.shadow.camera.far = 14; torch.shadow.bias = - 0.0006; torch.shadow.normalBias = 0.012; torch.shadow.radius = 3; scene.add( torch, torch.target );
	torch.map = drawn( 256, 256, ( g, w ) => { const q = g.createRadialGradient( w / 2, w / 2, 0, w / 2, w / 2, w / 2 ); q.addColorStop( 0, '#fff' ); q.addColorStop( 0.20, '#fffaf0' ); q.addColorStop( 0.34, '#cfc4b2' ); q.addColorStop( 0.40, '#a79c8c' ); q.addColorStop( 0.47, '#b9ae9c' ); q.addColorStop( 0.60, '#5e574e' ); q.addColorStop( 0.80, '#29251f' ); q.addColorStop( 1, '#0b0a08' ); g.fillStyle = q; g.fillRect( 0, 0, w, w ); } );

	// ---------------------------------------------------------------- materials: three's standard one, with the tubes, soft corners and true reflections added

	const PARS = `varying vec3 vWP;
uniform vec3 uA[${ NL }]; uniform vec3 uB[${ NL }]; uniform vec3 uC[${ NL }]; uniform vec3 uMin, uMax, uProbe, uAmb; uniform float uEnv; uniform vec4 uTray[2];
#ifdef SHAPED
uniform vec4 uD[${ NL }], uBox[3]; uniform float uTop[3]; float cone( int i, vec3 d ) { return smoothstep( uD[ i ].w, uD[ i ].w + .38, dot( - normalize( d ), uD[ i ].xyz ) ); }
#else
#define cone( i, d ) 1.
#endif
vec3 tubeLight( vec3 p, vec3 n ) { vec3 s = vec3( 0. ); for ( int i = 0; i < ${ NL }; i ++ ) { if ( uC[ i ].x + uC[ i ].y < 1e-4 ) continue; for ( int k = 0; k < 2; k ++ ) { vec3 d = mix( uA[ i ], uB[ i ], k == 0 ? .22 : .78 ) - p; float q = dot( d, d ); s += uC[ i ] * .5 * cone( i, d ) * max( 0., dot( n, d ) / sqrt( q ) * .92 + .08 ) / ( q + .06 ); } } return s; }
vec3 tubeShine( vec3 p, vec3 n, vec3 v, float rough, vec3 f0 ) { vec3 s = vec3( 0. ), r = reflect( - v, n ); float a = max( rough * rough, .004 ), nv = max( dot( n, v ), .05 ); for ( int i = 0; i < ${ NL }; i ++ ) { if ( uC[ i ].x + uC[ i ].y < 1e-4 ) continue; vec3 A = uA[ i ] - p, d = uB[ i ] - uA[ i ]; float rd = dot( r, d ), t = clamp( ( dot( r, A ) * rd - dot( A, d ) ) / max( dot( d, d ) - rd * rd, 1e-4 ), 0., 1. ); vec3 l = A + d * t; float q = dot( l, l ), D_ = sqrt( q ); l /= D_; float nl = dot( n, l ); if ( nl <= 0. ) continue; vec3 h = normalize( l + v ); float nh = max( dot( n, h ), 0. ), vh = max( dot( v, h ), 0. ), a1 = clamp( a + .30 / D_, 0., 1. ), a2 = a * a, dd = nh * nh * ( a2 - 1. ) + 1., k = ( rough + 1. ) * ( rough + 1. ) / 8.;
	s += uC[ i ] * cone( i, l ) * nl / ( q + .06 ) * min( a2 / ( 3.1416 * dd * dd ), 60. ) * ( a / a1 ) * ( f0 + ( 1. - f0 ) * pow( clamp( 1. - vh, 0., 1. ), 5. ) ) / ( 4. * ( nl * ( 1. - k ) + k ) * ( nv * ( 1. - k ) + k ) ); } return min( s, vec3( 30. ) ); }
float corners( vec3 p, vec3 n ) { vec3 a = max( p - uMin, 0. ), b = max( uMax - p, 0. ), w = 1. - abs( n ), o = w * ( exp( - a / .30 ) + exp( - b / .30 ) ); float k = 1. - .42 * min( 1.3, o.x + o.y + o.z );
#ifdef SHAPED
	for ( int i = 0; i < 3; i ++ ) { vec2 c = min( p.xz - uBox[ i ].xy, uBox[ i ].zw - p.xz ); k *= 1. - .80 * smoothstep( - .10, .24, min( c.x, c.y ) ) * step( p.y, uTop[ i ] ); } return k; }
#else
	for ( int i = 0; i < 2; i ++ ) { vec4 t = uTray[ i ]; float under = smoothstep( .52, .16, abs( p.x - t.x ) ) * smoothstep( t.y + 1.30, t.y + .85, p.z ) * step( p.y, .74 ) * smoothstep( .05, .5, t.y ); k *= 1. - .72 * under * ( .35 + .65 * max( n.y, 0. ) ); } return k; }
#endif
`;
	const patch = ( m, room, { through = 0, shine = true } = {} ) => {

		m.userData.room = room; m.envMap = envs[ room ].texture; m.envMapIntensity = 1; const U = L[ room ]; if ( U.uD ) m.defines.SHAPED = '';
		m.onBeforeCompile = s => {

			Object.assign( s.uniforms, U, shared );
			s.vertexShader = s.vertexShader.replace( '#include <common>', '#include <common>\nvarying vec3 vWP;' ).replace( '#include <project_vertex>', '#include <project_vertex>\nvWP = ( modelMatrix * vec4( transformed, 1. ) ).xyz;' );
			s.fragmentShader = s.fragmentShader.replace( '#include <common>', `#include <common>\n${ PARS }` )
				.replace( '#include <envmap_physical_pars_fragment>', THREE.ShaderChunk.envmap_physical_pars_fragment.replace( 'reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );', 'reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix ); { vec3 q = clamp( vWP, uMin + .02, uMax - .02 ), r = reflectVec + 1e-5, h = max( ( uMin - q ) / r, ( uMax - q ) / r ); reflectVec = normalize( q + r * min( min( h.x, h.y ), h.z ) - uProbe ); }' ) )
				.replace( '#include <lights_fragment_end>', `vec3 wN = normalize( ( vec4( normal, 0. ) * viewMatrix ).xyz ); float soft_ = corners( vWP, wN ); vec3 tl = tubeLight( vWP, wN )${ through ? ` + ${ through.toFixed( 2 ) } * tubeLight( vWP, - wN )` : '' };
irradiance += ( tl + uAmb * ( .75 + .25 * wN.y ) ) * soft_; iblIrradiance *= .45 * uEnv * soft_; radiance = ( radiance * uEnv + uAmb * 1.4 ) * mix( 1., soft_, .7 );${ shine ? ' reflectedLight.directSpecular += tubeShine( vWP, wN, normalize( cameraPosition - vWP ), material.roughness, material.specularColorBlended ) * soft_;' : '' }
#include <lights_fragment_end>` );

		};
		m.customProgramCacheKey = () => `d9${ through }${ shine }${ U.uD ? 's' : '' }`; ( mats[ room ] ||= [] ).push( m ); return m;

	};
	const pmrem = new THREE.PMREMGenerator( renderer ), blank = new THREE.Scene(), envs = Object.fromEntries( Object.keys( ROOM ).map( r => [ r, pmrem.fromScene( blank, 0, 0.1, 10, { size: 128 } ) ] ) );
	const mats = {}, std = ( room, o, q ) => patch( new THREE.MeshStandardMaterial( o ), room, q );
	const T = {
		wall: paint( 512, tiles( 8, { base: [ 0.80, 0.81, 0.76 ], grout: [ 0.62, 0.60, 0.53 ], gw: 0.026, bevel: 0.035, rough: 0.12, dirt: 0.45, vary: 0.035 } ), { bump: 1.5 } ),
		green: paint( 512, tiles( 8, { base: [ 0.46, 0.60, 0.51 ], grout: [ 0.46, 0.47, 0.41 ], gw: 0.028, bevel: 0.04, rough: 0.10, dirt: 0.42, vary: 0.08 } ), { bump: 1.6 } ),
		quarry: paint( 512, tiles( 8, { base: [ 0.30, 0.31, 0.31 ], check: [ 0.34, 0.345, 0.335 ], grout: [ 0.19, 0.19, 0.18 ], gw: 0.032, bevel: 0.05, rough: 0.14, dirt: 0.55, vary: 0.12, tilt: 0.3 } ), { bump: 1.9 } ),
		lino: paint( 512, tiles( 4, { base: [ 0.60, 0.58, 0.50 ], check: [ 0.17, 0.23, 0.20 ], grout: [ 0.12, 0.12, 0.11 ], gw: 0.012, bevel: 0.02, rough: 0.20, dirt: 0.75, vary: 0.07, crack: 0.12, tilt: 0.25 } ), { bump: 1.2 } ),
		plaster: paint( 512, plaster( [ 0.70, 0.68, 0.58 ] ), { bump: 0.62 } ), ceil: paint( 512, plaster( [ 0.64, 0.64, 0.60 ], 0.3 ), { bump: 0.5 } ), steel: paint( 512, steel( 0.80 ), { bump: 0.42 } ), steelV: paint( 512, steel( 0.79, false ), { bump: 0.42 } ), door: paint( 512, painted( [ 0.80, 0.81, 0.76 ] ), { bump: 0.5 } ), cloth: paint( 512, cotton(), { bump: 0.5 } ), wood: paint( 512, wood( [ 0.60, 0.385, 0.215 ] ), { bump: 0.6 } ), fog: paint( 256, fogged(), { bump: 1.6 } )
	};
	const M = {
		wall: std( 'cold', { ...T.wall } ), quarry: std( 'cold', { ...T.quarry } ), ceilC: std( 'cold', { ...T.ceil }, { shine: false } ), steel: std( 'cold', { ...T.steel, metalness: 0.84 } ), steelV: std( 'cold', { ...T.steelV, metalness: 0.84 } ), dark: std( 'cold', { ...T.steel, metalness: 0.8, color: 0x3a3b3c } ), chrome: std( 'cold', { color: 0xc9cccd, metalness: 1, roughness: 0.13 } ), rubber: std( 'cold', { color: 0x131313, roughness: 0.7 }, { shine: false } ), enamel: std( 'cold', { ...T.door } ), sheet: std( 'cold', { ...T.cloth, side: THREE.DoubleSide, color: 0xd9d9d9 }, { through: 0.10, shine: false } ), skin: std( 'cold', { vertexColors: true, roughness: 0.46 } ), white: std( 'cold', { color: 0xd8d8d2, roughness: 0.4 } ), wool: std( 'cold', { ...T.cloth, side: THREE.DoubleSide, color: 0x565d68, normalScale: new THREE.Vector2( 1.2, 1.2 ) }, { shine: false } ),
		green: std( 'hall', { ...T.green } ), lino: std( 'hall', { ...T.lino } ), plaster: std( 'hall', { ...T.plaster }, { shine: false } ), ceilH: std( 'hall', { ...T.ceil }, { shine: false } ), trim: std( 'hall', { color: 0x20302a, roughness: 0.3 } ), enamelH: std( 'hall', { ...T.door } ), steelH: std( 'hall', { ...T.steelV, metalness: 1 } ), wood: std( 'hall', { ...T.door, color: 0x6b4a30 } ), pipe: std( 'hall', { color: 0x6d6a5c, roughness: 0.55 } ), clothH: std( 'hall', { ...T.cloth, side: THREE.DoubleSide }, { shine: false } ), blackH: std( 'hall', { color: 0x050505, roughness: 0.16 } ), chromeH: std( 'hall', { color: 0xb9bbb8, metalness: 1, roughness: 0.18 } )
	};

	// ---------------------------------------------------------------- building blocks

	const solid = [], add = ( g, m, x = 0, y = 0, z = 0, o = {} ) => { const k = new THREE.Mesh( g, m ); k.position.set( x, y, z ); k.castShadow = o.cast ?? true; k.receiveShadow = true; ( o.to || ROOM[ m.userData.room || zone( { x, z } ) ] ).add( k ); return k; };
	// uvs in metres, taken from where the surface is, so tile runs true round every corner
	const metric = ( g, size, off = [ 0, 0, 0 ] ) => { const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for ( let i = 0; i < p.count; i ++ ) { const x = p.getX( i ) + off[ 0 ], y = p.getY( i ) + off[ 1 ], z = p.getZ( i ) + off[ 2 ], ax = Math.abs( n.getX( i ) ), ay = Math.abs( n.getY( i ) ), az = Math.abs( n.getZ( i ) ); if ( ay > ax && ay > az ) u.setXY( i, x / size, z / size ); else if ( ax > az ) u.setXY( i, z / size, y / size ); else u.setXY( i, x / size, y / size ); } return g; };
	const block = ( x0, x1, y0, y1, z0, z1, m, size = 1.2, o ) => { const c = [ ( x0 + x1 ) / 2, ( y0 + y1 ) / 2, ( z0 + z1 ) / 2 ], k = add( metric( new THREE.BoxGeometry( x1 - x0, y1 - y0, z1 - z0 ), size, c ), m, ...c, o ); if ( Math.max( x1 - x0, y1 - y0, z1 - z0 ) > 2.5 ) k.renderOrder = 1; return k; };
	const round = ( w, h, d, r, m, x, y, z, o ) => add( metric( new RoundedBoxGeometry( w, h, d, 3, r ), 1 ), m, x, y, z, o );
	const rod = ( a, b, r, m, o = {} ) => { const d = V3( ...b ).sub( V3( ...a ) ), k = add( new THREE.CylinderGeometry( r, r, d.length(), o.n || 14 ), m, ...V3( ...a ).addScaledVector( d, 0.5 ).toArray(), o ); k.quaternion.setFromUnitVectors( V3( 0, 1, 0 ), d.normalize() ); return k; };
	const card = ( w, h, tex, room, x, y, z, ry = 0, o = {} ) => { const k = add( new THREE.PlaneGeometry( w, h ), std( room, { map: tex, roughness: o.rough ?? 0.75 }, { shine: ( o.rough ?? 0.75 ) < 0.6 } ), x, y, z, { cast: false, ...o } ); k.rotation.y = ry; return k; };

	const FONT = '"Special Elite", "Courier New", monospace', HAND = '"Kalam", "Segoe Print", cursive', texts = [];
	const text = ( w, h, f, o ) => { const t = drawn( w, h, f, o ); texts.push( () => t.redraw( f ) ); return t; };

	// ---------------------------------------------------------------- the cold room

	block( 0.1, 9.6, - 0.1, 0, 0, 4.1, M.quarry, 1.2, { cast: false } ); block( 0.1, 9.6, COLD.h, COLD.h + 0.1, - 0.1, 4.1, M.ceilC, 2.4, { cast: false } );
	block( 0.2, 0.3, 0, 2.85, 0, 4.0, M.wall ); for ( const [ a, b ] of [ [ 0, 1.42 ], [ 2.98, 4.0 ] ] ) block( 9.4, 9.5, 0, 2.85, a, b, M.wall ); block( 9.4, 9.5, 2.22, 2.85, 1.42, 2.98, M.wall );
	for ( const z of [ 1.36, 2.98 ] ) block( 9.36, 9.42, 0, 2.28, z, z + 0.06, M.steelV, 1 ); block( 9.36, 9.42, 2.22, 2.28, 1.36, 3.04, M.steelV, 1 );
	block( 0.3, OPEN.x0, 0, 2.85, 4.0, 4.1, M.wall ); block( OPEN.x1, 9.4, 0, 2.85, 4.0, 4.1, M.wall ); block( OPEN.x0, OPEN.x1, OPEN.h, 2.85, 4.0, 4.1, M.wall );
	for ( const x of [ OPEN.x0 - 0.05, OPEN.x1 ] ) block( x, x + 0.05, 0, OPEN.h + 0.05, 3.93, 4.26, M.steelV, 1 ); block( OPEN.x0 - 0.05, OPEN.x1 + 0.05, OPEN.h, OPEN.h + 0.05, 3.93, 4.26, M.steelV, 1 );

	// the bank of drawers: panels, posts between the openings, nine doors
	const B0 = 0.60, B1 = 1.42; block( 0.3, 9.4, B1, 2.30, - 0.08, 0.02, M.steel, 1.4 ); block( 0.3, 9.4, 0.12, B0, - 0.08, 0.02, M.steel, 1.4 ); block( 0.3, 9.4, 0, 0.12, - 0.08, - 0.01, M.rubber ); block( 0.3, 9.4, 2.30, 2.85, - 0.1, 0.0, M.wall );
	for ( const y of [ 0.12, B0, B1, 2.30 ] ) block( 0.3, 9.4, y - 0.006, y + 0.006, 0.018, 0.026, M.dark, 1 );
	for ( let i = 0; i <= 9; i ++ ) { const a = i ? DX( i ) + 0.40 : 0.3, b = i < 9 ? DX( i + 1 ) - 0.40 : 9.4; block( a, b, B0, B1, - 0.08, 0.02, M.steelV, 1 ); }
	const NAMES = [ null, [ 'LOCKED', 'out of service' ], [ 'DUNN, Walter', '81 · hospital' ], [ 'CASTELL, Irene', '71 · home' ], [ 'REYES, Martin', '44 · cabin' ], [ '', 'empty' ], [ 'HALE, Thomas', 'marsh' ], [ 'VOSS, Edith', 'age unknown' ], [ 'OKAFOR, Daniel', '58 · roadside' ], [ 'UNKNOWN', 'found on the beach' ] ];
	const plate = i => text( 256, 160, ( g, w, h ) => { g.fillStyle = '#10201b'; g.fillRect( 0, 0, w, h ); g.strokeStyle = '#d9d6c4'; g.lineWidth = 7; g.strokeRect( 12, 12, w - 24, h - 24 ); g.fillStyle = '#eae6d2'; g.font = '700 118px "Oswald", "Arial Narrow", Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText( i, w / 2, h / 2 + 8 ); } );
	const label = i => text( 420, 190, ( g, w, h ) => { paper( g, w, h, i === 9 ? '#efe9da' : '#e4dbc2' ); g.strokeStyle = 'rgba(40,40,60,.35)'; g.lineWidth = 2; for ( const y of [ 82, 142 ] ) { g.beginPath(); g.moveTo( 22, y ); g.lineTo( w - 22, y ); g.stroke(); } g.fillStyle = '#26262c'; g.textAlign = 'left'; const [ a, b ] = NAMES[ i ]; g.font = `46px ${ FONT }`; g.fillText( a, 24, 72, w - 48 ); g.font = `34px ${ HAND }`; g.fillStyle = '#2a3a78'; g.fillText( b, 26, 132, w - 48 ); } );
	const drawers = [ null ];
	for ( let i = 1; i <= 9; i ++ ) {

		const pivot = new THREE.Group(); pivot.position.set( DX( i ) - 0.44, 0, 0.03 ); ROOM.cold.add( pivot ); const to = { to: pivot }, cx = 0.44, y = ( B0 + B1 ) / 2;
		round( 0.86, 0.80, 0.075, 0.018, M.steelV, cx, y, 0.045, to ); round( 0.80, 0.74, 0.02, 0.008, M.steel, cx, y, 0.085, to ); block( 0.03, 0.85, B0 + 0.03, B1 - 0.03, 0.0, 0.010, M.rubber, 1, to );
		for ( const h of [ B0 + 0.16, B1 - 0.16 ] ) { round( 0.13, 0.055, 0.03, 0.010, M.chrome, 0.075, h, 0.10, to ); rod( [ 0.012, h - 0.05, 0.095 ], [ 0.012, h + 0.05, 0.095 ], 0.014, M.chrome, to ); }
		const latch = new THREE.Group(); latch.position.set( 0.775, y - 0.02, 0.10 ); pivot.add( latch ); round( 0.075, 0.17, 0.035, 0.012, M.chrome, 0.775, y - 0.02, 0.10, to ); rod( [ 0, 0, 0.012 ], [ 0, 0, 0.055 ], 0.016, M.chrome, { to: latch } ); round( 0.036, 0.235, 0.024, 0.011, M.chrome, 0, - 0.088, 0.062, { to: latch } );
		card( 0.15, 0.094, plate( i ), 'cold', 0.245, y + 0.25, 0.0975, 0, { ...to, rough: 0.25 } );
		round( 0.245, 0.125, 0.010, 0.004, M.chrome, 0.480, y + 0.25, 0.097, to ); card( 0.225, 0.102, label( i ), 'cold', 0.480, y + 0.25, 0.1035, 0, to );
		const d = { i, pivot, latch, open: 0, out: 0, turn: 0 }; drawers.push( d );
		if ( [ 2, 3, 4, 6, 7, 8, 9 ].includes( i ) ) { // these open: a steel liner on the inside of the door, and a dark steel box behind it
			round( 0.74, 0.68, 0.010, 0.004, M.steelV, cx, y, - 0.004, to ); if ( i === 9 ) { const f = add( new THREE.PlaneGeometry( 0.725, 0.665 ), std( 'cold', { ...T.fog, metalness: 0.30 } ), cx, y, - 0.0096, { ...to, cast: false } ); f.rotation.y = Math.PI; } // hers is wet. None of the others are
			const x0 = DX( i ) - 0.40, x1 = DX( i ) + 0.40; block( x0 - 0.02, x0, B0, B1, - 2.2, - 0.06, M.dark ); block( x1, x1 + 0.02, B0, B1, - 2.2, - 0.06, M.dark ); block( x0, x1, B0 - 0.02, B0, - 2.2, - 0.06, M.dark ); block( x0, x1, B1, B1 + 0.02, - 2.2, - 0.06, M.dark ); block( x0, x1, B0, B1, - 2.24, - 2.2, M.dark );
		}

	}
	// trays: a pan on rollers, a sheet, and whoever is under it
	const tag = ( a, b, c ) => text( 300, 560, ( g, w, h ) => { paper( g, w, h, '#dcc394' ); g.fillStyle = '#2b2116'; g.beginPath(); g.arc( w / 2, 46, 17, 0, 7 ); g.fill(); g.textAlign = 'center'; g.font = `38px ${ FONT }`; g.fillText( a, w / 2, 128, w - 40 ); g.strokeStyle = 'rgba(60,40,20,.5)'; g.lineWidth = 2; for ( const y of [ 150, 250, 350, 450 ] ) { g.beginPath(); g.moveTo( 24, y ); g.lineTo( w - 24, y ); g.stroke(); } g.font = `36px ${ HAND }`; g.fillStyle = '#22336e'; b.forEach( ( t, i ) => g.fillText( t, w / 2, 236 + i * 100, w - 40 ) ); g.fillStyle = '#7b1d14'; g.font = `30px ${ FONT }`; g.fillText( c, w / 2, 520, w - 40 ); } );
	function tray( i, opt, words, cap = 0xc8981c, flip = false, blood = 0x6a1410 ) {

		const g = new THREE.Group(); g.position.set( DX( i ), TRAY_Y, IN ); ROOM.cold.add( g ); const to = { to: g }, w = 0.335, l = 1.03;
		block( - w, w, - 0.02, 0, - l, l, M.steelV, 1, to ); for ( const s of [ - 1, 1 ] ) { rod( [ s * w, 0.012, - l ], [ s * w, 0.012, l ], 0.014, M.chrome, to ); block( s * w - 0.018, s * w + 0.018, - 0.075, - 0.025, - l, l, M.steel, 1, to ); } rod( [ - w, 0.012, l ], [ w, 0.012, l ], 0.014, M.chrome, to ); rod( [ - 0.16, - 0.055, l + 0.035 ], [ 0.16, - 0.055, l + 0.035 ], 0.013, M.chrome, to ); for ( const s of [ - 0.16, 0.16 ] ) rod( [ s, - 0.055, l ], [ s, - 0.055, l + 0.035 ], 0.011, M.chrome, to );
		const sheet = makeSheet( M.sheet, opt ); if ( flip ) sheet.scale.x = - 1; g.add( sheet ); const t = card( 0.075, 0.14, tag( ...words ), 'cold', 0.10, 0.085, l + 0.055, 0, { ...to, cast: true } ); t.material.side = THREE.DoubleSide; t.rotation.set( - 0.10, 0.10, 0.05 ); const string = rod( [ 0.10, 0.150, l + 0.052 ], [ 0.085, 0.235, l - 0.055 ], 0.0016, M.white, to );
		// the sample, already drawn: one small capped tube in a clip on the rail
		const vial = new THREE.Group(); vial.position.set( 0.352, 0.02, 0.62 ); g.add( vial ); round( 0.022, 0.045, 0.034, 0.005, M.chrome, 0, 0.005, 0, { to: vial } ); rod( [ 0.012, - 0.03, 0 ], [ 0.012, 0.055, 0 ], 0.0085, std( 'cold', { color: 0xbfc7bb, roughness: 0.08, transparent: true, opacity: 0.75 } ), { to: vial } ); rod( [ 0.012, - 0.026, 0 ], [ 0.012, 0.030, 0 ], 0.0072, std( 'cold', { color: blood, roughness: 0.22 } ), { to: vial } ); rod( [ 0.012, 0.052, 0 ], [ 0.012, 0.074, 0 ], 0.0105, std( 'cold', { color: cap, roughness: 0.4 } ), { to: vial } );
		return { g, sheet, tag: t, vial };

	}
	drawers[ 2 ].tray = tray( 2, { seed: 0.3 }, [ 'DUNN, W.', [ 'Pronounced', '12:00 noon', 'Dr. Ames' ], 'DRAWER 2' ] ); drawers[ 3 ].tray = tray( 3, { seed: 0.7, s: 0.93, arm: true }, [ 'CASTELL, I.', [ 'Found 8:15 a.m.', 'at home', 'Time unknown' ], 'DRAWER 3' ] );
	drawers[ 4 ].tray = tray( 4, { seed: 5.1 }, [ 'REYES, M.', [ 'Found Thursday', 'at his cabin', 'Sheriff’s case' ], 'DRAWER 4' ], 0xc0392b, false, 0xd4321f );
	drawers[ 6 ].tray = tray( 6, { seed: 1.9 }, [ 'HALE, T.', [ 'Found Tuesday', 'in the marsh', 'since September' ], 'DRAWER 6' ], 0x3b7d8c, true ); drawers[ 7 ].tray = tray( 7, { seed: 2.6, s: 0.93 }, [ 'VOSS, E.', [ 'Name sewn', 'in her coat', 'Age unknown' ], 'DRAWER 7' ], 0xd9d3bd ); drawers[ 8 ].tray = tray( 8, { seed: 3.7 }, [ 'OKAFOR, D.', [ 'Found 12:20 a.m.', 'yesterday', 'Roadside' ], 'DRAWER 8' ], 0x7a55a8 ); drawers[ 9 ].tray = tray( 9, { seed: 4.4, s: 0.93, crease: 0.45 }, [ 'UNKNOWN', [ 'Found 4:10 p.m.', 'on the beach', 'K⁺ 3.2 at 5:45' ], 'DRAWER 9' ], 0x7a55a8, true );
	// her hair is still wet, and the paramedics left a line in
	{ const g = drawers[ 9 ].tray.g, hair = std( 'cold', { color: 0x130b07, roughness: 0.24 } ); for ( let i = 0; i < 153; i ++ ) { const j = i % 9, a = rnd() - 0.5, b = rnd() - 0.5, c = rnd() - 0.5, z0 = - 0.93 + j * 0.029, out = 0.010 * Math.sin( j * 2.6 ), tip = z0 + 0.020 * Math.sin( j * 2.3 ) + 0.012, len = 0.45 + 0.070 * Math.sin( j * 1.9 + 0.6 ) - 0.10 * Math.abs( c ), bow = 0.014 * Math.sin( j * 1.3 ), kink = 0.006 * Math.sin( j * 4.1 + i * 0.03 ); // wet hair: nine locks, each drawn to a point
			add( new THREE.TubeGeometry( new THREE.CatmullRomCurve3( [ V3( 0.340, - 0.030, z0 + a * 0.034 ), V3( 0.368 + b * 0.010, - 0.100, z0 + a * 0.036 ), V3( 0.400 + out + b * 0.020, - 0.185, z0 + bow + a * 0.034 ), V3( 0.414 + out + kink + b * 0.017, - 0.185 - ( len - 0.185 ) * 0.40, z0 - bow + a * 0.027 ), V3( 0.408 + out - kink + b * 0.010, - 0.185 - ( len - 0.185 ) * 0.75, z0 + bow * 0.5 + a * 0.013 ), V3( 0.404 + out + b * 0.002, - len, tip + a * 0.003 ) ] ), 24, 0.0011 + rnd() * 0.0012, 4 ), hair, 0, 0, 0, { to: g } ); }
		add( new THREE.TubeGeometry( new THREE.CatmullRomCurve3( [ V3( 0.26, 0.05, - 0.10 ), V3( 0.335, 0.045, - 0.08 ), V3( 0.372, - 0.01, - 0.06 ), V3( 0.376, - 0.09, 0.0 ), V3( 0.372, - 0.06, 0.09 ), V3( 0.366, 0.0, 0.13 ) ] ), 40, 0.0024, 8 ), std( 'cold', { color: 0xc9d2cf, roughness: 0.10 } ), 0, 0, 0, { to: g } ); round( 0.016, 0.030, 0.012, 0.004, std( 'cold', { color: 0x2f6fae, roughness: 0.3 } ), 0.366, 0.012, 0.135, { to: g } ); }
	// her arm. It hinges at the edge of the tray, under the hem
	const arm = new THREE.Group(); arm.position.set( 0.388, - 0.006, - 0.24 ); arm.visible = false; drawers[ 3 ].tray.g.add( arm ); const hand = makeHand( M.skin ); hand.position.y = - 0.262; hand.rotation.y = - 0.95; arm.add( hand );

	// up high: louvres, a dial, a pilot lamp, the fans
	for ( let k = 0; k < 2; k ++ ) for ( let j = 0; j < 9; j ++ ) { const q = round( 0.95, 0.030, 0.05, 0.006, M.steel, 2.6 + k * 4.4, 1.66 + j * 0.055, 0.04 ); q.rotation.x = 0.6; } for ( let k = 0; k < 2; k ++ ) block( 2.12 + k * 4.4, 3.08 + k * 4.4, 1.62, 2.14, 0.018, 0.022, M.rubber );
	const dial = text( 256, 256, ( g, w ) => { g.fillStyle = '#e8e4d4'; g.beginPath(); g.arc( 128, 128, 126, 0, 7 ); g.fill(); g.strokeStyle = '#1c1c1c'; g.fillStyle = '#1c1c1c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 24px Arial'; for ( let c = - 10; c <= 20; c += 2 ) { const a = 2.36 + ( c + 10 ) / 30 * 4.71, m = c % 10 === 0; g.lineWidth = m ? 6 : 3; g.beginPath(); g.moveTo( 128 + Math.cos( a ) * 112, 128 + Math.sin( a ) * 112 ); g.lineTo( 128 + Math.cos( a ) * ( m ? 90 : 99 ), 128 + Math.sin( a ) * ( m ? 90 : 99 ) ); g.stroke(); if ( m ) g.fillText( c, 128 + Math.cos( a ) * 70, 128 + Math.sin( a ) * 70 ); } g.font = '20px Arial'; g.fillText( '°C', 128, 178 ); } );
	{ const k = add( new THREE.CylinderGeometry( 0.115, 0.115, 0.03, 40 ), M.chrome, 4.35, 1.90, 0.035 ); k.rotation.x = Math.PI / 2; const f = add( new THREE.CircleGeometry( 0.100, 40 ), std( 'cold', { map: dial, roughness: 0.4 } ), 4.35, 1.90, 0.0515, { cast: false } ); f.receiveShadow = true; const a = 2.36 + 14 / 30 * 4.71, n = block( - 0.004, 0.004, - 0.014, 0.074, 0, 0.002, M.rubber, 1, { cast: false } ); n.geometry.translate( 0, 0.030, 0 ); n.position.set( 4.35, 1.90, 0.054 ); n.rotation.z = - ( a - 4.712 ); }
	const pilot = add( new THREE.SphereGeometry( 0.016, 16, 12 ), new THREE.MeshBasicMaterial( { color: new THREE.Color( 3.2, 0.9, 0.12 ) } ), 4.73, 1.90, 0.035, { cast: false } ); add( new THREE.CylinderGeometry( 0.026, 0.026, 0.02, 20 ), M.chrome, 4.73, 1.90, 0.028 ).rotation.x = Math.PI / 2;
	const fans = []; round( 1.5, 0.42, 0.42, 0.02, M.enamel, 7.55, 2.58, 0.34 ); for ( const x of [ 7.2, 7.9 ] ) { const f = new THREE.Group(); f.position.set( x, 2.58, 0.565 ); ROOM.cold.add( f ); fans.push( f ); for ( let b = 0; b < 4; b ++ ) { const q = round( 0.075, 0.15, 0.006, 0.003, M.dark, 0, 0.082, 0, { to: f } ); q.geometry.rotateY( 0.5 ); const h = new THREE.Group(); h.add( q ); h.rotation.z = b * Math.PI / 2; f.add( h ); } const r = add( new THREE.TorusGeometry( 0.175, 0.010, 8, 40 ), M.chrome, x, 2.58, 0.565 ); r.castShadow = false; for ( let j = - 2; j <= 2; j ++ ) rod( [ x - Math.sqrt( 0.03 - ( j * 0.058 ) ** 2 ), 2.58 + j * 0.058, 0.585 ], [ x + Math.sqrt( 0.03 - ( j * 0.058 ) ** 2 ), 2.58 + j * 0.058, 0.585 ], 0.003, M.chrome, { cast: false, n: 6 } ); }
	rod( [ 0.3, 2.70, 0.22 ], [ 6.8, 2.70, 0.22 ], 0.028, M.white ); rod( [ 0.3, 2.62, 0.16 ], [ 6.8, 2.62, 0.16 ], 0.018, M.chrome ); for ( const x of [ 1.6, 4.0, 6.2 ] ) round( 0.03, 0.16, 0.13, 0.006, M.dark, x, 2.70, 0.19 );

	// the wall you turn your back on the drawers to read
	const K = text( 640, 860, ( g, w, h ) => { paper( g, w, h, '#ece6d3' ); g.fillStyle = '#7b1d14'; g.fillRect( 0, 0, w, 92 ); g.fillStyle = '#f2ecda'; g.font = `44px ${ FONT }`; g.textAlign = 'center'; g.fillText( 'TIME SINCE DEATH', w / 2, 62 ); g.fillStyle = '#23232a'; g.font = `33px ${ FONT }`; g.fillText( 'from potassium, eye fluid only', w / 2, 148 ); g.strokeStyle = '#23232a'; g.lineWidth = 3; g.strokeRect( 46, 186, w - 92, 262 ); g.font = `40px ${ FONT }`; g.fillText( 'hours =', w / 2, 246 ); g.font = `50px ${ FONT }`; g.fillText( '2.58 × [K⁺]', w / 2, 324 ); g.fillText( '− 9.30', w / 2, 398 ); g.font = `30px ${ FONT }`; g.fillText( '[K⁺] in mmol/L', w / 2, 500 ); g.fillText( '2.58 has units h·L/mmol', w / 2, 546 ); g.fillText( '9.30 has units h', w / 2, 592 ); g.fillStyle = '#2a3a78'; g.font = `40px ${ HAND }`; g.save(); g.translate( w / 2, 690 ); g.rotate( - 0.035 ); g.fillText( 'Approximate! Within a', 0, 0 ); g.fillText( 'few hours. Check it', 0, 48 ); g.fillText( 'against the tag.  R.', 0, 96 ); g.restore(); } );
	const facing = Math.PI; round( 0.56, 0.74, 0.02, 0.006, M.dark, 3.55, 1.52, 3.985 ); card( 0.52, 0.70, K, 'cold', 3.55, 1.52, 3.973, facing, { rough: 0.35 } );
	const sheetTex = drawn( 600, 780, () => {} ), rows = { 2: '', 3: '', 9: '3.2 mmol/L ?' }, page = { title: 'Round 1 · 10 p.m.', foot: 'can’t be right. recheck it   —R.', list: [ [ 2, 'Dunn' ], [ 3, 'Castell' ], [ 9, 'Unknown' ] ] };
	function log() { sheetTex.redraw( ( g, w, h ) => { paper( g, w, h, '#f0ecdf' ); g.fillStyle = '#23232a'; g.textAlign = 'left'; g.font = `38px ${ FONT }`; g.fillText( 'NIGHT SHEET', 34, 66 ); g.font = `26px ${ FONT }`; g.fillText( page.title, 34, 106 ); const H = 570 / page.list.length; g.strokeStyle = 'rgba(35,35,60,.55)'; g.lineWidth = 2; page.list.forEach( ( [ n, name ], i ) => { const y = 150 + i * H; g.strokeRect( 30, y, w - 60, H - 16 ); g.fillStyle = '#23232a'; g.font = `60px ${ FONT }`; g.fillText( n, 52, y + H * 0.42 ); g.font = `34px ${ FONT }`; g.fillText( name, 130, y + H * 0.34 ); g.font = `40px ${ HAND }`; g.fillStyle = n === 9 ? '#8a2317' : '#2a3a78'; g.fillText( rows[ n ] || '', 130, y + H * 0.70, w - 190 ); } ); g.fillStyle = '#8a2317'; g.font = `30px ${ HAND }`; g.fillText( page.foot, 60, 742, w - 90 ); } ); }
	log(); texts.push( log ); round( 0.40, 0.54, 0.012, 0.004, M.enamel, 4.42, 1.46, 3.99 ); card( 0.365, 0.475, sheetTex, 'cold', 4.42, 1.445, 3.980, facing ); round( 0.13, 0.04, 0.03, 0.008, M.chrome, 4.42, 1.705, 3.975 );
	// the light timer: wind it, and it ticks the room back into the dark
	const timerTex = text( 256, 330, ( g, w ) => { g.fillStyle = '#d5d2c4'; g.fillRect( 0, 0, w, 330 ); g.fillStyle = '#1b1b1b'; g.textAlign = 'center'; g.font = '700 30px Arial'; g.fillText( 'LIGHTS', w / 2, 40 ); g.textBaseline = 'middle'; g.font = '700 19px Arial'; for ( let m = 0; m < 60; m += 5 ) { const a = - Math.PI / 2 + m / 60 * Math.PI * 2, c = [ Math.cos( a ), Math.sin( a ) ]; g.lineWidth = 3; g.beginPath(); g.moveTo( w / 2 + c[ 0 ] * 82, 180 + c[ 1 ] * 82 ); g.lineTo( w / 2 + c[ 0 ] * 92, 180 + c[ 1 ] * 92 ); g.stroke(); g.fillText( m, w / 2 + c[ 0 ] * 108, 180 + c[ 1 ] * 108 ); } g.font = '700 20px Arial'; g.fillText( 'MINUTES', w / 2, 312 ); } );
	round( 0.15, 0.20, 0.03, 0.006, M.chrome, 2.10, 1.34, 3.985 ); card( 0.135, 0.174, timerTex, 'cold', 2.10, 1.34, 3.968, facing, { rough: 0.3 } ); const knob = new THREE.Group(); knob.position.set( 2.10, 1.334, 3.955 ); knob.rotation.y = Math.PI; ROOM.cold.add( knob ); { const c = add( new THREE.CylinderGeometry( 0.034, 0.040, 0.03, 28 ), M.rubber, 0, 0, 0, { to: knob } ); c.rotation.x = Math.PI / 2; block( - 0.004, 0.004, 0, 0.036, 0.012, 0.018, M.white, 1, { to: knob } ); }
	round( 1.7, 0.035, 0.52, 0.008, M.steelV, 6.6, 0.90, 3.70 ); for ( const [ a, b ] of [ [ 5.82, 3.48 ], [ 7.38, 3.48 ], [ 5.82, 3.92 ], [ 7.38, 3.92 ] ] ) rod( [ a, 0, b ], [ a, 0.89, b ], 0.018, M.chrome ); round( 1.55, 0.02, 0.44, 0.005, M.steelV, 6.6, 0.28, 3.70 ); for ( let j = 0; j < 5; j ++ ) round( 0.46 - rnd() * 0.02, 0.05, 0.34 - rnd() * 0.02, 0.018, M.sheet, 6.1 + rnd() * 0.02, 0.945 + j * 0.049, 3.70 ).rotation.y = ( rnd() - 0.5 ) * 0.08;
	const roll = new THREE.Group(); roll.position.set( 6.56, 0.982, 3.68 ); roll.userData.live = true; ROOM.cold.add( roll ); { const c = add( new THREE.CylinderGeometry( 0.066, 0.066, 0.40, 30 ), M.wool, 0, 0, 0, { to: roll } ); c.rotation.x = Math.PI / 2; for ( const z of [ - 0.12, 0.12 ] ) { const r = add( new THREE.TorusGeometry( 0.0675, 0.004, 6, 30 ), M.rubber, 0, 0, z, { to: roll } ); } }
	const blanket = makeSheet( M.wool, { seed: 4.4, s: 0.93, over: true, crease: 0.45 } ); blanket.scale.x = - 1; blanket.visible = false; drawers[ 9 ].tray.g.add( blanket ); const lead = add( new THREE.CylinderGeometry( 1, 1, 0.665, 26 ), M.wool, 0, 0, 0, { to: drawers[ 9 ].tray.g } ); lead.rotation.z = Math.PI / 2; lead.visible = false;
	const unroll = k => { blanket.visible = k > 0.001; lead.visible = k > 0.001 && k < 0.999; const [ u, h ] = blanket.spread( k ), r = 0.012 + 0.052 * Math.sqrt( Math.max( 0, 1 - k ) ); lead.scale.set( r, 1, r ); lead.position.set( 0, h + r * 0.8, u ); }; round( 0.24, 0.10, 0.12, 0.004, M.enamel, 6.85, 0.97, 3.80 ); round( 0.30, 0.16, 0.22, 0.01, M.dark, 7.18, 0.99, 3.74 );
	{ const g = add( new THREE.CylinderGeometry( 0.10, 0.10, 0.006, 32 ), M.dark, 4.9, 0.003, 2.45, { cast: false } ); for ( let j = - 3; j <= 3; j ++ ) block( 4.9 - 0.09, 4.9 + 0.09, 0.006, 0.009, 2.45 + j * 0.026 - 0.004, 2.45 + j * 0.026 + 0.004, M.chrome, 1, { cast: false } ); }
	// the door to the loading bay
	const far = new THREE.Group(); far.position.set( 9.40, 0, 2.95 ); scene.add( far ); { const to = { to: far }; round( 0.09, 2.2, 1.5, 0.02, M.enamel, - 0.04, 1.10, - 0.75, to ); for ( const y of [ 0.5, 1.7 ] ) round( 0.03, 0.09, 0.62, 0.01, M.chrome, - 0.10, y, - 0.35, to ); rod( [ - 0.13, 1.10, - 1.33 ], [ - 0.13, 1.10, - 0.93 ], 0.018, M.chrome, to ); round( 0.05, 0.26, 0.036, 0.014, M.chrome, - 0.13, 1.04, - 0.60, to ); } card( 0.62, 0.12, text( 620, 120, ( g, w, h ) => { g.fillStyle = '#c6c7bd'; g.fillRect( 0, 0, w, h ); g.fillStyle = '#7b1d14'; g.font = '700 76px "Oswald", "Arial Narrow", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText( 'LOADING BAY', w / 2, h / 2 + 5 ); } ), 'cold', - 0.088, 1.46, - 0.75, - Math.PI / 2, { rough: 0.3, to: far } );

	// ---------------------------------------------------------------- the hallway

	block( - 9.1, 9.7, - 0.1, 0, 4.1, 6.3, M.lino, 1.2, { cast: false } ); block( - 9.1, 9.7, HALL.h, HALL.h + 0.1, 4.1, 6.3, M.ceilH, 2.4, { cast: false } ); block( - 9.1, - 9, 0, 2.6, 4.2, 6.2, M.plaster, 2.2 ); block( 9.6, 9.7, 0, 2.6, 4.2, 6.2, M.plaster, 2.2 );
	const side = ( z0, z1, gaps ) => { let x = - 9; const run = ( a, b ) => { if ( b - a < 0.01 ) return; block( a, b, 0, 1.35, z0, z1, M.green ); block( a, b, 1.35, 2.6, z0 + 0.004, z1 - 0.004, M.plaster, 2.2 ); block( a, b, 1.345, 1.40, z0 - 0.008, z1 + 0.008, M.trim ); block( a, b, 0, 0.10, z0 - 0.006, z1 + 0.006, M.trim ); }; for ( const [ a, b, h ] of gaps ) { run( x, a ); block( a, b, h, 2.6, z0 + 0.004, z1 - 0.004, M.plaster, 2.2 ); x = b; } run( x, 9.6 ); };
	side( 4.12, 4.2, [ [ OPEN.x0, OPEN.x1, OPEN.h ] ] ); side( 6.2, 6.28, [ [ - 7.55, - 6.65, 2.05 ], [ 4.2, 5.1, 2.05 ] ] );
	for ( const [ a, b ] of [ [ - 7.55, - 6.65 ], [ 4.2, 5.1 ] ] ) { for ( const x of [ a - 0.07, b ] ) block( x, x + 0.07, 0, 2.12, 6.17, 6.30, M.trim ); block( a - 0.07, b + 0.07, 2.05, 2.12, 6.17, 6.30, M.trim ); }
	// the office: a warm slice of a room behind a door left open
	{ const o = new THREE.Group(); o.position.set( - 7.55, 0, 6.26 ); o.rotation.y = - 1.36; ROOM.hall.add( o ); block( 0, 0.9, 0.01, 2.04, 0, 0.045, M.wood, 1, { to: o } ); for ( const z of [ - 0.03, 0.075 ] ) add( new THREE.SphereGeometry( 0.028, 18, 14 ), M.chromeH, 0.83, 1.02, z, { to: o } ); }
	const board = ( w, h, s, bg = '#17241f', fg = '#e4dfca', font = 0.62 ) => text( w, h, ( g ) => { g.fillStyle = bg; g.fillRect( 0, 0, w, h ); g.fillStyle = fg; g.font = `600 ${ h * font }px "Oswald", "Arial Narrow", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText( s, w / 2, h * 0.54, w * 0.92 ); } );
	const examDoor = new THREE.Group(); examDoor.position.set( 4.205, 0, 6.243 ); examDoor.userData.live = true; ROOM.hall.add( examDoor ); { const to = { to: examDoor }; block( 0, 0.89, 0.01, 2.045, - 0.0225, 0.0225, M.wood, 1, to ); round( 0.40, 0.66, 0.052, 0.006, M.trim, 0.445, 1.50, 0, to ); round( 0.35, 0.61, 0.058, 0.004, M.blackH, 0.445, 1.50, 0, to ); for ( const z of [ - 0.052, 0.052 ] ) add( new THREE.SphereGeometry( 0.028, 18, 14 ), M.chromeH, 0.82, 1.02, z, to ); round( 0.86, 0.20, 0.050, 0.002, M.steelH, 0.445, 0.14, 0, to ); } card( 0.42, 0.10, board( 420, 100, 'EXAM ROOM' ), 'hall', 4.65, 2.24, 6.193, Math.PI, { rough: 0.3 } ); card( 0.42, 0.10, board( 420, 100, 'OFFICE' ), 'hall', - 7.1, 2.24, 6.193, Math.PI, { rough: 0.3 } );
	for ( const z of [ 4.75, 5.65 ] ) { round( 0.045, 2.05, 0.86, 0.01, M.enamelH, 9.57, 1.03, z ); const w = add( new THREE.CylinderGeometry( 0.15, 0.15, 0.06, 32 ), M.blackH, 9.56, 1.52, z ); w.rotation.z = Math.PI / 2; const r = add( new THREE.TorusGeometry( 0.155, 0.014, 10, 36 ), M.chromeH, 9.543, 1.52, z ); r.rotation.y = Math.PI / 2; }
	const exit = new THREE.MeshBasicMaterial( { map: board( 300, 130, 'EXIT', '#140202', '#ff3a22', 0.86 ), color: new THREE.Color( 1.6, 1.6, 1.6 ) } ); { const k = add( new THREE.PlaneGeometry( 0.36, 0.155 ), exit, 9.50, 2.30, 5.2, { cast: false } ); k.rotation.y = - Math.PI / 2; block( 9.505, 9.56, 2.21, 2.39, 5.0, 5.4, M.blackH ); }
	for ( const [ y, z, r ] of [ [ 2.47, 4.36, 0.045 ], [ 2.50, 4.50, 0.022 ], [ 2.47, 6.06, 0.032 ] ] ) { rod( [ - 9, y, z ], [ 9.6, y, z ], r, M.pipe ); for ( let x = - 8; x < 9.6; x += 2.4 ) round( 0.03, 0.05, 0.12, 0.006, M.trim, x, y + 0.03, z ); }
	// the cold-room door: thick, white, with a latch you lean on. It swings in, away from you
	const slab = new THREE.Group(); slab.position.set( OPEN.x0 + 0.015, 0, 4.07 ); scene.add( slab ); { const to = { to: slab }; round( 1.06, 2.06, 0.11, 0.022, M.enamelH, 0.535, 1.045, 0, to ); block( 0.01, 1.06, 0.02, 2.07, - 0.064, - 0.050, M.blackH, 1, to ); for ( const y of [ 0.42, 1.74 ] ) { round( 0.62, 0.070, 0.022, 0.010, M.chromeH, 0.33, y, 0.066, to ); rod( [ 0.02, y - 0.07, 0.066 ], [ 0.02, y + 0.07, 0.066 ], 0.020, M.chromeH, to ); } round( 0.09, 0.22, 0.03, 0.012, M.chromeH, 0.955, 1.04, 0.066, to ); card( 0.62, 0.134, board( 740, 160, 'COLD ROOM', '#d3d5cb', '#7b1d14', 0.66 ), 'hall', 0.52, 1.44, 0.0575, 0, { ...to, rough: 0.35 } ); round( 0.30, 0.22, 0.006, 0.002, M.steelH, 0.52, 0.22, 0.0575, to ); }
	const lever = new THREE.Group(); lever.position.set( 0.955, 1.04, 0.085 ); slab.add( lever ); rod( [ 0, 0, - 0.01 ], [ 0, 0, 0.045 ], 0.017, M.chromeH, { to: lever } ); round( 0.28, 0.038, 0.026, 0.012, M.chromeH, - 0.105, 0, 0.055, { to: lever } );
	// a gurney somebody left, and a clock
	const gurney = new THREE.Group(); gurney.userData.live = true; { const g = gurney; g.position.set( 3.25, 0, 4.62 ); g.rotation.y = 0.05; ROOM.hall.add( g ); const to = { to: g }; round( 1.95, 0.05, 0.62, 0.02, M.steelH, 0, 0.78, 0, to ); round( 1.86, 0.075, 0.58, 0.03, M.clothH, 0, 0.84, 0, to ); round( 0.44, 0.10, 0.36, 0.045, M.clothH, - 0.66, 0.91, 0, to ); for ( const x of [ - 0.8, 0.8 ] ) for ( const z of [ - 0.26, 0.26 ] ) { rod( [ x, 0.10, z ], [ x * 0.96, 0.77, z ], 0.014, M.chromeH, to ); const w = add( new THREE.CylinderGeometry( 0.055, 0.055, 0.028, 22 ), M.blackH, x, 0.056, z, to ); w.rotation.x = Math.PI / 2; } rod( [ - 0.8, 0.30, - 0.26 ], [ 0.8, 0.30, - 0.26 ], 0.011, M.chromeH, to ); rod( [ - 0.8, 0.30, 0.26 ], [ 0.8, 0.30, 0.26 ], 0.011, M.chromeH, to ); for ( const z of [ - 0.30, 0.30 ] ) rod( [ - 0.7, 1.02, z ], [ 0.7, 1.02, z ], 0.010, M.chromeH, to ); }
	const face = text( 256, 256, g => { g.fillStyle = '#ece7d6'; g.beginPath(); g.arc( 128, 128, 126, 0, 7 ); g.fill(); g.fillStyle = g.strokeStyle = '#181818'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 28px Arial'; for ( let i = 0; i < 60; i ++ ) { const a = i / 60 * Math.PI * 2 - Math.PI / 2; g.lineWidth = i % 5 ? 2 : 5; g.beginPath(); g.moveTo( 128 + Math.cos( a ) * 118, 128 + Math.sin( a ) * 118 ); g.lineTo( 128 + Math.cos( a ) * ( i % 5 ? 112 : 106 ), 128 + Math.sin( a ) * ( i % 5 ? 112 : 106 ) ); g.stroke(); if ( i % 5 === 0 ) g.fillText( i / 5 || 12, 128 + Math.cos( a ) * 88, 128 + Math.sin( a ) * 88 ); } } );
	const clocks = [], makeClock = ( room, x, y, z, ry = 0 ) => { const black = std( room, { color: 0x050505, roughness: 0.16 } ), g = new THREE.Group(); g.position.set( x, y, z ); g.rotation.y = ry; g.userData.live = true; ROOM[ room ].add( g ); const c = add( new THREE.CylinderGeometry( 0.17, 0.17, 0.04, 40 ), black, 0, 0, 0, { to: g } ); c.rotation.x = Math.PI / 2; add( new THREE.CircleGeometry( 0.152, 40 ), std( room, { map: face, roughness: 0.4 } ), 0, 0, 0.0215, { to: g, cast: false } );
		clocks.push( [ [ 0.075, 0.006 ], [ 0.115, 0.004 ], [ 0.12, 0.0016 ] ].map( ( [ l, w ], i ) => { const h = new THREE.Group(); h.position.z = 0.024 + i * 0.002; g.add( h ); block( - w, w, - 0.02, l, 0, 0.0015, i === 2 ? std( room, { color: 0x9c1b10 } ) : black, 1, { to: h, cast: false } ); return h; } ) ); }; makeClock( 'hall', - 3.9, 1.98, 4.215 );
	const setClock = ( h, m, s ) => { for ( const hands of clocks ) { hands[ 0 ].rotation.z = - ( ( h % 12 ) + m / 60 ) / 12 * Math.PI * 2; hands[ 1 ].rotation.z = - ( m + s / 60 ) / 60 * Math.PI * 2; hands[ 2 ].rotation.z = - Math.floor( s ) / 60 * Math.PI * 2; } };

	// tubes: a pair of glass rods in a white tray
	for ( const t of TUBES ) { const cold = t.room === 'cold', y = cold ? 2.70 : 2.545, z = cold ? 2.35 : 5.2; round( 1.28, 0.055, 0.20, 0.012, cold ? M.white : M.enamelH, t.x, y + 0.03, z, { cast: false } ); t.mat = new THREE.MeshBasicMaterial( { color: 0x000000 } ); for ( const q of [ - 0.045, 0.045 ] ) add( new THREE.CylinderGeometry( 0.0135, 0.0135, 1.17, 10 ), t.mat, t.x, y - 0.02, z + q, { cast: false } ).rotation.z = Math.PI / 2; if ( cold ) for ( const x of [ - 0.45, 0.45 ] ) rod( [ t.x + x, 2.75, z ], [ t.x + x, 2.86, z ], 0.006, M.chrome, { cast: false } ); }

	// ---------------------------------------------------------------- the other two rooms, somebody, and some water

	const kit = { ROOM, RoundedBoxGeometry, add, block, round, rod, card, std, text, texts, T, FONT, HAND, L, shared, clock: makeClock }, office = buildOffice( kit ), exam = buildExam( kit ), bay = buildBay( kit );
	const capno = buildCapno( kit, ROOM.cold );
	const lamps = Object.fromEntries( Object.entries( { desk: 1, heat: 1, win: 1, bench: 0, film: 1, crt: 1, ceil: 0, ring: 0, led: 0, bay: 0, yard: 0 } ).map( ( [ n, v ] ) => [ n, { level: v, now: v } ] ) );
	const who = { hall: makeFigure( kit, 'hall' ), cold: makeFigure( kit, 'cold', { arm: true } ) }; ROOM.hall.add( who.hall ); ROOM.cold.add( who.cold );
	const mine = who.cold.own; mine.visible = false; ROOM.cold.add( mine ); const reach = on => { mine.visible = on; if ( on ) { mine.position.copy( who.cold.position ); mine.rotation.copy( who.cold.rotation ); who.cold.visible = false; } }; // your own arm, seen from inside the coat
	// wet boot prints, from the last drawer to the door. Close to the water you can see the tread. Farther on, only the ball and the heel are left
	const sole = worn => drawn( 128, 320, ( g, w, h ) => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse( 64, 104, 45, 92, 0, 0, 7 ); g.fill(); g.beginPath(); g.ellipse( 62, 262, 33, 46, 0, 0, 7 ); g.fill(); g.fillRect( 38, 150, 46, 80 ); g.globalCompositeOperation = 'destination-out'; if ( worn < 0.5 ) { for ( let y = 24; y < 300; y += 21 ) { g.fillRect( 0, y, w, 6 ); } g.fillRect( 60, 0, 7, 190 ); g.fillRect( 0, 196, w, 18 ); } else { const a = g.createLinearGradient( 0, 128, 0, 238 ); a.addColorStop( 0, 'rgba(0,0,0,0)' ); a.addColorStop( 0.25, 'rgba(0,0,0,1)' ); a.addColorStop( 0.72, 'rgba(0,0,0,1)' ); a.addColorStop( 1, 'rgba(0,0,0,0)' ); g.fillStyle = a; g.fillRect( 0, 128, w, 110 ); } for ( let i = 0; i < 130 * ( 0.4 + worn ); i ++ ) { g.fillStyle = `rgba(0,0,0,${ 0.25 + rnd() * 0.6 })`; g.beginPath(); g.arc( rnd() * w, rnd() * h, 1 + rnd() * 6 * ( 0.4 + worn ), 0, 7 ); g.fill(); } } );
	const wetMat = ( map, o ) => { const m = std( 'cold', { map, color: 0x030404, roughness: 0.04, metalness: 0.0, transparent: true, opacity: o, depthWrite: false } ); m.envMapIntensity = 1.5; return m; }, tread = sole( 0.1 ), blotch = sole( 0.9 ), prints = new THREE.Group(); prints.visible = false; ROOM.cold.add( prints );
	{ const way = new THREE.CatmullRomCurve3( [ [ 8.46, 1.02 ], [ 8.22, 1.90 ], [ 7.40, 2.52 ], [ 5.80, 2.76 ], [ 3.60, 2.84 ], [ 2.30, 2.92 ], [ 1.55, 3.20 ], [ 1.16, 3.86 ] ].map( ( [ x, z ] ) => V3( x, 0, z ) ), false, 'centripetal' ), N = 11; for ( let i = 0; i <= N; i ++ ) { const t = i / N, p = way.getPointAt( t ), d = way.getTangentAt( t ), side = i % 2 ? 1 : - 1, m = add( new THREE.PlaneGeometry( 0.120, 0.310 ), wetMat( i < 3 ? tread : blotch, 0.98 - 0.12 * t ), p.x - d.z * side * 0.085, 0.0028, p.z + d.x * side * 0.085, { cast: false, to: prints } ); m.rotation.set( - Math.PI / 2, 0, Math.atan2( - d.x, - d.z ) - side * 0.13 ); if ( side < 0 ) m.scale.x = - 1; m.renderOrder = 2; } }
	const pool = drawn( 256, 256, ( g ) => { g.translate( 128, 128 ); g.fillStyle = '#fff'; g.filter = 'blur(1.5px)'; g.beginPath(); for ( let i = 0; i <= 80; i ++ ) { const a = i / 80 * Math.PI * 2, r = 88 + 15 * Math.sin( a * 2 + 1 ) + 10 * Math.sin( a * 3 + 2.2 ) + 6 * Math.sin( a * 5 ); g.lineTo( Math.cos( a ) * r, Math.sin( a ) * r ); } g.fill(); } ), puddle = add( new THREE.PlaneGeometry( 0.94, 0.80 ), wetMat( pool, 0.92 ), 8.26, 0.0022, 0.66, { cast: false, to: prints } ); puddle.rotation.x = - Math.PI / 2; puddle.renderOrder = 2;
	const drop = add( new THREE.SphereGeometry( 0.0048, 12, 10 ), std( 'cold', { color: 0xdfe6e6, roughness: 0.02 } ), 8.24, 2.36, 0.56, { to: prints } ), ring = add( new THREE.RingGeometry( 0.90, 1, 48 ), new THREE.MeshBasicMaterial( { color: 0x9fb0b0, transparent: true, opacity: 0, depthWrite: false } ), 8.24, 0.004, 0.56, { cast: false, to: prints } ); ring.rotation.x = - Math.PI / 2; ring.renderOrder = 3; drop.visible = false; let fall = - 1, dropY = 2.36, dropT = 0.694; const DRIP = V3( 8.24, 2.36, 0.56 ), drip = ( p = DRIP ) => { dropY = p.y; dropT = Math.sqrt( p.y / 4.905 ); drop.position.copy( p ); ring.position.set( p.x, 0.004, p.z ); fall = 0; return dropT; };

	// dust that only shows in the beam
	const dn = 420, dp = new Float32Array( dn * 3 ); for ( let i = 0; i < dn * 3; i ++ ) dp[ i ] = rnd() * 5; const dg = new THREE.BufferGeometry(); dg.setAttribute( 'position', new THREE.BufferAttribute( dp, 3 ) ); dg.boundingSphere = new THREE.Sphere( V3(), 1e4 );
	const dust = new THREE.Points( dg, new THREE.ShaderMaterial( { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: shared.uTime, uPx: { value: 1 }, uLP: { value: V3() }, uLD: { value: V3() }, uK: { value: 0 } }, vertexShader: 'uniform float uT, uPx, uK; uniform vec3 uLP, uLD; varying float vA; void main() { vec3 p = position + vec3( .03, - .022, .02 ) * uT + .06 * sin( uT * .3 + position.yzx * 7. ); p = mod( p - cameraPosition, 5. ) - 2.5 + cameraPosition; vec3 d = p - uLP; float q = length( d ), c = dot( d / q, uLD ); vA = uK * smoothstep( .90, .985, c ) / ( 1. + q * q ); vec4 m = viewMatrix * vec4( p, 1. ); vA *= smoothstep( .25, .6, - m.z ); gl_Position = projectionMatrix * m; gl_PointSize = clamp( uPx * ( .0022 + .0016 * fract( position.x * 91. ) ) / max( - m.z, .1 ), 1., 5. ); }', fragmentShader: 'varying float vA; void main() { float r = length( gl_PointCoord - .5 ); gl_FragColor = vec4( vec3( 1., .94, .84 ) * vA * smoothstep( .5, .1, r ), 1. ); }' } ) ); scene.add( dust );

	// ---------------------------------------------------------------- what the steel reflects. Taken again whenever a tube goes on or off

	const probes = {};
	for ( const room of Object.keys( ROOM ) ) { const rt = new THREE.WebGLCubeRenderTarget( 128, { type: THREE.HalfFloatType } ), cube = new THREE.CubeCamera( 0.05, 30, rt ); cube.position.copy( L[ room ].uProbe.value ); scene.add( cube ); probes[ room ] = { cube, rt }; }
	let busy = false, first = true;
	function capture( room ) {

		if ( busy ) return; busy = true; const show_ = Object.values( ROOM ).map( g => g.visible ); for ( const r in ROOM ) ROOM[ r ].visible = r === room || room === 'hall' || r === 'hall'; ROOM.cold.visible = ROOM.cold.visible || first; if ( first ) { first = false; renderer.setRenderTarget( probes.cold.rt, 0 ); renderer.render( scene, camera ); renderer.setRenderTarget( null ); } // the flashlight's shadow map has to exist before anything uses it
		const p = probes[ room ], e = L[ room ].uEnv.value, k = torch.intensity, v = dust.visible; L[ room ].uEnv.value = 0; torch.intensity = 0; dust.visible = false; const cols = TUBES.map( t => t.mat.color.clone() ); TUBES.forEach( t => t.mat.color.multiplyScalar( 0.10 ) ); const s = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false;
		p.cube.update( renderer, scene ); pmrem.fromCubemap( p.rt.texture, envs[ room ] );
		TUBES.forEach( ( t, i ) => t.mat.color.copy( cols[ i ] ) ); L[ room ].uEnv.value = 1; torch.intensity = k; dust.visible = v; renderer.shadowMap.autoUpdate = s; Object.values( ROOM ).forEach( ( g, i ) => { g.visible = show_[ i ]; } ); busy = false;

	}

	const gap = ( x0, x1, h, z ) => new THREE.Box3( V3( x0, 0, z - 0.16 ), V3( x1, h, z + 0.16 ) ), GAP = { cold: gap( OPEN.x0, OPEN.x1, OPEN.h, 4.1 ), office: gap( - 7.55, - 6.65, 2.05, 6.27 ), exam: gap( 4.2, 5.1, 2.05, 6.27 ), bay: new THREE.Box3( V3( 9.3, 0, 1.42 ), V3( 9.6, 2.22, 2.98 ) ) }, fr = new THREE.Frustum(), fm = new THREE.Matrix4();
	// only draw the room you are in, and the one you can see into
	function cull() {

		const p = camera.position, here = zone( p ); fr.setFromProjectionMatrix( fm.multiplyMatrices( camera.projectionMatrix, camera.matrixWorldInverse ) );
		const ajar = { cold: world.door || 0, office: 1, exam: world.examDoor || 0, bay: world.farDoor || 0 }, sees = r => r === 'bay' ? ajar.bay > 0.01 && ( Math.abs( p.x - 9.45 ) < 0.6 || fr.intersectsBox( GAP.bay ) ) : Math.abs( p.z - ( r === 'cold' ? 4.1 : 6.27 ) ) < 0.5 && p.x > GAP[ r ].min.x - 0.6 && p.x < GAP[ r ].max.x + 0.6 || ajar[ r ] > 0.01 && fr.intersectsBox( GAP[ r ] );
		ROOM.hall.visible = here === 'hall' || here !== 'bay' && sees( here ); ROOM.bay.visible = here === 'bay' || here === 'cold' && sees( 'bay' ); ROOM.cold.visible = here === 'cold' || here === 'bay' && sees( 'bay' ) || here === 'hall' && sees( 'cold' );
		for ( const r of [ 'office', 'exam' ] ) ROOM[ r ].visible = here === r || here === 'hall' && sees( r );
		post.side( here === 'office' || here === 'exam' || here === 'bay' ? here : p.x < - 1 ? 'office' : 'exam' ); post.bay( here === 'bay' ? 1 : here === 'cold' ? ajar.bay : 0 );

	}

	// ---------------------------------------------------------------- each frame

	const post = createPost( renderer, scene, camera, { L, torch, shared } ); let tier = 'high', cssW = 1, cssH = 1, base = 60, dirty = { cold: true, hall: true, office: true, exam: true };
	// weld what never moves. Doors, trays, latches and people are left alone
	for ( const d of drawers ) if ( d ) { d.latch.userData.live = d.pivot.userData.live = true; if ( d.tray ) { d.tray.g.userData.live = d.tray.vial.userData.live = d.tray.sheet.userData.live = true; } } for ( const g of [ arm, blanket, lead, slab, lever, knob, pilot, who.hall, who.cold, mine, prints, far, bay.handset, bay.cord, ...fans ] ) g.userData.live = true; for ( const g of [ ROOM.cold, ROOM.hall, ROOM.bay, slab, lever, gurney, examDoor, far, ...fans, ...drawers.flatMap( d => d ? [ d.pivot, d.latch, ...( d.tray ? [ d.tray.g, d.tray.vial ] : [] ) ] : [] ) ] ) fuse( g );

	const world = {

		renderer, scene, camera, ROOM, L, TUBES, lamps, torch, drawers, arm, hand, slab, lever, knob, fans, rows, page, log, setClock, office, exam, bay, capno, who, mine, reach, gurney, prints, drip, roll, blanket, unroll, post, shared, dust, pilot, M, OUT, IN, soft: 1, spill: 0, bounce: 0, farDoor: 0,
		get size() { return post.size; }, get baseFov() { return base; }, get tier() { return tier; },
		fonts() { for ( const f of texts ) f(); },
		// how far a drawer is open: door first, then the tray
		setDrawer( i, door, out ) { const d = drawers[ i ]; d.open = door; d.out = out; d.pivot.rotation.y = - 1.92 * door; if ( d.tray ) { d.tray.g.position.z = THREE.MathUtils.lerp( IN, OUT, out ); const t = shared.uTray.value[ i % 2 ]; if ( out > 0.001 || t.x === DX( i ) ) t.set( DX( i ), d.tray.g.position.z, 0, 0 ); d.tray.g.visible = door > 0.001; } },
		setLatch( i, k ) { drawers[ i ].latch.rotation.z = - 1.15 * k; },
		setDoor( k ) { slab.rotation.y = 1.60 * k; world.door = k; }, setExam( k ) { examDoor.rotation.y = - 1.52 * k; world.examDoor = k; }, setFar( k ) { far.rotation.y = - 1.78 * k; world.farDoor = k; },
		light( dt, snap ) { // tubes strike fast and fade slow

			for ( const t of TUBES ) { const k = snap ? 1 : 1 - Math.exp( - dt * ( t.level > t.now ? 26 : 15 ) ), was = t.now; t.now += ( t.level - t.now ) * k; if ( Math.abs( t.now - t.level ) < 0.004 ) t.now = t.level; const v = t.now * ( t.flick ?? 1 ), room = L[ t.room ], q = t.room === 'cold' ? t.i : t.i - 4; t.mat.color.setRGB( 0.02 + 5.2 * v, 0.02 + 5.7 * v, 0.02 + 5.3 * v ); if ( q < 4 && ! ( q === 3 && t.room === 'hall' ) ) room.uC.value[ q ].copy( WHITE ).multiplyScalar( ( t.room === 'cold' ? 2.6 : 3.0 ) * v ); if ( was !== t.now && t.now === t.level ) dirty[ t.room ] = true; }
			const lit = r => { let s = 0; for ( const t of TUBES ) if ( t.room === r ) s += t.now * ( t.flick ?? 1 ); return s; }, c = lit( 'cold' ), h = lit( 'hall' ), dk = world.door || 0;
			L.hall.uC.value[ 3 ].copy( RED ).multiplyScalar( 0.15 ); L.hall.uC.value[ 4 ].copy( WARM ).multiplyScalar( 1.15 * lamps.desk.now ); L.hall.uC.value[ 5 ].copy( WHITE ).multiplyScalar( 0.22 * c * dk ); L.cold.uC.value[ 4 ].copy( WHITE ).multiplyScalar( 0.16 * h * dk * ( 1 - ( world.passing || 0 ) ) ); L.cold.uC.value[ 5 ].set( 1, 0.35, 0.06 ).multiplyScalar( 0.018 );
			const b = world.bounce, s = world.soft; L.cold.uAmb.value.set( 0.0045 + 0.020 * b + 0.022 * c, 0.0058 + 0.0185 * b + 0.026 * c, 0.0068 + 0.0165 * b + 0.024 * c ).multiplyScalar( s ); L.hall.uAmb.value.set( 0.0050 + 0.016 * b + 0.012 * h, 0.0056 + 0.0145 * b + 0.0145 * h, 0.0056 + 0.0130 * b + 0.0125 * h ).multiplyScalar( s );
			// lamps, a flame, a film, a screen
			const F = lamps, tm = shared.uTime.value; for ( const n in F ) { const f = F[ n ], k = snap ? 1 : 1 - Math.exp( - dt * ( n === 'ceil' ? 40 : 14 ) ), was = f.now; f.now += ( f.level - f.now ) * k; if ( Math.abs( f.now - f.level ) < 0.004 ) f.now = f.level; if ( was !== f.now && f.now === f.level && n !== 'ring' && n !== 'led' ) dirty[ n === 'desk' || n === 'heat' || n === 'win' ? 'office' : 'exam' ] = true; }
			const fl = 1 + 0.10 * Math.sin( tm * 7.1 ) + 0.07 * Math.sin( tm * 11.3 + 2 ), D = F.desk.now, key = world.key || 0, O = L.office.uC.value, E = L.exam.uC.value; O[ 0 ].set( 1.0, 0.70, 0.38 ).multiplyScalar( 0.95 * D * ( 1 - 0.80 * key ) ); O[ 1 ].set( 1.0, 0.36, 0.085 ).multiplyScalar( 0.95 * F.heat.now * fl ); O[ 2 ].set( 0.50, 0.55, 0.50 ).multiplyScalar( 0.045 * F.win.now ); O[ 3 ].copy( WHITE ).multiplyScalar( 0.10 * h ); O[ 4 ].set( 1.0, 0.72, 0.42 ).multiplyScalar( 0.52 * D );
			L.office.uAmb.value.set( 0.0065 + 0.017 * b + 0.052 * D, 0.0058 + 0.015 * b + 0.0370 * D, 0.0050 + 0.013 * b + 0.0225 * D ).multiplyScalar( s ); office.inner.material.color.setRGB( 2.6 * D, 1.75 * D, 0.92 * D ); office.bulb.material.color.setRGB( 9 * D, 6.4 * D, 3.6 * D ); office.hot.color.setScalar( 1.35 * F.heat.now * fl );
			const C = F.ceil.now, N = F.bench.now, key2 = world.key2 || 0; E[ 0 ].copy( WHITE ).multiplyScalar( 2.8 * C ); E[ 1 ].set( 1.0, 0.90, 0.74 ).multiplyScalar( 0.66 * N * ( 1 - 0.80 * key2 ) ); E[ 2 ].set( 0.72, 0.90, 1.0 ).multiplyScalar( 0.17 * F.film.now ); E[ 3 ].set( 0.14, 1.0, 0.42 ).multiplyScalar( 0.030 * F.crt.now ); E[ 4 ].copy( WHITE ).multiplyScalar( 0.10 * h * ( world.examDoor || 0 ) ); E[ 5 ].set( 1.0, 0.05, 0.03 ).multiplyScalar( 0.24 * F.ring.now );
			L.exam.uAmb.value.set( 0.0042 + 0.018 * b + 0.030 * C + 0.0215 * N, 0.0054 + 0.0168 * b + 0.034 * C + 0.0204 * N, 0.0062 + 0.0155 * b + 0.032 * C + 0.0176 * N ).multiplyScalar( s ); exam.inner.material.color.setRGB( 2.4 * N, 2.15 * N, 1.75 * N ); exam.bulb.material.color.setRGB( 8 * N, 7.2 * N, 5.8 * N ); exam.strike.color.setRGB( 0.02 + 5.2 * C, 0.02 + 5.7 * C, 0.02 + 5.3 * C ); exam.box.material.color.setScalar( 1.5 * F.film.now ); exam.CRT.color.setScalar( 1.7 * F.crt.now ); exam.lamp.material.color.setRGB( 0.10 + 5 * F.ring.now, 0.006 + 0.18 * F.ring.now, 0.004 + 0.1 * F.ring.now ); exam.led.material.color.setRGB( 0.14 + 3.4 * F.led.now, 0.05 + 1.5 * F.led.now, 0.01 + 0.12 * F.led.now );
			// the loading bay: one sodium lamp over the door, a dead one down the bay, light out of the cold room, and the yard
			const Y = L.bay.uC.value, sb = F.bay.now, warm = world.bayWarm ?? 1;
			Y[ 0 ].set( 1.0, 0.60, 0.19 ).multiplyScalar( 11.0 * sb * warm ); Y[ 1 ].set( 1.0, 0.60, 0.19 ).multiplyScalar( 2.4 * sb * warm ); Y[ 2 ].copy( WHITE ).multiplyScalar( 0.9 * c * ( world.farDoor || 0 ) ); Y[ 3 ].set( 0.60, 0.70, 0.88 ).multiplyScalar( 1.6 * F.yard.now );
			L.bay.uAmb.value.set( 0.0060 + 0.0300 * sb + 0.0036 * F.yard.now, 0.0056 + 0.0205 * sb + 0.0042 * F.yard.now, 0.0054 + 0.0105 * sb + 0.0056 * F.yard.now ).multiplyScalar( s );
			bay.sodium.bulb.material.color.setRGB( 11 * sb, 6.2 * sb, 1.7 * sb ); bay.far.bulb.material.color.setRGB( 0.02, 0.02, 0.02 );

			// a drop, falling
			if ( fall >= 0 ) { fall += dt; const y = dropY - 4.905 * fall * fall; drop.visible = y > 0.004; drop.position.y = Math.max( 0.004, y ); const q = fall - dropT; if ( q > 0 ) { ring.scale.setScalar( 0.02 + 0.26 * q ); ring.material.opacity = 0.30 * Math.max( 0, 1 - q / 0.9 ); if ( q > 0.9 ) { fall = - 1; ring.material.opacity = 0; } } }

		},
		probe( all ) { for ( const r in ROOM ) if ( dirty[ r ] && ( ROOM[ r ].visible || all ) || all === true ) { dirty[ r ] = false; capture( r ); } }, stale( r ) { dirty[ r ] = true; },
		resize( w, h, key ) {

			cssW = w; cssH = h; tier = key; const Q = TIERS[ key ], asp = w / h; let H = Math.min( Q.h, Math.round( h * Math.min( devicePixelRatio || 1, Q.dpr ) ) ), W = Math.round( H * asp ); if ( asp < 1 ) { W = Math.min( Math.round( Q.h * 0.82 ), Math.round( w * Math.min( devicePixelRatio || 1, Q.dpr ) ) ); H = Math.round( W / asp ); } if ( W > Q.h * 2.1 ) { H = Math.round( H * Q.h * 2.1 / W ); W = Math.round( Q.h * 2.1 ); }
			renderer.setPixelRatio( 1 ); renderer.setSize( W, H, false ); post.resize( W, H, Q ); // the canvas is drawn at the working size and stretched by the browser, so a sharp screen costs nothing extra
			 if ( torch.shadow.mapSize.x !== Q.shadow ) { torch.shadow.mapSize.set( Q.shadow, Q.shadow ); torch.shadow.map?.dispose(); torch.shadow.map = null; }
			camera.aspect = asp; base = camera.fov = asp > 1 ? THREE.MathUtils.radToDeg( 2 * Math.atan( Math.tan( THREE.MathUtils.degToRad( Math.min( 88, 66 * asp ** 0.5 ) / 2 ) ) / asp ) ) : 62; camera.updateProjectionMatrix(); dust.material.uniforms.uPx.value = H * 0.9;

		},
		render() { camera.updateMatrixWorld(); cull(); const u = dust.material.uniforms; u.uLP.value.copy( torch.position ); u.uLD.value.copy( torch.target.position ).sub( torch.position ).normalize(); u.uK.value = torch.intensity * 0.011; post.render( cssW, cssH ); }

	};
	for ( let i = 1; i <= 9; i ++ ) world.setDrawer( i, 0, 0 ); world.setDoor( 0 ); world.setExam( 0 ); world.setFar( 0 ); unroll( 0 ); setClock( 22, 2, 0 );
	return world;

}
