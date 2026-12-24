// The people in the drawers. Everyone is covered: a sheet settles over the shape of a person the way cloth does, by finding the
// lowest surface that still clears what is under it. Only one hand is ever seen.

import * as THREE from 'three';
import { fbm, noise } from './tex.js';

const clamp = ( x, a, b ) => x < a ? a : x > b ? b : x, lerp = ( a, b, k ) => a + ( b - a ) * k;

// ---- who is under there: ellipsoids and rods, lying on the tray. u runs head (−) to feet (+), v across, h up. Metres.
const person = ( s = 1, arm = false ) => {

	const E = [ [ - 0.80, 0, 0.105, 0.115, 0.085, 0.105 ], [ - 0.84, 0, 0.19, 0.05, 0.022, 0.030 ], [ - 0.64, 0, 0.07, 0.09, 0.06, 0.06 ], [ - 0.42, 0, 0.10, 0.25, 0.185, 0.115 ], [ - 0.14, 0, 0.09, 0.22, 0.165, 0.110 ], [ 0.06, 0, 0.085, 0.17, 0.175, 0.095 ] ]; // head, nose, neck, chest, belly, hips
	const rod = ( a, b, ra, rb, n = 9 ) => { for ( let i = 0; i <= n; i ++ ) { const k = i / n, r = lerp( ra, rb, k ); E.push( [ lerp( a[ 0 ], b[ 0 ], k ), lerp( a[ 1 ], b[ 1 ], k ), lerp( a[ 2 ], b[ 2 ], k ), r, r, r ] ); } };
	for ( const q of [ - 1, 1 ] ) {

		rod( [ 0.10, q * 0.09, 0.08 ], [ 0.50, q * 0.085, 0.075 ], 0.085, 0.060 ); rod( [ 0.50, q * 0.085, 0.07 ], [ 0.88, q * 0.075, 0.055 ], 0.056, 0.038 ); // thigh, shin
		E.push( [ 0.93, q * 0.085, 0.13, 0.045, 0.040, 0.105 ] ); // feet, toes up
		if ( arm === true && q > 0 ) { // the forearm stands up at a slant, and the hand is open: four fingertips and a thumb hold up the cloth

			rod( [ - 0.55, 0.21, 0.09 ], [ - 0.16, 0.265, 0.075 ], 0.050, 0.042, 12 ); rod( [ - 0.16, 0.265, 0.075 ], [ - 0.315, 0.200, 0.265 ], 0.040, 0.026, 12 ); rod( [ - 0.315, 0.200, 0.265 ], [ - 0.350, 0.184, 0.330 ], 0.026, 0.030, 5 );
			for ( let f = 0; f < 4; f ++ ) { const k = f - 1.5, tip = [ - 0.398 - [ 0.020, 0.004, 0.010, 0.034 ][ f ], 0.165 + [ - 0.074, - 0.026, 0.021, 0.076 ][ f ], [ 0.402, 0.436, 0.444, 0.412 ][ f ] ]; rod( [ - 0.352 - k * 0.004, 0.182 + k * 0.021, 0.340 ], tip, 0.013, 0.0115, 9 ); }
			rod( [ - 0.330, 0.212, 0.305 ], [ - 0.312, 0.286, 0.340 ], 0.015, 0.0125, 7 );

		}
		else if ( arm === 'gone' && q > 0 ) rod( [ - 0.55, 0.21, 0.08 ], [ - 0.26, 0.295, 0.055 ], 0.050, 0.044 ); // the elbow is at the edge, and the rest is over the side
		else { rod( [ - 0.55, q * 0.21, 0.08 ], [ - 0.24, q * 0.245, 0.07 ], 0.050, 0.042 ); rod( [ - 0.24, q * 0.245, 0.07 ], [ - 0.02, q * 0.215, 0.07 ], 0.040, 0.030 ); }

	}
	return E.map( e => e.map( x => x * s ) );

};

const NU = 184, NV = 112, U0 = - 1.02, U1 = 1.04, VW = 0.505, EDGE = 0.338;
const uOf = i => U0 + ( U1 - U0 ) * i / ( NU - 1 ), vOf = j => - VW + 2 * VW * j / ( NV - 1 );

// the lowest taut surface over an obstacle, found by relaxing a grid
function drape( E ) {

	const H = new Float32Array( NU * NV ), C = new Float32Array( NU * NV );
	for ( let j = 0; j < NV; j ++ ) for ( let i = 0; i < NU; i ++ ) { const u = uOf( i ), v = vOf( j ); let h = 0.004; for ( const [ cu, cv, ch, ru, rv, rh ] of E ) { const a = ( u - cu ) / ru, b = ( v - cv ) / rv, q = a * a + b * b; if ( q < 1 ) h = Math.max( h, ch + rh * Math.sqrt( 1 - q ) ); } H[ j * NU + i ] = h + 0.004; }
	C.set( H ); const out = j => Math.abs( vOf( j ) ) > EDGE + 0.03;
	for ( let n = 0; n < 330; n ++ ) for ( let j = 1; j < NV - 1; j ++ ) { if ( out( j ) ) continue; for ( let i = 1; i < NU - 1; i ++ ) { const k = j * NU + i, a = ( C[ k - 1 ] + C[ k + 1 ] + C[ k - NU ] + C[ k + NU ] ) * 0.25 - ( C[ k ] > 0.29 ? 0.0036 : 0.00062 ); C[ k ] = Math.max( H[ k ], lerp( C[ k ], a, 1.0 ) ); } }
	// cloth is thicker than a line: round off every point it hangs from
	for ( let n = 0; n < 2; n ++ ) { const G = C.slice(); for ( let j = 1; j < NV - 1; j ++ ) for ( let i = 1; i < NU - 1; i ++ ) { const k = j * NU + i; if ( G[ k ] > 0.22 ) C[ k ] = ( G[ k ] * 5 + G[ k - 1 ] + G[ k + 1 ] + G[ k - NU ] + G[ k + NU ] ) / 9; } }
	return C;

}

const DRAPED = new Map(); // finding the shape is the slow part, so two people the same size share it
export function makeSheet( mat, { s = 1, arm = false, seed = 0, over = false, crease = 1 } = {} ) {

	const geo = new THREE.BufferGeometry(), pos = new Float32Array( NU * NV * 3 ), uv = new Float32Array( NU * NV * 2 ), idx = [];
	const kept = arm ? [ arm, 'gone', false ] : [ false ], keep = ( what, a, f ) => { const q = `${ what }|${ s }|${ a }`; if ( ! DRAPED.has( q ) ) DRAPED.set( q, f() ); return DRAPED.get( q ); }, states = kept.map( a => keep( 'shape', a, () => drape( person( s, a ) ) ) );
	// folds hang from whatever holds the cloth up: walk uphill from each point to its peak, and let the creases fan out from there
	const folds = states.map( ( C, n ) => keep( 'folds', kept[ n ], () => {

		const F = new Float32Array( NU * NV ), at = ( i, j ) => C[ clamp( j, 0, NV - 1 ) * NU + clamp( i, 0, NU - 1 ) ];
		for ( let j = 0; j < NV; j ++ ) for ( let i = 0; i < NU; i ++ ) {

			let x = i, y = clamp( j, 11, NV - 12 ); for ( let k = 0; k < 110; k ++ ) { const xi = Math.round( x ), yi = Math.round( y ), gx = at( xi + 1, yi ) - at( xi - 1, yi ), gy = at( xi, yi + 1 ) - at( xi, yi - 1 ), l = Math.hypot( gx, gy ); if ( l < 0.0012 ) break; x += gx / l; y += gy / l; }
			const du = ( i - x ) * ( U1 - U0 ) / ( NU - 1 ), dv = ( j - y ) * 2 * VW / ( NV - 1 ), r = Math.hypot( du, dv ), a = Math.atan2( dv, du ), id = Math.round( x / 9 ) * 3.7 + Math.round( y / 9 ) * 1.9, sl = 1.22 * Math.hypot( at( i + 1, j ) - at( i - 1, j ), at( i, j + 1 ) - at( i, j - 1 ) );
			const w = noise( a * 2.9 + id + 40, id + seed * 5 + r * 2 ) * 0.55 + noise( a * 7.4 + id * 2 + 60, id + 9 + r * 3 ) * 0.45, ridge = 1 - Math.abs( 2 * w - 1 );
			F[ j * NU + i ] = clamp( ( 0.40 - at( i, j ) ) / 0.14, 0, 1 ) * ( Math.pow( ridge, 2.4 ) - 0.36 ) * clamp( sl * 34, 0, 1 ) * ( 1 + clamp( sl * 14 - 0.4, 0, 0.8 ) ) * clamp( r / 0.05, 0, 1 ) * clamp( 1.35 - r * 1.6, 0.25, 1 );

		}
		// soften, so no crease is sharper than cloth
		for ( let q = 0; q < 4; q ++ ) { const G = F.slice(); for ( let j = 1; j < NV - 1; j ++ ) for ( let i = 1; i < NU - 1; i ++ ) { const k = j * NU + i; F[ k ] = ( G[ k ] * 2 + G[ k - 1 ] + G[ k + 1 ] + G[ k - NU ] + G[ k + NU ] ) / 6; } } return F;

	} ) );
	const at = new Float32Array( NU * NV ), press = ( x, c ) => Math.exp( - ( ( ( x - c ) / 0.007 ) ** 2 ) );
	function lay( a, b, k, bulge = 0 ) {

		for ( let i = 0; i < at.length; i ++ ) at[ i ] = lerp( states[ a ][ i ], states[ b ][ i ], k );
		for ( let j = 0; j < NV; j ++ ) for ( let i = 0; i < NU; i ++ ) {

			const q = j * NU + i, u = uOf( i ), v = vOf( j ), av = Math.abs( v ), sg = Math.sign( v ), over = Math.max( 0, av - EDGE ), fold = lerp( folds[ a ][ q ], folds[ b ][ q ], k );
			const slack = ( fbm( u * 0.45 + 3 + seed, v * 0.8 + 5, 7, 9, 2 ) - 0.5 ) * 0.012, iron = 0.0022 * ( press( v, 0 ) + press( u, - 0.34 ) + press( u, 0.33 ) + press( av, 0.255 ) ); // where it was folded in the cupboard
			let x = v, y = at[ q ] + fold * 0.024 * crease + slack + ( over ? 0.013 : iron ), z = u;
			if ( over > 0 ) { // the part that hangs over the side

				const wave = 0.5 * Math.sin( u * 23 + seed * 3 + 5 * noise( u * 3 + seed + 9, 2 ) ) + 0.5 * Math.sin( u * 52 + seed * 7 + 4 * noise( u * 6 + 4, 5 ) ), je = Math.round( ( ( sg * EDGE + VW ) / ( 2 * VW ) ) * ( NV - 1 ) ), top = at[ je * NU + i ] + slack, bend = Math.min( 1, over / 0.028 ), low = Math.min( 1, over / 0.16 );
				x = sg * ( EDGE + ( over ? 0.044 : 0.030 ) * bend + wave * 0.017 * low + 0.010 * low + ( sg > 0 ? bulge * 0.076 * Math.exp( - ( ( ( u + 0.24 ) / 0.10 ) ** 2 ) ) * bend : 0 ) ); y = lerp( top, - over * 0.97 + 0.012 + 0.010 * Math.sin( u * 5 + seed * 9 ) * low, bend );

			}
			const foot = Math.max( 0, u - 1.0 ); if ( foot > 0 ) y -= foot * 1.5;
			pos[ q * 3 ] = x; pos[ q * 3 + 1 ] = y; pos[ q * 3 + 2 ] = z; uv[ q * 2 ] = v * 1.1 + seed; uv[ q * 2 + 1 ] = u * 1.1;

		}
		geo.attributes.position && ( geo.attributes.position.needsUpdate = true, geo.computeVertexNormals() );

	}
	const neck = Math.round( ( - 0.60 - U0 ) / ( U1 - U0 ) * ( NU - 1 ) ), put = ( i, j ) => { const a = j * NU + i, b = a + 1, c = a + NU, d = c + 1; idx.push( a, c, b, b, c, d ); };
	if ( over ) for ( let i = NU - 2; i >= neck; i -- ) for ( let j = 0; j < NV - 1; j ++ ) put( i, j ); // a blanket is laid from the feet up, so its triangles are in that order
	else for ( let j = 0; j < NV - 1; j ++ ) for ( let i = 0; i < NU - 1; i ++ ) put( i, j );
	geo.setIndex( idx ); lay( 0, 0, 0 ); geo.setAttribute( 'position', new THREE.BufferAttribute( pos, 3 ) ); geo.setAttribute( 'uv', new THREE.BufferAttribute( uv, 2 ) ); geo.computeVertexNormals();
	const n = geo.attributes.normal; if ( n.getY( ( NV >> 1 ) * NU + ( NU >> 1 ) ) < 0 ) { for ( let i = 0; i < idx.length; i += 3 ) [ idx[ i ], idx[ i + 1 ] ] = [ idx[ i + 1 ], idx[ i ] ]; geo.setIndex( idx ); geo.computeVertexNormals(); }
	const m = new THREE.Mesh( geo, mat ); m.castShadow = m.receiveShadow = true; m.lay = lay;
	m.spread = k => { const cols = Math.round( ( NU - 1 - neck ) * k ), i = NU - 1 - cols; geo.setDrawRange( 0, cols * ( NV - 1 ) * 6 ); let h = 0; for ( let j = 0; j < NV; j ++ ) if ( Math.abs( vOf( j ) ) < EDGE ) h = Math.max( h, at[ j * NU + i ] ); return [ uOf( i ), h + 0.014 ]; }; return m;

}

// ---- one hand, and the forearm it belongs to. Hanging: the wrist at the origin, fingers down (−y), palm toward −x.
// Built as a smooth union of rods, then skinned with surface nets.
export function makeHand( mat, grip = false ) {

	const R = [], add = ( a, b, ra, rb = ra, t = 1 ) => R.push( { a, b, ra, rb, t, d: [ b[ 0 ] - a[ 0 ], b[ 1 ] - a[ 1 ], b[ 2 ] - a[ 2 ] ] } ), nails = [];
	add( [ 0, 0.255, 0.002 ], [ 0, 0.12, 0.002 ], 0.036, 0.0355 ); add( [ 0, 0.13, 0 ], [ 0, - 0.005, 0 ], 0.034, 0.0215, 1.22 ); // forearm, wrist
	const K = [ [ - 0.0320, 0.0092 ], [ - 0.0108, 0.0096 ], [ 0.0106, 0.0092 ], [ 0.0305, 0.0080 ] ], L = [ [ 0.047, 0.030, 0.024 ], [ 0.053, 0.034, 0.025 ], [ 0.049, 0.032, 0.024 ], [ 0.038, 0.024, 0.021 ] ];
	K.forEach( ( [ z, r ], f ) => {

		const kn = [ 0.004, - 0.094 + Math.abs( f - 1.2 ) * 0.005, z ]; add( [ 0, - 0.012, z * 0.62 ], kn, 0.0150, r + 0.0022, 1.0 ); // the back of the hand
		let p = kn, a = grip ? [ - 0.02, 0.0, 0.10, 0.30 ][ f ] : 0.10 + f * 0.09; const sp = grip ? ( f - 1.2 ) * 0.02 : ( f - 1.5 ) * 0.085; L[ f ].forEach( ( l, i ) => { a += grip ? [ 0.02, 0.40, 0.52 ][ i ] * ( 1 + f * 0.10 ) : [ 0.06, 0.26, 0.20 ][ i ] * ( 1 + f * 0.22 ); const q = [ p[ 0 ] - Math.sin( a ) * l, p[ 1 ] - Math.cos( a ) * l, p[ 2 ] + sp * l ]; add( p, q, r - i * 0.0008, r - ( i + 1 ) * 0.0010 ); if ( i === 2 ) nails.push( { p: [ q[ 0 ] + Math.cos( a ) * ( r - 0.0035 ) + Math.sin( a ) * 0.004, q[ 1 ] - Math.sin( a ) * ( r - 0.0035 ) + Math.cos( a ) * 0.004, q[ 2 ] ], r: r * 0.78 } ); p = q; } );

	} );
	const T = grip ? [ [ - 0.030, - 0.052, - 0.036 ], [ - 0.062, - 0.090, - 0.034 ], [ - 0.078, - 0.118, - 0.024 ] ] : [ [ - 0.016, - 0.050, - 0.040 ], [ - 0.026, - 0.082, - 0.047 ], [ - 0.036, - 0.106, - 0.046 ] ];
	add( [ - 0.006, - 0.020, - 0.020 ], T[ 0 ], 0.0165, 0.0135 ); add( T[ 0 ], T[ 1 ], 0.0118, 0.0105 ); add( T[ 1 ], T[ 2 ], 0.0104, 0.0085 ); // thumb
	add( [ - 0.006, - 0.030, 0.020 ], [ - 0.004, - 0.072, 0.026 ], 0.0135, 0.0110 ); // heel of the hand
	const sdf = ( x, y, z ) => { let s = 0; const k = 330; for ( const { a, d, ra, rb, t } of R ) { const px = x - a[ 0 ], py = y - a[ 1 ], pz = ( z - a[ 2 ] ), h = clamp( ( px * d[ 0 ] + py * d[ 1 ] + pz * d[ 2 ] ) / ( d[ 0 ] * d[ 0 ] + d[ 1 ] * d[ 1 ] + d[ 2 ] * d[ 2 ] ), 0, 1 ), q = Math.hypot( px - d[ 0 ] * h, py - d[ 1 ] * h, ( pz - d[ 2 ] * h ) / t ) - lerp( ra, rb, h ); s += Math.exp( - k * q ); } return - Math.log( s ) / k; };
	const step = 0.0036, lo = [ - 0.105, - 0.250, - 0.080 ], n = [ 46, 147, 46 ], V = new Float32Array( n[ 0 ] * n[ 1 ] * n[ 2 ] ), id = ( i, j, k ) => ( k * n[ 1 ] + j ) * n[ 0 ] + i;
	for ( let k = 0; k < n[ 2 ]; k ++ ) for ( let j = 0; j < n[ 1 ]; j ++ ) for ( let i = 0; i < n[ 0 ]; i ++ ) V[ id( i, j, k ) ] = sdf( lo[ 0 ] + i * step, lo[ 1 ] + j * step, lo[ 2 ] + k * step );
	const vert = new Int32Array( V.length ).fill( - 1 ), pos = [], col = [], idx = [], nor = [];
	for ( let k = 0; k < n[ 2 ] - 1; k ++ ) for ( let j = 0; j < n[ 1 ] - 1; j ++ ) for ( let i = 0; i < n[ 0 ] - 1; i ++ ) {

		let c = 0, s = [ 0, 0, 0 ]; const v = []; for ( let q = 0; q < 8; q ++ ) v.push( V[ id( i + ( q & 1 ), j + ( q >> 1 & 1 ), k + ( q >> 2 ) ) ] ); if ( v.every( x => x > 0 ) || v.every( x => x <= 0 ) ) continue;
		for ( const [ a, b ] of [ [ 0, 1 ], [ 2, 3 ], [ 4, 5 ], [ 6, 7 ], [ 0, 2 ], [ 1, 3 ], [ 4, 6 ], [ 5, 7 ], [ 0, 4 ], [ 1, 5 ], [ 2, 6 ], [ 3, 7 ] ] ) if ( v[ a ] > 0 !== v[ b ] > 0 ) { const t = v[ a ] / ( v[ a ] - v[ b ] ); c ++; for ( let m = 0; m < 3; m ++ ) s[ m ] += lerp( a >> m & 1, b >> m & 1, t ); }
		vert[ id( i, j, k ) ] = pos.length / 3; const p = [ i, j, k ].map( ( x, m ) => lo[ m ] + ( x + s[ m ] / c ) * step ), e = 0.0012, g = [ sdf( p[ 0 ] + e, p[ 1 ], p[ 2 ] ) - sdf( p[ 0 ] - e, p[ 1 ], p[ 2 ] ), sdf( p[ 0 ], p[ 1 ] + e, p[ 2 ] ) - sdf( p[ 0 ], p[ 1 ] - e, p[ 2 ] ), sdf( p[ 0 ], p[ 1 ], p[ 2 ] + e ) - sdf( p[ 0 ], p[ 1 ], p[ 2 ] - e ) ], l = Math.hypot( ...g ) || 1;
		pos.push( ...p ); nor.push( g[ 0 ] / l, g[ 1 ] / l, g[ 2 ] / l );
		// pale, a little mottled, blue at the ends of the fingers
		const m = fbm( p[ 1 ] * 4 + 0.5, p[ 2 ] * 6 + p[ 0 ] * 4 + 0.5, 8, 8, 3 ), low = clamp( ( - 0.11 - p[ 1 ] ) / 0.10, 0, 1 ); let q = [ 0.58 + 0.10 * m, 0.545 + 0.085 * m, 0.52 + 0.085 * m ]; q = q.map( ( x, t ) => lerp( x, [ 0.40, 0.37, 0.43 ][ t ], low * 0.75 ) );
		for ( const a of nails ) { const d = Math.hypot( p[ 0 ] - a.p[ 0 ], ( p[ 1 ] - a.p[ 1 ] ) * 0.75, p[ 2 ] - a.p[ 2 ] ); if ( d < a.r && p[ 0 ] > a.p[ 0 ] - 0.004 ) q = [ 0.42, 0.40, 0.50 ]; } col.push( ...q.map( x => Math.pow( x, 2.2 ) ) );

	}
	const quad = ( a, b, c, d, f ) => { if ( Math.min( a, b, c, d ) < 0 ) return; if ( f ) idx.push( a, b, c, a, c, d ); else idx.push( a, c, b, a, d, c ); };
	for ( let k = 1; k < n[ 2 ] - 1; k ++ ) for ( let j = 1; j < n[ 1 ] - 1; j ++ ) for ( let i = 1; i < n[ 0 ] - 1; i ++ ) { const o = V[ id( i, j, k ) ] <= 0;
		if ( o !== V[ id( i + 1, j, k ) ] <= 0 ) quad( vert[ id( i, j - 1, k - 1 ) ], vert[ id( i, j, k - 1 ) ], vert[ id( i, j, k ) ], vert[ id( i, j - 1, k ) ], o );
		if ( o !== V[ id( i, j + 1, k ) ] <= 0 ) quad( vert[ id( i - 1, j, k - 1 ) ], vert[ id( i - 1, j, k ) ], vert[ id( i, j, k ) ], vert[ id( i, j, k - 1 ) ], o );
		if ( o !== V[ id( i, j, k + 1 ) ] <= 0 ) quad( vert[ id( i - 1, j - 1, k ) ], vert[ id( i, j - 1, k ) ], vert[ id( i, j, k ) ], vert[ id( i - 1, j, k ) ], o ); }
	const geo = new THREE.BufferGeometry(); geo.setAttribute( 'position', new THREE.Float32BufferAttribute( pos, 3 ) ); geo.setAttribute( 'normal', new THREE.Float32BufferAttribute( nor, 3 ) ); geo.setAttribute( 'color', new THREE.Float32BufferAttribute( col, 3 ) ); geo.setAttribute( 'uv', new THREE.Float32BufferAttribute( pos.flatMap( ( _, i ) => i % 3 ? [] : [ pos[ i + 2 ] * 8, pos[ i + 1 ] * 8 ] ), 2 ) ); geo.setIndex( idx );
	const m = new THREE.Mesh( geo, mat ); m.castShadow = m.receiveShadow = true; return m;

}


// ---- coats, and people in coats. Everything here is a smooth union of simple solids, skinned with surface nets.
const smin = ( a, b, k ) => { const h = Math.max( k - Math.abs( a - b ), 0 ) / k; return Math.min( a, b ) - h * h * k * 0.25; }, sm = ( a, b, x ) => { const k = clamp( ( x - a ) / ( b - a ), 0, 1 ); return k * k * ( 3 - 2 * k ); };
const capsule = ( x, y, z, a, b, ra, rb ) => { const dx = b[ 0 ] - a[ 0 ], dy = b[ 1 ] - a[ 1 ], dz = b[ 2 ] - a[ 2 ], px = x - a[ 0 ], py = y - a[ 1 ], pz = z - a[ 2 ], h = clamp( ( px * dx + py * dy + pz * dz ) / ( dx * dx + dy * dy + dz * dz ), 0, 1 ); return Math.hypot( px - dx * h, py - dy * h, pz - dz * h ) - lerp( ra, rb, h ); };
const ball = ( x, y, z, c, r ) => ( Math.hypot( ( x - c[ 0 ] ) / r[ 0 ], ( y - c[ 1 ] ) / r[ 1 ], ( z - c[ 2 ] ) / r[ 2 ] ) - 1 ) * Math.min( ...r );
const EDGES = [ [ 0, 1 ], [ 2, 3 ], [ 4, 5 ], [ 6, 7 ], [ 0, 2 ], [ 1, 3 ], [ 4, 6 ], [ 5, 7 ], [ 0, 4 ], [ 1, 5 ], [ 2, 6 ], [ 3, 7 ] ];
function net( sdf, lo, hi, step, color, scale = 1.6 ) {

	const n = [ 0, 1, 2 ].map( a => Math.ceil( ( hi[ a ] - lo[ a ] ) / step ) + 1 ), V = new Float32Array( n[ 0 ] * n[ 1 ] * n[ 2 ] ), id = ( i, j, k ) => ( k * n[ 1 ] + j ) * n[ 0 ] + i;
	for ( let k = 0; k < n[ 2 ]; k ++ ) for ( let j = 0; j < n[ 1 ]; j ++ ) for ( let i = 0; i < n[ 0 ]; ) { const d = sdf( lo[ 0 ] + i * step, lo[ 1 ] + j * step, lo[ 2 ] + k * step ), skip = Math.max( 1, Math.floor( d * 0.55 / step ) ); for ( let q = 0; q < skip && i < n[ 0 ]; q ++, i ++ ) V[ id( i, j, k ) ] = d; } // far from the surface, nothing changes sign for a while
	const vert = new Int32Array( V.length ).fill( - 1 ), pos = [], nor = [], col = [], uv = [], idx = [], v = new Float32Array( 8 );
	for ( let k = 0; k < n[ 2 ] - 1; k ++ ) for ( let j = 0; j < n[ 1 ] - 1; j ++ ) for ( let i = 0; i < n[ 0 ] - 1; i ++ ) {

		let c = 0, neg = 0; for ( let q = 0; q < 8; q ++ ) { v[ q ] = V[ id( i + ( q & 1 ), j + ( q >> 1 & 1 ), k + ( q >> 2 ) ) ]; if ( v[ q ] <= 0 ) neg ++; } if ( ! neg || neg === 8 ) continue; const s = [ 0, 0, 0 ];
		for ( const [ a, b ] of EDGES ) if ( v[ a ] > 0 !== v[ b ] > 0 ) { const t = v[ a ] / ( v[ a ] - v[ b ] ); c ++; for ( let m = 0; m < 3; m ++ ) s[ m ] += lerp( a >> m & 1, b >> m & 1, t ); }
		vert[ id( i, j, k ) ] = pos.length / 3; const p = [ i, j, k ].map( ( x, m ) => lo[ m ] + ( x + s[ m ] / c ) * step ), e = step * 0.35, g = [ sdf( p[ 0 ] + e, p[ 1 ], p[ 2 ] ) - sdf( p[ 0 ] - e, p[ 1 ], p[ 2 ] ), sdf( p[ 0 ], p[ 1 ] + e, p[ 2 ] ) - sdf( p[ 0 ], p[ 1 ] - e, p[ 2 ] ), sdf( p[ 0 ], p[ 1 ], p[ 2 ] + e ) - sdf( p[ 0 ], p[ 1 ], p[ 2 ] - e ) ], l = Math.hypot( ...g ) || 1;
		pos.push( ...p ); nor.push( g[ 0 ] / l, g[ 1 ] / l, g[ 2 ] / l ); uv.push( ( Math.abs( g[ 0 ] ) > Math.abs( g[ 2 ] ) ? p[ 2 ] : p[ 0 ] ) * scale, p[ 1 ] * scale ); if ( color ) col.push( ...color( ...p ) );

	}
	const quad = ( a, b, c, d, f ) => { if ( Math.min( a, b, c, d ) < 0 ) return; if ( f ) idx.push( a, b, c, a, c, d ); else idx.push( a, c, b, a, d, c ); };
	for ( let k = 1; k < n[ 2 ] - 1; k ++ ) for ( let j = 1; j < n[ 1 ] - 1; j ++ ) for ( let i = 1; i < n[ 0 ] - 1; i ++ ) { const o = V[ id( i, j, k ) ] <= 0;
		if ( o !== V[ id( i + 1, j, k ) ] <= 0 ) quad( vert[ id( i, j - 1, k - 1 ) ], vert[ id( i, j, k - 1 ) ], vert[ id( i, j, k ) ], vert[ id( i, j - 1, k ) ], o );
		if ( o !== V[ id( i, j + 1, k ) ] <= 0 ) quad( vert[ id( i - 1, j, k - 1 ) ], vert[ id( i - 1, j, k ) ], vert[ id( i, j, k ) ], vert[ id( i, j, k - 1 ) ], o );
		if ( o !== V[ id( i, j, k + 1 ) ] <= 0 ) quad( vert[ id( i - 1, j - 1, k ) ], vert[ id( i, j - 1, k ) ], vert[ id( i, j, k ) ], vert[ id( i - 1, j, k ) ], o ); }
	const geo = new THREE.BufferGeometry(); geo.setAttribute( 'position', new THREE.Float32BufferAttribute( pos, 3 ) ); geo.setAttribute( 'normal', new THREE.Float32BufferAttribute( nor, 3 ) ); geo.setAttribute( 'uv', new THREE.Float32BufferAttribute( uv, 2 ) ); if ( color ) geo.setAttribute( 'color', new THREE.Float32BufferAttribute( col, 3 ) ); geo.setIndex( idx ); return geo;

}

// a coat's body: an ellipse that changes with height. H lists [ height, half-width, half-depth, how far forward ]
const skirt = ( H, x, y, z, fold ) => { let i = 0; while ( i < H.length - 2 && y < H[ i + 1 ][ 0 ] ) i ++; const a = H[ i ], b = H[ i + 1 ], k = sm( 0, 1, ( a[ 0 ] - y ) / ( a[ 0 ] - b[ 0 ] ) ), w = lerp( a[ 1 ], b[ 1 ], k ), d = lerp( a[ 2 ], b[ 2 ], k ), zz = z - lerp( a[ 3 ], b[ 3 ], k ), an = Math.atan2( x / w, zz / d ), f = 1 + fold * sm( 1.15, 0.6, y ) * ( Math.sin( an * 9 + y * 2 ) * 0.6 + Math.sin( an * 5 - y * 3 + 1 ) * 0.4 ); const q = ( Math.hypot( x / w, zz / d ) - f ) * Math.min( w, d ), v = Math.max( y - H[ 0 ][ 0 ], H[ H.length - 1 ][ 0 ] - y ); return v > 0 ? Math.hypot( Math.max( q, 0 ), v ) : Math.max( q, v * 0.7 ); };

// what is printed on the back: the county's name, and a strip that throws the light back
function printing( k, room, to, sdf, side, y0 = 0 ) {

	const word = k.text( 560, 170, ( g, w, h ) => { g.globalCompositeOperation = 'source-over'; g.clearRect( 0, 0, w, h ); g.fillStyle = '#e4e2d4'; g.font = '600 150px "Oswald", "Arial Narrow", Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText( 'COUNTY', w / 2, h / 2 + 10 ); g.globalCompositeOperation = 'destination-out'; for ( let i = 0; i < 90; i ++ ) { g.fillStyle = `rgba(0,0,0,${ Math.random() * 0.5 })`; g.fillRect( Math.random() * w, Math.random() * h, 2 + Math.random() * 9, 1.6 ); } } );
	const band = ( W, H, y, mat ) => { const geo = new THREE.PlaneGeometry( W, H, 26, 3 ), p = geo.attributes.position; for ( let i = 0; i < p.count; i ++ ) { const x = p.getX( i ), yy = p.getY( i ) + y; let z = side * 0.36; for ( let n = 0; n < 60; n ++ ) { const d = sdf( x, yy, z ); if ( d < 0.0025 ) break; z -= side * Math.max( 0.0015, d * 0.7 ); } p.setXYZ( i, x, yy + y0, z + side * 0.0035 ); } if ( side < 0 ) { const ix = geo.index.array; for ( let i = 0; i < ix.length; i += 3 ) [ ix[ i ], ix[ i + 1 ] ] = [ ix[ i + 1 ], ix[ i ] ]; const u = geo.attributes.uv; for ( let i = 0; i < u.count; i ++ ) u.setX( i, 1 - u.getX( i ) ); } geo.computeVertexNormals(); const m = new THREE.Mesh( geo, mat ); m.receiveShadow = true; m.renderOrder = 2; to.add( m ); return m; };
	band( 0.29, 0.092, 1.215, k.std( room, { map: word, transparent: true, roughness: 0.7, emissive: 0xffffff, emissiveMap: word, emissiveIntensity: 0.010 } ) ); band( 0.33, 0.030, 1.105, k.std( room, { color: 0xe9ebe2, roughness: 0.35, emissive: 0xffffff, emissiveIntensity: 0.012 } ) );

}

// a coat on a hook. Its back is toward +z
export function makeCoat( k, room, to, { white = false } = {} ) {

	const H = [ [ 1.47, 0.085, 0.045, 0.0 ], [ 1.42, 0.175, 0.062, 0.0 ], [ 1.28, 0.195, 0.082, 0.012 ], [ 1.05, 0.190, 0.092, 0.020 ], [ 0.80, 0.205, 0.105, 0.022 ], [ 0.56, 0.225, 0.118, 0.024 ] ];
	const sdf = ( x, y, z ) => { const a = Math.abs( x ); let d = skirt( H, x, y, z, 0.075 ); d = smin( d, Math.min( capsule( a, y, z, [ 0.175, 1.385, 0.005 ], [ 0.232, 1.10, 0.030 ], 0.056, 0.050 ), capsule( a, y, z, [ 0.232, 1.10, 0.030 ], [ 0.236, 0.80, 0.050 ], 0.050, 0.044 ) ), 0.030 ); d = smin( d, capsule( a, y, z, [ 0, 1.485, 0.022 ], [ 0.062, 1.455, 0.0 ], 0.022, 0.026 ), 0.025 ); if ( white ) d = Math.min( d, Math.max( ball( x, y, z, [ 0, 1.655, 0.0 ], [ 0.094, 0.075, 0.108 ] ), 1.628 - y ) ); return d; };
	const geo = net( sdf, [ - 0.32, 0.52, - 0.17 ], [ 0.32, white ? 1.76 : 1.54, 0.20 ], 0.0145 ), m = new THREE.Mesh( geo, k.std( room, { ...k.T.cloth, color: white ? 0x55564f : 0x232a38, normalScale: new THREE.Vector2( white ? 0.42 : 1.2, white ? 0.42 : 1.2 ) }, { shine: false } ) ); m.castShadow = m.receiveShadow = true; m.userData.live = true; to.add( m ); if ( ! white ) printing( k, room, to, sdf, 1 ); return m;

}

// somebody standing there, facing +z. In a coat like yours. arm: the left one is reaching for something on the wall
export function makeFigure( k, room, { arm = false } = {} ) {

	const H = [ [ 1.455, 0.060, 0.055, - 0.012 ], [ 1.405, 0.172, 0.082, - 0.012 ], [ 1.27, 0.205, 0.122, 0.0 ], [ 1.05, 0.192, 0.120, 0.002 ], [ 0.86, 0.206, 0.136, 0.0 ], [ 0.52, 0.236, 0.166, 0.004 ] ];
	const hang = s => [ [ s * 0.180, 1.372, - 0.012 ], [ s * 0.248, 1.095, - 0.034 ], [ s * 0.256, 0.862, 0.036 ], [ s * 0.246, 0.735, 0.062 ] ], reach = [ [ 0.180, 1.372, - 0.012 ], [ 0.300, 1.150, 0.150 ], [ 0.262, 1.290, 0.375 ], [ 0.242, 1.335, 0.490 ] ], arms = [ hang( - 1 ), arm ? reach : hang( 1 ) ];
	const limbs = ( x, y, z ) => { let d = 9; for ( const a of arms ) d = Math.min( d, smin( capsule( x, y, z, a[ 0 ], a[ 1 ], 0.062, 0.053 ), capsule( x, y, z, a[ 1 ], a[ 2 ], 0.053, 0.044 ), 0.025 ) ); return d; }, hands = ( x, y, z ) => { let d = 9; for ( const a of arms ) d = Math.min( d, capsule( x, y, z, a[ 2 ], a[ 3 ], 0.029, 0.019 ) ); return d; };
	const legs = ( x, y, z ) => { const a = Math.abs( x ); return Math.min( capsule( a, y, z, [ 0.086, 0.60, 0 ], [ 0.092, 0.09, - 0.012 ], 0.070, 0.047 ), capsule( a, y, z, [ 0.092, 0.047, - 0.045 ], [ 0.108, 0.036, 0.125 ], 0.046, 0.038 ) ); };
	const head = ( x, y, z ) => { let d = ball( x, y, z - 0.012, [ 0, 1.605, 0.012 ], [ 0.077, 0.108, 0.094 ] ); d = smin( d, capsule( x, y, z, [ 0, 1.53, - 0.008 ], [ 0, 1.40, - 0.020 ], 0.052, 0.060 ), 0.03 ); return d; }, hair = ( x, y, z ) => smin( ball( x, y, z, [ 0, 1.622, - 0.012 ], [ 0.092, 0.110, 0.104 ] ), ball( x, y, z, [ 0, 1.515, - 0.050 ], [ 0.083, 0.105, 0.052 ] ), 0.04 );
	const collar = ( x, y, z ) => { const q = Math.hypot( x, ( z + 0.014 ) * 1.05 ) - 0.076; return Math.hypot( q, ( y - 1.448 ) * 0.62 ) - 0.021; };
	const cloth = ( x, y, z ) => smin( smin( skirt( H, x, y, z, 0.055 ), limbs( x, y, z ), 0.045 ), collar( x, y, z ), 0.02 ), sdf = ( x, y, z ) => Math.min( cloth( x, y, z ), head( x, y, z ), hair( x, y, z ), hands( x, y, z ), legs( x, y, z ) );
	const col = ( x, y, z ) => { const c = cloth( x, y, z ), a = hair( x, y, z ), b = Math.min( head( x, y, z ), hands( x, y, z ) ), l = legs( x, y, z ), m = Math.min( a, b, c, l ); return m === c ? [ 0.0125, 0.0165, 0.0290 ] : m === a ? [ 0.0075, 0.0060, 0.0050 ] : m === b ? [ 0.235, 0.195, 0.170 ] : [ 0.010, 0.010, 0.012 ]; };
	const g = new THREE.Group(), geo = net( sdf, [ - 0.38, - 0.02, - 0.25 ], [ 0.40, 1.76, arm ? 0.56 : 0.24 ], 0.0165, col ), m = new THREE.Mesh( geo, k.std( room, { vertexColors: true, roughness: 0.88, normalMap: k.T.cloth.normalMap }, { shine: false } ) ); m.castShadow = m.receiveShadow = true; g.add( m ); printing( k, room, g, cloth, - 1 ); g.visible = false;
	if ( arm ) { // your own sleeve and hand, for when you are the one inside the coat. KN is the front of the timer's knob, in the figure's own axes

		const V = ( ...a ) => new THREE.Vector3( ...a ), KN = V( 0.223, 1.334, 0.520 ), F = V( 0.40, 0.36, 0.84 ).normalize(), side = V( - 0.83, 0, 0.55 ); side.addScaledVector( F, - side.dot( F ) ).normalize(); const up = side.clone().cross( F ), P = side.clone().multiplyScalar( Math.cos( 0.42 ) ).addScaledVector( up, - Math.sin( 0.42 ) ), X = P.clone().negate(), Y = F.clone().negate(), Z = X.clone().cross( Y );
		const at = ( x, y, z ) => W0.clone().addScaledVector( X, x ).addScaledVector( Y, y ).addScaledVector( Z, z ), W0 = KN.clone(); W0.copy( at( 0.044, 0.158, - 0.006 ) ); // the wrist
		const el = at( 0.004, 0.262, 0 ), sh = V( 0.20, 1.40, - 0.02 ), wr = at( 0, 0.030, 0 ), A = v => v.toArray(), w = A( wr ), f = A( F );
		const cuff = ( x, y, z ) => { let d = smin( capsule( x, y, z, A_.sh, A_.el, 0.066, 0.060 ), capsule( x, y, z, A_.el, A_.wr, 0.058, 0.049 ), 0.03 ); const t = ( x - w[ 0 ] ) * f[ 0 ] + ( y - w[ 1 ] ) * f[ 1 ] + ( z - w[ 2 ] ) * f[ 2 ]; d -= 0.0034 * Math.sin( t * 92 + Math.sin( x * 41 + y * 23 ) * 1.4 ) * sm( 0.23, 0.12, Math.abs( t + 0.14 ) ) + 0.0022 * sm( 0.030, 0.018, Math.abs( t + 0.016 ) ); return Math.max( d, t ); }, A_ = { sh: A( sh ), el: A( el ), wr: A( at( 0, 0.0, 0 ) ) };
		const own = new THREE.Group(), sl = new THREE.Mesh( net( cuff, [ - 0.10, 0.98, - 0.12 ], [ 0.32, 1.50, 0.50 ], 0.0072, () => [ 0.020, 0.026, 0.044 ], 2.4 ), m.material ); sl.castShadow = sl.receiveShadow = true; own.add( sl );
		const h = makeHand( k.std( room, { vertexColors: true, roughness: 0.50, color: 0xffcfae } ), true ); h.matrixAutoUpdate = false; h.matrix.makeBasis( X, Y, Z.clone().negate() ).setPosition( W0 ); own.add( h ); g.own = own; g.ownHand = h; // the model is a right hand; turned over it is your left

	}
	return g;

}
