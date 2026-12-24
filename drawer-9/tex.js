// Every surface in the building is painted here, in code: color, bumps and shine for tile, plaster, steel, cotton and paper.

import * as THREE from 'three';

let seed = 7; export const rnd = () => ( seed = ( seed * 16807 ) % 2147483647 ) / 2147483647;
const clamp = ( x, a = 0, b = 1 ) => x < a ? a : x > b ? b : x, mix = ( a, b, k ) => a + ( b - a ) * k, smooth = ( a, b, x ) => { const k = clamp( ( x - a ) / ( b - a ) ); return k * k * ( 3 - 2 * k ); };

// value noise that repeats every `per` cells, so a texture has no seam
const P = new Uint8Array( 512 ); for ( let i = 0; i < 256; i ++ ) P[ i ] = i; for ( let i = 255; i > 0; i -- ) { const j = rnd() * ( i + 1 ) | 0; [ P[ i ], P[ j ] ] = [ P[ j ], P[ i ] ]; } for ( let i = 0; i < 256; i ++ ) P[ i + 256 ] = P[ i ];
const h2 = ( x, y ) => P[ P[ x & 255 ] + ( y & 255 ) ] / 255;
export function noise( x, y, px = 256, py = px ) { const xi = Math.floor( x ), yi = Math.floor( y ), fx = x - xi, fy = y - yi, u = fx * fx * ( 3 - 2 * fx ), v = fy * fy * ( 3 - 2 * fy ), m = ( a, n ) => ( ( a % n ) + n ) % n, x0 = m( xi, px ), x1 = m( xi + 1, px ), y0 = m( yi, py ), y1 = m( yi + 1, py ); return mix( mix( h2( x0, y0 ), h2( x1, y0 ), u ), mix( h2( x0, y1 ), h2( x1, y1 ), u ), v ); }
export function fbm( u, v, fx, fy = fx, oct = 4 ) { let s = 0, a = 0.5, t = 0; for ( let i = 0; i < oct; i ++ ) { s += a * noise( u * fx + i * 17, v * fy + i * 9, fx, fy ); t += a; a *= 0.5; fx *= 2; fy *= 2; } return s / t; }

// f( u, v ) gives { c: [ r, g, b ] in sRGB 0..1, h: height, r: roughness }. Comes back as three textures
export function paint( n, f, { bump = 1, aniso = 8 } = {} ) {

	const px = n * n, C = new Uint8Array( px * 4 ), N = new Uint8Array( px * 4 ), R = new Uint8Array( px * 4 ), H = new Float32Array( px );
	for ( let y = 0; y < n; y ++ ) for ( let x = 0; x < n; x ++ ) { const i = y * n + x, o = f( x / n, y / n ), k = i * 4; C[ k ] = clamp( o.c[ 0 ] ) * 255; C[ k + 1 ] = clamp( o.c[ 1 ] ) * 255; C[ k + 2 ] = clamp( o.c[ 2 ] ) * 255; C[ k + 3 ] = 255; H[ i ] = o.h; R[ k ] = 255; R[ k + 1 ] = clamp( o.r ) * 255; R[ k + 2 ] = 255; R[ k + 3 ] = 255; }
	for ( let y = 0; y < n; y ++ ) for ( let x = 0; x < n; x ++ ) { const l = H[ y * n + ( x + n - 1 ) % n ], r = H[ y * n + ( x + 1 ) % n ], d = H[ ( y + n - 1 ) % n * n + x ], u = H[ ( y + 1 ) % n * n + x ], a = ( l - r ) * bump * n / 256, b = ( d - u ) * bump * n / 256, q = 1 / Math.hypot( a, b, 1 ), k = ( y * n + x ) * 4; N[ k ] = ( a * q * 0.5 + 0.5 ) * 255; N[ k + 1 ] = ( b * q * 0.5 + 0.5 ) * 255; N[ k + 2 ] = ( q * 0.5 + 0.5 ) * 255; N[ k + 3 ] = 255; }
	const mk = ( d, srgb ) => { const t = new THREE.DataTexture( d, n, n, THREE.RGBAFormat ); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = aniso; if ( srgb ) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
	return { map: mk( C, true ), normalMap: mk( N ), roughnessMap: mk( R ) };

}

// glazed wall or floor tile. n tiles across; each one sits a hair off true, so the light breaks from tile to tile
export function tiles( n, { base, vary = 0.05, grout, gw = 0.045, bevel = 0.06, rough = 0.18, dirt = 0.3, check = null, crack = 0.05, tilt = 0.5 } ) {

	const T = []; for ( let i = 0; i < n * n; i ++ ) T.push( { v: ( rnd() - 0.5 ) * 2 * vary, tx: ( rnd() - 0.5 ) * tilt, ty: ( rnd() - 0.5 ) * tilt, r: rnd() * 0.10, crack: rnd() < crack ? rnd() * 6.28 : null, warm: rnd() } );
	return ( u, v ) => {

		const x = u * n, y = v * n, i = Math.floor( x ) % n, j = Math.floor( y ) % n, fx = x - Math.floor( x ), fy = y - Math.floor( y ), t = T[ j * n + i ], e = Math.min( fx, 1 - fx, fy, 1 - fy ), in_ = smooth( gw * 0.6, gw, e ), b = smooth( gw, gw + bevel, e );
		const d = fbm( u, v, 4, 4, 4 ), fine = fbm( u, v, 48, 48, 2 ), stain = smooth( 0.50, 0.80, d ) * dirt, C = check && ( i + j ) % 2 ? check : base; let c = C.map( ( q, k ) => q * ( 1 + t.v - ( k === 2 ? t.warm * 0.05 : 0 ) ) * ( 1 - stain * 0.45 ) * ( 0.96 + 0.08 * fine ) );
		let h = b * 1.6 + ( fx - 0.5 ) * t.tx + ( fy - 0.5 ) * t.ty, r = rough + t.r + stain * 0.5 + fine * 0.06;
		if ( t.crack !== null ) { const q = Math.abs( ( fx - 0.5 ) * Math.cos( t.crack ) + ( fy - 0.5 ) * Math.sin( t.crack ) + 0.06 * Math.sin( fy * 9 + t.crack ) ); if ( q < 0.012 ) { c = c.map( z => z * 0.42 ); h -= 0.5; r = 0.8; } }
		const edge = 1 - smooth( gw, gw + 0.10, e ); c = c.map( z => z * ( 1 - edge * 0.18 * ( 0.5 + d ) ) ); const g = grout.map( z => z * ( 0.65 + 0.5 * d ) );
		return { c: c.map( ( z, k ) => mix( g[ k ], z, in_ ) ), h: h * in_ - ( 1 - in_ ) * 0.4, r: mix( 0.92, r, in_ ) };

	};

}

export const plaster = ( base, flake = 0.5 ) => ( u, v ) => { const d = fbm( u, v, 3, 3, 5 ), f = fbm( u + 0.37, v, 7, 7, 5 ), n = fbm( u, v, 60, 60, 3 ), peel = smooth( 0.60, 0.63, f ) * flake, drip = smooth( 0.55, 0.85, fbm( u, v, 14, 2, 3 ) ); return { c: base.map( ( q, k ) => mix( q * ( 0.80 + 0.28 * d ) * ( 0.95 + 0.08 * n ) * ( 1 - drip * [ 0.10, 0.14, 0.20 ][ k ] ), [ 0.42, 0.39, 0.34 ][ k ] * ( 0.7 + 0.5 * n ), peel ) ), h: n * 0.5 + d * 1.2 - peel * 1.4, r: 0.72 + 0.2 * n }; };

// brushed stainless: long scratches one way, a few dents, wiped smears
export const steel = ( base = 0.60, along = true ) => ( u, v ) => { const a = along ? u : v, b = along ? v : u, s = fbm( a, b, 3, 220, 3 ), s2 = noise( a * 6, b * 512, 6, 512 ), d = fbm( u, v, 3, 3, 3 ), smear = smooth( 0.45, 0.75, fbm( u, v, 5, 3, 4 ) ), k = base * ( 0.86 + 0.16 * s + 0.08 * s2 ) * ( 1 - 0.10 * smear ); return { c: [ k, k * 1.005, k * 1.01 ], h: s * 0.35 + s2 * 0.14 + d * 3.2, r: 0.26 + 0.12 * s + 0.20 * smear }; };

// thick white paint on a steel door: scuffs, a few chips down to bare metal
export const painted = base => ( u, v ) => { const d = fbm( u, v, 3, 3, 4 ), n = fbm( u, v, 50, 50, 2 ), chip = smooth( 0.785, 0.80, fbm( u + 0.2, v, 9, 9, 4 ) ), scuff = smooth( 0.62, 0.8, fbm( u, v, 26, 5, 3 ) ) * 0.25; return { c: base.map( ( q, k ) => mix( q * ( 0.86 + 0.18 * d ) * ( 1 - scuff ), [ 0.36, 0.36, 0.35 ][ k ] * ( 0.7 + 0.5 * n ), chip ) ), h: d * 1.0 + n * 0.10 - chip * 0.8, r: mix( 0.30 + 0.12 * n + scuff * 0.5, 0.85, chip ) }; };

export const concrete = ( base, wet = 0 ) => ( u, v ) => { const d = fbm( u, v, 3, 3, 5 ), n = fbm( u, v, 40, 40, 4 ), w = smooth( 0.48, 0.66, fbm( u, v + 0.3, 3, 3, 3 ) ) * wet; return { c: base.map( q => q * ( 0.66 + 0.5 * d ) * ( 0.86 + 0.26 * n ) * ( 1 - w * 0.4 ) ), h: ( n * 1.1 + d ) * ( 1 - w * 0.85 ), r: mix( 0.86, 0.10, w ) }; };

// varnished wood: grain along u
export const wood = ( base, rings = 7 ) => ( u, v ) => { const w = fbm( u, v, 2, 12, 4 ), g = fbm( u, v, 5, 130, 3 ), k = 0.5 + 0.5 * Math.sin( ( v * rings + w * 2.4 ) * Math.PI * 2 ), d = fbm( u, v, 3, 3, 3 ), ring = smooth( 0.62, 0.64, fbm( u + 0.3, v + 0.1, 4, 4, 2 ) ) * 0.10, t = ( 0.66 + 0.22 * k + 0.20 * g + 0.12 * d ) * ( 1 - ring ); return { c: [ base[ 0 ] * t, base[ 1 ] * t * ( 0.97 + 0.03 * k ), base[ 2 ] * t * ( 0.92 + 0.08 * k ) ], h: g * 0.5 + k * 0.16, r: 0.34 + 0.24 * g + ring * 2 }; };

// steel with breath on it: a gray film, beads of water, and a few that have run
export const fogged = () => { const D = []; for ( let i = 0; i < 520; i ++ ) D.push( [ rnd(), rnd(), 0.003 + rnd() ** 3 * 0.013 ] ); const runs = []; for ( let i = 0; i < 9; i ++ ) runs.push( [ 0.08 + rnd() * 0.84, 0.25 + rnd() * 0.6, 0.0035 + rnd() * 0.004, rnd() * 9 ] );
	const G = 32, cell = Array.from( { length: G * G }, () => [] ); D.forEach( d => { for ( let a = - 1; a <= 1; a ++ ) for ( let b = - 1; b <= 1; b ++ ) cell[ ( ( Math.floor( d[ 1 ] * G ) + b + G ) % G ) * G + ( Math.floor( d[ 0 ] * G ) + a + G ) % G ].push( d ); } );
	return ( u, v ) => { const e = Math.min( u, 1 - u, v, 1 - v ), n = fbm( u, v, 6, 6, 4 ); let mist = smooth( 0.0, 0.16, e + ( n - 0.5 ) * 0.10 ) * ( 0.75 + 0.35 * n ), bead = 0; for ( const [ x, y, r ] of cell[ Math.min( G - 1, Math.floor( v * G ) ) * G + Math.min( G - 1, Math.floor( u * G ) ) ] ) { const q = Math.hypot( u - x, ( v - y ) * 0.92 ) / r; if ( q < 1 ) bead = Math.max( bead, Math.sqrt( 1 - q * q ) * r * 90 ); if ( q < 1.35 ) mist *= smooth( 1.0, 1.35, q ); }
		for ( const [ x, y, r, s ] of runs ) { const c = Math.abs( u - x - 0.006 * Math.sin( v * 21 + s ) ); if ( v < y && c < r * 1.6 ) { mist *= smooth( r * 0.8, r * 1.6, c ); if ( c < r ) bead = Math.max( bead, Math.sqrt( 1 - ( c / r ) ** 2 ) * 0.35 ); } } const k = 0.62 * mist; return { c: [ 0.50 + 0.24 * mist, 0.52 + 0.24 * mist, 0.53 + 0.24 * mist ], h: bead * 1.5, r: bead > 0.02 ? 0.05 : 0.20 + 0.62 * mist, m: k }; }; };

// a hospital sheet: soft creases, no pattern
export const cotton = () => ( u, v ) => { const c1 = 1 - Math.abs( 2 * fbm( u, v, 3, 4, 3 ) - 1 ), c2 = 1 - Math.abs( 2 * fbm( u + 0.4, v, 7, 5, 3 ) - 1 ), d = fbm( u, v, 3, 3, 3 ), n = fbm( u, v, 64, 64, 2 ), k = 0.83 + 0.05 * d + 0.02 * n; return { c: [ k, k * 0.985, k * 0.950 ], h: Math.pow( c1, 5 ) * 2.4 + Math.pow( c2, 6 ) * 1.2 + n * 0.25, r: 0.93 }; };

// something drawn on a canvas: a card, a tag, a dial
export function drawn( w, h, f, { srgb = true } = {} ) { const c = document.createElement( 'canvas' ); c.width = w; c.height = h; const g = c.getContext( '2d' ); f( g, w, h ); const t = new THREE.CanvasTexture( c ); if ( srgb ) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.redraw = q => { g.clearRect( 0, 0, w, h ); q( g, w, h ); t.needsUpdate = true; }; return t; }
export function paper( g, w, h, tone = '#e9e2cf' ) { g.fillStyle = tone; g.fillRect( 0, 0, w, h ); for ( let i = 0; i < 900; i ++ ) { g.fillStyle = `rgba(${ rnd() < 0.5 ? '90,70,40' : '255,252,240' },${ 0.03 + rnd() * 0.04 })`; g.fillRect( rnd() * w, rnd() * h, 1 + rnd() * 4, 1 ); } const v = g.createRadialGradient( w / 2, h / 2, Math.min( w, h ) * 0.3, w / 2, h / 2, Math.max( w, h ) * 0.75 ); v.addColorStop( 0, 'rgba(90,60,20,0)' ); v.addColorStop( 1, 'rgba(90,60,20,.22)' ); g.fillStyle = v; g.fillRect( 0, 0, w, h ); }
